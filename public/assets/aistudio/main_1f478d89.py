print("Python is running successfully!")

import openpyxl

print("Openpyxl imported successfully!")

workbook = openpyxl.load_workbook("servers.xlsx")

print("Excel file opened successfully!")

sheet = workbook.active

print("Sheet Name:", sheet.title)
print("Total Rows:", sheet.max_row)

for row in sheet.iter_rows(values_only=True):
    print(row)