import React from "react";
import { toRial } from "../utils/format";

export default function SummaryCards({ totalIn, totalOut, net, monthLabel }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="text-sm text-slate-500">ورودی نقدی {monthLabel ? `(${monthLabel})` : ""}</div>
        <div className="mt-2 text-2xl font-bold">{toRial(totalIn)}</div>
      </div>
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="text-sm text-slate-500">خروجی نقدی {monthLabel ? `(${monthLabel})` : ""}</div>
        <div className="mt-2 text-2xl font-bold">{toRial(totalOut)}</div>
      </div>
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="text-sm text-slate-500">جریان نقدی خالص {monthLabel ? `(${monthLabel})` : ""}</div>
        <div className="mt-2 text-2xl font-bold">{toRial(net)}</div>
      </div>
    </div>
  );
}
