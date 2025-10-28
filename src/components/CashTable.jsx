import React from "react";
import { toRial } from "../utils/format";
import { toFa } from "../utils/date-fa";

import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

export default function CashTable({ rows, onAdd, onDelete, filterMonth, setFilterMonth }) {
  const [faDateObj, setFaDateObj] = React.useState(null);
  const [faMonthObj, setFaMonthObj] = React.useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const type = form.get("type");
    const project = (form.get("project")||"").trim() || "عمومی";
    const note = (form.get("note")||"").trim();
    const raw = (form.get("amount")||"").toString().replaceAll(",", "");
    const amount = Number(raw);

    if (!faDateObj || !type || !amount) return;

    const iso = new Date(faDateObj.toDate()).toISOString().slice(0,10);

    await onAdd({ date: iso, type, project, note, amount });
    setFaDateObj(null);
    e.currentTarget.reset();
  };

  const onMonthChange = (v) => {
    setFaMonthObj(v);
    if (!v) return setFilterMonth("");
    const y = v.year.toString();
    const m = String(v.month.number).padStart(2, "0");
    setFilterMonth(`${y}-${m}`);
  };

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div className="text-sm text-slate-600">تراکنش‌ها</div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">فیلتر ماه (شمسی):</span>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            onlyMonthPicker
            value={faMonthObj}
            onChange={onMonthChange}
            calendarPosition="bottom-right"
            inputClass="rounded border px-2 py-1 text-sm w-32"
            placeholder="انتخاب ماه"
          />
          {!!filterMonth && (
            <button onClick={() => { setFilterMonth(""); setFaMonthObj(null); }} className="text-sm text-blue-600 hover:underline">
              حذف فیلتر
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-4">
        <DatePicker
          calendar={persian}
          locale={persian_fa}
          value={faDateObj}
          onChange={setFaDateObj}
          calendarPosition="bottom-right"
          inputClass="rounded border px-2 py-2 text-sm w-full"
          placeholder="تاریخ (شمسی)"
        />
        <select name="type" required className="rounded border px-2 py-2 text-sm">
          <option value="">نوع تراکنش</option>
          <option value="in">ورودی</option>
          <option value="out">خروجی</option>
        </select>
        <input name="project" placeholder="پروژه/مرکز هزینه" className="rounded border px-2 py-2 text-sm" />
        <input name="note" placeholder="توضیحات" className="rounded border px-2 py-2 text-sm" />
        <input name="amount" placeholder="مبلغ (ریال)" inputMode="numeric" className="rounded border px-2 py-2 text-sm" />
        <button className="rounded bg-blue-600 text-white px-3 py-2 text-sm hover:bg-blue-700">افزودن</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="text-right p-2">تاریخ (شمسی)</th>
              <th className="text-right p-2">نوع</th>
              <th className="text-right p-2">پروژه/مرکز</th>
              <th className="text-right p-2">توضیح</th>
              <th className="text-right p-2">مبلغ (ریال)</th>
              <th className="text-right p-2">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <td className="p-2">{toFa(r.date, "YYYY/MM/DD")}</td>
                <td className="p-2">{r.type === "in" ? "ورودی" : "خروجی"}</td>
                <td className="p-2">{r.project}</td>
                <td className="p-2">{r.note}</td>
                <td className="p-2 font-medium">{toRial(r.amount)}</td>
                <td className="p-2">
                  <button onClick={() => onDelete(r.id)} className="text-xs rounded border px-2 py-1 hover:bg-red-50">
                    حذف
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan="6" className="p-4 text-center text-slate-500">تراکنشی برای نمایش نیست.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
