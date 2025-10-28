import React from "react";
import { supabase } from "../lib/supabase";

import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

export default function RecurringForm({ onCreated }) {
  const [busy, setBusy] = React.useState(false);
  const [faStart, setFaStart] = React.useState(null);

  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const unit = f.get("unit");
    const count = Number(f.get("count"));
    const type = f.get("type");
    const project = f.get("project")?.trim() || "عمومی";
    const note = f.get("note")?.trim() || "";
    const raw = (f.get("amount")||"").toString().replaceAll(",", "");
    const amount = Number(raw);
    if (!faStart || !unit || !count || !type || !amount) return;

    const start_date = new Date(faStart.toDate()).toISOString().slice(0,10);

    setBusy(true);
    const { data, error } = await supabase.from("recurring_rules").insert([{
      start_date, unit, count, type, project, note, amount
    }]).select().single();
    setBusy(false);
    if (!error) { onCreated?.(data); setFaStart(null); e.currentTarget.reset(); }
  };

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm text-slate-700">ثبت پرداخت/دریافتی تکرارشونده</div>
      <form onSubmit={submit} className="grid grid-cols-2 md:grid-cols-7 gap-2">
        <DatePicker
          calendar={persian}
          locale={persian_fa}
          value={faStart}
          onChange={setFaStart}
          calendarPosition="bottom-right"
          inputClass="rounded border px-2 py-2 text-sm w-full"
          placeholder="تاریخ شروع (شمسی)"
        />
        <select name="unit" className="rounded border px-2 py-2 text-sm">
          <option value="month">ماهانه</option>
          <option value="week">هفتگی</option>
          <option value="day">روزانه</option>
          <option value="year">سالانه</option>
        </select>
        <input name="count" type="number" min="1" placeholder="تعداد دفعات" className="rounded border px-2 py-2 text-sm" />
        <select name="type" className="rounded border px-2 py-2 text-sm">
          <option value="out">خروجی</option>
          <option value="in">ورودی</option>
        </select>
        <input name="project" placeholder="پروژه/مرکز هزینه" className="rounded border px-2 py-2 text-sm" />
        <input name="note" placeholder="توضیح" className="rounded border px-2 py-2 text-sm" />
        <input name="amount" placeholder="مبلغ (ریال)" inputMode="numeric" className="rounded border px-2 py-2 text-sm" />
        <div className="col-span-2 md:col-span-7">
          <button className="rounded bg-blue-600 text-white px-3 py-2 text-sm hover:bg-blue-700" disabled={busy}>
            {busy ? "در حال ثبت..." : "ثبت قانون تکرارشونده"}
          </button>
        </div>
      </form>
    </div>
  );
}
