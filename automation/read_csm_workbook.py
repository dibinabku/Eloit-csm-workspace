#!/usr/bin/env python3
import datetime
import json
import posixpath
import re
import sys
import zipfile
from xml.etree import ElementTree


NAMESPACES = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "rel": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
EXCEL_EPOCH = datetime.datetime(1899, 12, 30)
MAX_UNCOMPRESSED_SIZE = 100 * 1024 * 1024


def local_name(tag):
    return tag.rsplit("}", 1)[-1]


def column_name(reference):
    letters = re.match(r"[A-Z]+", reference or "")
    return letters.group(0) if letters else ""


def normalize_date(value):
    if isinstance(value, (int, float)):
        if 30000 < value < 70000:
            return (EXCEL_EPOCH + datetime.timedelta(days=value)).date().isoformat()
        return ""
    text = str(value or "").strip()
    if not text:
        return ""
    for pattern in ("%Y-%m-%d", "%d-%b-%Y", "%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y"):
        for candidate in (text, text[:10]):
            try:
                return datetime.datetime.strptime(candidate, pattern).date().isoformat()
            except ValueError:
                continue
    return ""


def text_value(cell, shared_strings):
    cell_type = cell.attrib.get("t", "")
    if cell_type == "inlineStr":
        return "".join(node.text or "" for node in cell.iter() if local_name(node.tag) == "t")
    value_node = next((node for node in cell if local_name(node.tag) == "v"), None)
    if value_node is None or value_node.text is None:
        return ""
    value = value_node.text
    if cell_type == "s":
        try:
            return shared_strings[int(value)]
        except (ValueError, IndexError):
            return ""
    if cell_type == "b":
        return value == "1"
    if cell_type in ("str", "e"):
        return value
    try:
        numeric = float(value)
        if numeric.is_integer():
            return int(numeric)
        return numeric
    except ValueError:
        return value


def load_shared_strings(archive):
    try:
        root = ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))
    except KeyError:
        return []
    return [
        "".join(node.text or "" for node in item.iter() if local_name(node.tag) == "t")[:500]
        for item in root
    ]


def sheet_paths(archive):
    workbook = ElementTree.fromstring(archive.read("xl/workbook.xml"))
    relationships = ElementTree.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
    targets = {
        relationship.attrib["Id"]: relationship.attrib["Target"]
        for relationship in relationships
        if relationship.attrib.get("Id") and relationship.attrib.get("Target")
    }
    sheets = []
    for sheet in workbook.findall(".//main:sheet", NAMESPACES):
        relation_id = sheet.attrib.get(f"{{{NAMESPACES['rel']}}}id")
        target = targets.get(relation_id)
        if not target:
            continue
        path = target.lstrip("/") if target.startswith("/") else posixpath.normpath(posixpath.join("xl", target))
        sheets.append((sheet.attrib.get("name", ""), path))
    return sheets


def read_sheet(archive, path, shared_strings, audit_date, is_first):
    root = ElementTree.fromstring(archive.read(path))
    rows = []
    date_rows = []
    observed_dates = []
    for row_node in root.findall(".//main:sheetData/main:row", NAMESPACES):
        values = {}
        for cell in row_node.findall("main:c", NAMESPACES):
            column = column_name(cell.attrib.get("r", ""))
            if not column:
                continue
            value = text_value(cell, shared_strings)
            if isinstance(value, str) and len(value) > 500:
                value = value[:500]
            values[column] = value
        first_column_date = normalize_date(values.get("A"))
        row = {"row": int(row_node.attrib.get("r", "0") or 0), "date": first_column_date, "cells": values}
        if first_column_date:
            observed_dates.append(first_column_date)
        if first_column_date == audit_date:
            date_rows.append(row)
        if is_first and not first_column_date and len(rows) < 20:
            rows.append(row)
    return {
        "contextRows": rows if is_first else [],
        "dateRows": date_rows,
        "latestDate": max(observed_dates) if observed_dates else "",
    }


def inspect_workbook(path, audit_date):
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        if len(entries) > 2000 or sum(item.file_size for item in entries) > MAX_UNCOMPRESSED_SIZE:
            raise ValueError("Workbook is too large to inspect safely.")
        shared_strings = load_shared_strings(archive)
        sheets = sheet_paths(archive)
        if not sheets:
            raise ValueError("Workbook has no readable worksheets.")
        results = []
        for index, (name, sheet_path) in enumerate(sheets):
            data = read_sheet(archive, sheet_path, shared_strings, audit_date, index == 0)
            results.append({"name": name, **data})
    return {
        "firstSheet": results[0],
        "otherSheets": [{"name": sheet["name"], "dateRows": sheet["dateRows"]} for sheet in results[1:]],
    }


def main():
    if len(sys.argv) != 3 or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", sys.argv[2]):
        raise ValueError("Expected workbook path and audit date.")
    result = inspect_workbook(sys.argv[1], sys.argv[2])
    print(json.dumps(result, ensure_ascii=True, separators=(",", ":")))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        print("Could not read the CSM workbook.", file=sys.stderr)
        sys.exit(1)
