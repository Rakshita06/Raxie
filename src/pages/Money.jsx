import { useEffect, useState } from "react";
import MonthNav from "../components/MonthNav";
import PageHeader from "../components/PageHeader";
import { MONTHS, monthKey } from "../lib/dates";
import { CloseIcon, MoneyIcon } from "../components/icons";

const PAYMENT_METHODS = ["Credit Card", "Direct"];
const DEFAULT_BUDGET = 25000;
const inr = (n) => Number(n).toLocaleString("en-IN");

export default function Money({ month, year, onMonth, onYear, moneyData, mutateMoney, toast }) {
  const key = monthKey(year, month);
  const entry = moneyData[key] || { budget: DEFAULT_BUDGET, expenses: [] };
  const expenses = entry.expenses || [];
  const budget = typeof entry.budget === "number" ? entry.budget : DEFAULT_BUDGET;

  const [budgetDraft, setBudgetDraft] = useState(budget);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(PAYMENT_METHODS[0]);

  useEffect(() => {
    setBudgetDraft(budget);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = (fn) => mutateMoney((all) => ({ ...all, [key]: fn(all[key] || { budget: DEFAULT_BUDGET, expenses: [] }) }));

  function saveBudget() {
    const n = Number(budgetDraft);
    update((m) => ({ ...m, budget: isNaN(n) ? DEFAULT_BUDGET : n }));
    toast("Budget updated");
  }

  function addExpense() {
    const n = Number(amount);
    if (!desc.trim() || !n || n <= 0) return;
    update((m) => ({ ...m, expenses: [...(m.expenses || []), { desc: desc.trim(), amount: n, method }] }));
    setDesc("");
    setAmount("");
  }

  const removeExpense = (i) => update((m) => ({ ...m, expenses: m.expenses.filter((_, idx) => idx !== i) }));

  const spent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const left = budget - spent;
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const barColor = left < 0 ? "#C4506B" : pct > 85 ? "var(--gold)" : "var(--sage)";

  return (
    <>
      <PageHeader icon={MoneyIcon} title="Money Management">
        Track what you've spent for {MONTHS[month - 1]} {year}.
      </PageHeader>
      <div className="card">
        <MonthNav month={month} year={year} onMonth={onMonth} onYear={onYear} />
        <span className="field-label">Monthly budget</span>
        <div className="list-add">
          <input
            className="input"
            type="number"
            min="0"
            value={budgetDraft}
            onChange={(e) => setBudgetDraft(e.target.value)}
          />
          <button className="btn btn-primary btn-sm" onClick={saveBudget}>Save</button>
        </div>
        <div
          style={{
            background: "var(--blush-pale)",
            borderRadius: 999,
            height: 14,
            overflow: "hidden",
            margin: "12px 0 8px",
            border: "1px solid var(--line)",
          }}
        >
          <div className="budget-fill" style={{ width: `${pct}%`, background: barColor }} />
        </div>
        <p className="section-sub" style={{ marginBottom: 0 }}>
          Spent ₹{inr(spent)} of ₹{inr(budget)} — {left >= 0 ? `₹${inr(left)} left` : `₹${inr(Math.abs(left))} over budget`}
        </p>
      </div>

      <div className="card">
        <span className="field-label">Add an expense</span>
        <div className="list-add">
          <input className="input" placeholder="What did you spend on?" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <input
            className="input"
            type="number"
            min="0"
            style={{ maxWidth: 130 }}
            placeholder="₹ amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="year-tabs" style={{ marginTop: 6 }}>
          {PAYMENT_METHODS.map((m) => (
            <button key={m} className={method === m ? "active" : ""} onClick={() => setMethod(m)}>{m}</button>
          ))}
        </div>
        <div style={{ textAlign: "right", marginTop: 10 }}>
          <button className="btn btn-primary" onClick={addExpense}>Add expense</button>
        </div>
        <div className="divider" />
        {expenses.length ? (
          expenses.map((e, i) => (
            <div key={i} className="list-item">
              <span className="txt">
                {e.desc} <span style={{ opacity: 0.6, fontWeight: 600 }}>— {e.method}</span>
              </span>
              <span style={{ fontWeight: 800, color: "var(--rose-deep)" }}>₹{inr(e.amount)}</span>
              <button className="btn-icon" aria-label={`Delete ${e.desc}`} onClick={() => removeExpense(i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
          ))
        ) : (
          <p className="section-sub">No expenses logged yet this month.</p>
        )}
      </div>
    </>
  );
}
