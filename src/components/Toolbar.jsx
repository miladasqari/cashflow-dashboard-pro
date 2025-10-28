import React from "react";
import ImportExportBar from "./ImportExportBar";

export default function Toolbar({ granularity, setGranularity, onImportRows, fetchAllRows }) {
  return (
    <div className="rounded-xl border bg-white p-3 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-600">مقیاس گزارش:</span>
        <select className="rounded border px-2 py-1 text-sm"
          value={granularity}
          onChange={(e)=>setGranularity(e.target.value)}
        >
          <option value="day">روزانه</option>
          <option value="week">هفتگی</option>
          <option value="month">ماهانه</option>
          <option value="quarter">فصلی</option>
          <option value="year">سالانه</option>
        </select>
      </div>
      <ImportExportBar onImportRows={onImportRows} fetchAllRows={fetchAllRows}/>
    </div>
  );
}
