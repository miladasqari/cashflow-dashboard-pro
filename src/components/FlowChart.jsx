import React from "react";
import { faLabel, startOfGranularity, addByUnit } from "../utils/date-fa";

export default function FlowChart({ data, granularity }) {
  if (!data?.length) return null;

  const dates = data.map(d => new Date(d.date));
  let minD = new Date(Math.min(...dates));
  let maxD = new Date(Math.max(...dates));
  minD = startOfGranularity(minD, granularity).toDate();

  const stepUnit = granularity === "quarter" ? "month" : granularity;
  const step = granularity === "quarter" ? 3 : 1;

  const buckets = new Map();
  for (let d = new Date(minD); d <= maxD; d = addByUnit(d, stepUnit, step).toDate()) {
    const key = `${d.toISOString().slice(0,10)}|${granularity}`;
    buckets.set(key, { key, start: new Date(d), in: 0, out: 0 });
  }
  data.forEach(t => {
    const s = startOfGranularity(t.date, granularity).toDate();
    const key = `${s.toISOString().slice(0,10)}|${granularity}`;
    const b = buckets.get(key);
    if (!b) return;
    if (t.type === "in") b.in += Number(t.amount);
    else b.out += Number(t.amount);
  });

  const series = Array.from(buckets.values()).sort((a,b)=>a.start-b.start).map(b => ({
    label: faLabel(b.start, granularity),
    in: b.in, out: b.out, net: b.in - b.out
  }));
  const maxVal = Math.max(...series.map(s => Math.max(s.in, s.out, Math.abs(s.net)))) || 1;

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-3 text-sm text-slate-600">نمودار جریان نقد ({granularity})</div>
      <div className="flex items-end gap-4 overflow-x-auto pb-2">
        {series.map((s, i) => {
          const inH = Math.max(8, (s.in/maxVal)*160);
          const outH = Math.max(8, (s.out/maxVal)*160);
          const netH = Math.max(8, (Math.abs(s.net)/maxVal)*160);
          return (
            <div key={i} className="flex flex-col items-center min-w-20">
              <div className="flex items-end gap-1 h-44">
                <div className="w-4 rounded bg-emerald-400" style={{height: inH}} title={`In: ${s.in.toLocaleString("fa-IR")}`}></div>
                <div className="w-4 rounded bg-slate-400" style={{height: outH}} title={`Out: ${s.out.toLocaleString("fa-IR")}`}></div>
                <div className="w-4 rounded bg-blue-500" style={{height: netH}} title={`Net: ${s.net.toLocaleString("fa-IR")}`}></div>
              </div>
              <div className="mt-2 text-xs text-slate-600 text-center">{s.label}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 text-xs text-slate-500">سبز: ورودی — خاکستری: خروجی — آبی: خالص</div>
    </div>
  );
}
