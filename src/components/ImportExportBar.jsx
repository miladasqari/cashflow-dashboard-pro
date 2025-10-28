import React from "react";
import * as XLSX from "xlsx";

export default function ImportExportBar({ onImportRows, fetchAllRows }) {
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws);
    onImportRows(rows);
    e.target.value = "";
  };

  const handleExport = async (type) => {
    const rows = await fetchAllRows();
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "cashflow");
    if (type === "csv") {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "cashflow.csv"; a.click();
      URL.revokeObjectURL(url);
    } else {
      XLSX.writeFile(wb, "cashflow.xlsx");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm border rounded px-3 py-1 cursor-pointer">
        Import (Excel/CSV)
        <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleImport}/>
      </label>
      <button className="text-sm border rounded px-3 py-1" onClick={() => handleExport("xlsx")}>Export Excel</button>
      <button className="text-sm border rounded px-3 py-1" onClick={() => handleExport("csv")}>Export CSV</button>
    </div>
  );
}
