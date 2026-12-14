import tempfile
import unittest
import zipfile
from pathlib import Path

from automation import read_csm_workbook


WORKBOOK_XML = """\
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
 xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="DAILY REPORT" sheetId="1" r:id="rId1"/>
    <sheet name="Dec-2026" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>
"""
RELATIONSHIPS_XML = """\
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Target="/xl/worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Target="worksheets/sheet2.xml"/>
</Relationships>
"""


def inline_cell(reference, value):
    return f'<c r="{reference}" t="inlineStr"><is><t>{value}</t></is></c>'


class WorkbookReaderTests(unittest.TestCase):
    def test_reads_first_sheet_and_month_sheet_dates_from_column_a(self):
        first_sheet = (
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
            f'<row r="1">{inline_cell("A1", "Date")}{inline_cell("B1", "School")}</row>'
            f'<row r="2">{inline_cell("A2", "11-Dec-2026")}{inline_cell("B2", "Example school")}</row>'
            f'<row r="3">{inline_cell("B3", "Header context")}</row>'
            "</sheetData></worksheet>"
        )
        month_sheet = (
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
            f'<row r="8">{inline_cell("A8", "11-Dec-2026")}{inline_cell("B8", "Monthly entry")}</row>'
            "</sheetData></worksheet>"
        )
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "report.xlsx"
            with zipfile.ZipFile(path, "w") as archive:
                archive.writestr("xl/workbook.xml", WORKBOOK_XML)
                archive.writestr("xl/_rels/workbook.xml.rels", RELATIONSHIPS_XML)
                archive.writestr("xl/worksheets/sheet1.xml", first_sheet)
                archive.writestr("xl/worksheets/sheet2.xml", month_sheet)

            result = read_csm_workbook.inspect_workbook(path, "2026-12-11")

        self.assertEqual(result["firstSheet"]["name"], "DAILY REPORT")
        self.assertEqual([row["row"] for row in result["firstSheet"]["dateRows"]], [2])
        self.assertEqual(result["firstSheet"]["dateRows"][0]["cells"]["B"], "Example school")
        self.assertEqual(result["firstSheet"]["latestDate"], "2026-12-11")
        self.assertEqual(result["firstSheet"]["contextRows"][0]["row"], 1)
        self.assertEqual(result["otherSheets"][0]["name"], "Dec-2026")
        self.assertEqual([row["row"] for row in result["otherSheets"][0]["dateRows"]], [8])

    def test_parses_excel_serial_dates(self):
        self.assertEqual(read_csm_workbook.normalize_date(46367), "2026-12-11")


if __name__ == "__main__":
    unittest.main()
