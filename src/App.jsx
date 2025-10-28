import React from "react";
import SummaryCards from "./components/SummaryCards.jsx";
import FlowChart from "./components/FlowChart.jsx";
import CashTable from "./components/CashTable.jsx";
import RecurringForm from "./components/RecurringForm.jsx";
import Toolbar from "./components/Toolbar.jsx";
import { supabase } from "./lib/supabase.js";
import dayjs from "dayjs";

function expandRecurring(rules, horizonStart, horizonEnd) {
  const out = [];
  rules.forEach(r => {
    let cur = dayjs(r.start_date);
    for (let i=0; i<r.count; i++) {
      const g = cur.format("YYYY-MM-DD");
      if (cur.isAfter(horizonEnd)) break;
      if (cur.isBefore(horizonStart)) { cur = cur.add(1, r.unit); continue; }
      out.push({
        id: `rec-${r.id}-${i}`,
        date: g,
        type: r.type,
        project: r.project,
        note: r.note,
        amount: Number(r.amount),
        _recurring: true
      });
      cur = cur.add(1, r.unit);
    }
  });
  return out;
}

function totals(trans) {
  let tin = 0, tout = 0;
  trans.forEach(t => (t.type === "in" ? tin += Number(t.amount) : tout += Number(t.amount)));
  return { tin, tout, net: tin - tout };
}

export default function App() {
  const [transactions, setTransactions] = React.useState([]);
  const [rules, setRules] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [filterMonthFa, setFilterMonthFa] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [granularity, setGranularity] = React.useState("month");

  React.useEffect(() => {
    (async () => {
      const [tRes, rRes] = await Promise.all([
        supabase.from("transactions").select("*").order("date", { ascending: false }),
        supabase.from("recurring_rules").select("*").order("start_date", { ascending: false }),
      ]);
      if (!tRes.error) setTransactions(tRes.data || []);
      if (!rRes.error) setRules(rRes.data || []);
      setLoading(false);
    })();
  }, []);

  React.useEffect(() => {
    const ch1 = supabase
      .channel('transactions-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (p) => {
        if (p.eventType === 'INSERT') setTransactions(prev => [p.new, ...prev]);
        if (p.eventType === 'DELETE') setTransactions(prev => prev.filter(x => x.id !== p.old.id));
        if (p.eventType === 'UPDATE') setTransactions(prev => prev.map(x => x.id === p.new.id ? p.new : x));
      }).subscribe();
    const ch2 = supabase
      .channel('rules-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recurring_rules' }, (p) => {
        if (p.eventType === 'INSERT') setRules(prev => [p.new, ...prev]);
        if (p.eventType === 'DELETE') setRules(prev => prev.filter(x => x.id !== p.old.id));
        if (p.eventType === 'UPDATE') setRules(prev => prev.map(x => x.id === p.new.id ? p.new : x));
      }).subscribe();
    return () => { supabase.removeChannel(ch1); supabase.removeChannel(ch2); };
  }, []);

  const addTx = async (t) => {
    setBusy(true);
    const { data, error } = await supabase.from("transactions").insert([t]).select().single();
    setBusy(false);
    if (!error) setTransactions(prev => [data, ...prev]);
  };
  const delTx = async (id) => {
    setBusy(true);
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    setBusy(false);
    if (!error) setTransactions(prev => prev.filter(x => x.id !== id));
  };

  const importRows = async (rows) => {
    const payload = rows.map(r => ({
      date: r.faDate ? String(r.faDate).replaceAll("-", "/") : r.date,
      type: String(r.type || "").toLowerCase(),
      project: r.project || "عمومی",
      note: r.note || "",
      amount: Number(r.amount),
    }));
    const { faToIso } = await import("./utils/date-fa.js");
    const ready = payload.map(p => ({
      ...p,
      date: p.date && p.date.includes("14") ? faToIso(p.date) : dayjs(p.date).format("YYYY-MM-DD")
    }));
    setBusy(true);
    const { data, error } = await supabase.from("transactions").insert(ready).select();
    setBusy(false);
    if (!error) setTransactions(prev => [...data, ...prev]);
  };

  const fetchAllRows = async () => {
    const { data } = await supabase.from("transactions").select("*").order("date", { ascending: true });
    return data || [];
  };

  const filtered = filterMonthFa
    ? transactions.filter(t => {
        const m = dayjs(t.date).calendar("jalali").format("YYYY-MM");
        return m === filterMonthFa;
      })
    : transactions;

  const allDates = transactions.length ? transactions.map(t => new Date(t.date)) : [new Date()];
  const hStart = new Date(Math.min(...allDates));
  const hEnd = dayjs(new Date(Math.max(...allDates))).add(12, "month").toDate();
  const recurringEvents = expandRecurring(rules, hStart, hEnd);

  const chartData = [...transactions, ...recurringEvents];
  const tAll = totals(filtered);

  return (
    <div className="container max-w-7xl py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">داشبورد جریان نقد (Cash Flow)</h1>
          <p className="text-slate-600 text-sm mt-1">
            تاریخ‌ها بر اساس <strong>شمسی</strong> نمایش داده می‌شوند — واحد: ریال
          </p>
        </div>
      </div>

      <Toolbar
        granularity={granularity}
        setGranularity={setGranularity}
        onImportRows={importRows}
        fetchAllRows={fetchAllRows}
      />

      {loading ? (
        <div className="rounded-xl border bg-white p-6 shadow-sm mt-4">در حال بارگذاری...</div>
      ) : (
        <>
          <div className="my-4">
            <FlowChart data={chartData} granularity={granularity} />
          </div>

          <div className="mb-4">
            <SummaryCards totalIn={tAll.tin} totalOut={tAll.tout} net={tAll.net} monthLabel={filterMonthFa} />
          </div>

          <RecurringForm onCreated={(r)=>setRules(prev=>[r,...prev])} />

          <CashTable
            rows={[...filtered].sort((a,b)=> b.date.localeCompare(a.date))}
            onAdd={addTx}
            onDelete={delTx}
            filterMonth={filterMonthFa}
            setFilterMonth={setFilterMonthFa}
          />

          <div className="mt-6 text-xs text-slate-500">
            {busy ? "در حال انجام عملیات..." : "آماده."} همگام‌سازی زنده فعال است.
          </div>
        </>
      )}
    </div>
  );
}
