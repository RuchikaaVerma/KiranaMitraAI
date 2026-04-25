"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type App = {
  id: string; owner_name: string; phone: string; shop_name: string;
  shop_address: string; loan_amount_requested: number; status: string;
  credit_score: number | null; risk_level: string | null; approved_amount: number | null;
  created_at: string; inventory_score: number | null; location_score: number | null;
  shop_vintage_years: number; daily_revenue: number; items_detected: number | null; stock_value: number | null;
};

type Stats = {
  total_applications: number; approved: number; pending: number;
  review: number; rejected: number; approval_rate: number;
  total_loan_value: number; avg_credit_score: number; avg_processing_time_seconds: number;
};

const DEMO_APPS: App[] = [
  { id: "APP-001", owner_name: "Ramesh Gupta", phone: "+91-9876543210", shop_name: "Gupta General Store", shop_address: "Dharavi, Mumbai", loan_amount_requested: 750000, status: "approved", credit_score: 76.2, risk_level: "low", approved_amount: 637500, created_at: new Date(Date.now() - 7200000).toISOString(), inventory_score: 78.5, location_score: 73.5, shop_vintage_years: 8, daily_revenue: 8000, items_detected: 221, stock_value: 62645 },
  { id: "APP-002", owner_name: "Sunita Devi", phone: "+91-8765432109", shop_name: "Sunita Kirana & Provisions", shop_address: "Pune Camp Area", loan_amount_requested: 500000, status: "review", credit_score: 58.4, risk_level: "medium", approved_amount: 350000, created_at: new Date(Date.now() - 18000000).toISOString(), inventory_score: 62.1, location_score: 55.8, shop_vintage_years: 4, daily_revenue: 4500, items_detected: 98, stock_value: 28000 },
  { id: "APP-003", owner_name: "Mohan Lal", phone: "+91-7654321098", shop_name: "Mohan Ji Kiryana", shop_address: "Jaipur Old City", loan_amount_requested: 300000, status: "pending", credit_score: null, risk_level: null, approved_amount: null, created_at: new Date(Date.now() - 900000).toISOString(), inventory_score: null, location_score: null, shop_vintage_years: 12, daily_revenue: 6000, items_detected: null, stock_value: null },
  { id: "APP-004", owner_name: "Priya Sharma", phone: "+91-6543210987", shop_name: "Priya Super Kirana", shop_address: "Ahmedabad Maninagar", loan_amount_requested: 1000000, status: "approved", credit_score: 82.7, risk_level: "low", approved_amount: 1000000, created_at: new Date(Date.now() - 86400000).toISOString(), inventory_score: 87.3, location_score: 81.2, shop_vintage_years: 15, daily_revenue: 12000, items_detected: 312, stock_value: 95000 },
  { id: "APP-005", owner_name: "Suresh Nair", phone: "+91-5432109876", shop_name: "Nair Provisions Store", shop_address: "Chennai T. Nagar", loan_amount_requested: 400000, status: "rejected", credit_score: 31.5, risk_level: "high", approved_amount: 0, created_at: new Date(Date.now() - 172800000).toISOString(), inventory_score: 28.4, location_score: 44.2, shop_vintage_years: 1, daily_revenue: 1500, items_detected: 22, stock_value: 8000 },
];

const DEMO_STATS: Stats = {
  total_applications: 5, approved: 2, pending: 1, review: 1, rejected: 1,
  approval_rate: 40, total_loan_value: 1637500, avg_credit_score: 61.7, avg_processing_time_seconds: 67
};

const scoreColor = (s: number | null) => {
  if (s === null) return "#475569";
  if (s >= 70) return "#34d399";
  if (s >= 50) return "#fbbf24";
  return "#f87171";
};

const STATUS_CONFIG: Record<string, { label: string; tagClass: string; dot: string }> = {
  approved: { label: "Approved", tagClass: "tag-volt", dot: "#34d399" },
  rejected: { label: "Rejected", tagClass: "tag-ruby", dot: "#f87171" },
  pending: { label: "Pending", tagClass: "tag-amber", dot: "#fbbf24" },
  review: { label: "Review", tagClass: "tag-nova", dot: "#60a5fa" },
};

const RISK_CONFIG: Record<string, { color: string; label: string }> = {
  low: { color: "#34d399", label: "LOW" },
  medium: { color: "#fbbf24", label: "MED" },
  high: { color: "#f87171", label: "HIGH" },
};

export default function AdminDashboard() {
  const [apps, setApps] = useState<App[]>(DEMO_APPS);
  const [stats, setStats] = useState<Stats>(DEMO_STATS);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<App | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API}/applications/stats/dashboard`)
      .then(r => r.json()).then(d => { if (d.success) setStats(d.data); }).catch(() => { });
    fetch(`${API}/applications/`).then(r => r.json()).then(d => { if (d.success) setApps(d.data); }).catch(() => { });
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await fetch(`${API}/applications/${id}/status`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    } catch { }
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : prev);
    setUpdating(null);
  };

  const filtered = apps.filter(a => {
    const matchFilter = filter === "all" || a.status === filter;
    const matchSearch = !search ||
      a.owner_name.toLowerCase().includes(search.toLowerCase()) ||
      a.shop_name.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  const ScoreBar = ({ score }: { score: number | null }) => {
    if (score === null) return <span style={{ color: "#475569" }} className="text-sm">—</span>;
    const color = scoreColor(score);
    return (
      <div className="flex items-center gap-2">
        <span className="font-display font-bold text-sm" style={{ color }}>{score.toFixed(1)}</span>
        <div className="bar-track w-14">
          <div className="bar-fill" style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, ${color}99, ${color})`,
            boxShadow: `0 0 6px ${color}80`,
          }} />
        </div>
      </div>
    );
  };

  const AiScoreBar = ({ label, value }: { label: string; value: number | null }) => {
    if (value === null) return null;
    const color = scoreColor(value);
    return (
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-400">{label}</span>
          <span className="font-display font-bold" style={{ color }}>{value.toFixed(1)}/100</span>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, ${color}80, ${color})`,
            boxShadow: `0 0 8px ${color}60`,
          }} />
        </div>
      </div>
    );
  };

  const topStats = [
    { label: "Total", value: stats.total_applications, icon: "📋", color: "#a78bfa" },
    { label: "Approved", value: stats.approved, icon: "✅", color: "#34d399" },
    { label: "Pending", value: stats.pending, icon: "⏳", color: "#fbbf24" },
    { label: "Review", value: stats.review, icon: "🔍", color: "#60a5fa" },
    { label: "Rejected", value: stats.rejected, icon: "❌", color: "#f87171" },
    { label: "Rate", value: `${stats.approval_rate}%`, icon: "📈", color: "#34d399" },
    { label: "Disbursed", value: `₹${(stats.total_loan_value / 100000).toFixed(1)}L`, icon: "💰", color: "#fb923c" },
    { label: "Avg Score", value: stats.avg_credit_score, icon: "⭐", color: "#fbbf24" },
  ];

  return (
    <div className="mesh-bg min-h-screen">
      <div className="orb orb-volt" style={{ width: 500, height: 500, top: -100, left: -150, opacity: 0.3 }} />
      <div className="orb orb-plasma" style={{ width: 400, height: 400, bottom: 200, right: -100, opacity: 0.25 }} />

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="content-layer max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}
              >
                🏪
              </div>
              <div>
                <span className="font-display font-bold text-white">KiranaMitra</span>
                <span className="text-gradient-volt font-display font-bold"> AI</span>
              </div>
            </Link>
            <span style={{ color: "rgba(255,255,255,0.15)", fontSize: 20 }}>|</span>
            <span className="text-slate-500 text-sm font-display">Admin Dashboard</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-600 text-xs hidden md:inline">Poonawalla Fincorp</span>
            <Link href="/onboarding" className="btn btn-volt text-sm py-2.5 px-4">
              + New Application
            </Link>
          </div>
        </div>
      </nav>

      <div className="content-layer pt-24 pb-12 px-6">
        <div className="max-w-screen-2xl mx-auto">

          {/* ── STATS STRIP ── */}
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3 mb-8">
            {topStats.map((s, i) => (
              <div key={s.label} className="stat-tile anim-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="text-xl mb-2">{s.icon}</div>
                <div
                  className="font-display font-black text-2xl leading-none mb-1"
                  style={{ color: s.color, textShadow: `0 0 12px ${s.color}50` }}
                >
                  {s.value}
                </div>
                <div className="text-[11px] text-slate-500 font-medium">{s.label}</div>
              </div>
            ))}
          </div>

          {/* ── MAIN GRID ── */}
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Applications Table */}
            <div className="lg:col-span-2 card overflow-hidden">
              {/* Table header */}
              <div
                className="p-5 flex flex-wrap items-center gap-3"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <h2 className="font-display font-bold text-white text-lg flex-1">Loan Applications</h2>

                <input
                  className="field text-sm py-2"
                  style={{ maxWidth: 180 }}
                  placeholder="Search applicants..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <div className="flex gap-1.5 flex-wrap">
                  {["all", "approved", "pending", "review", "rejected"].map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className="text-xs px-3 py-1.5 rounded-lg capitalize font-display font-medium transition-all"
                      style={{
                        background: filter === f ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${filter === f ? "rgba(52,211,153,0.4)" : "rgba(255,255,255,0.08)"}`,
                        color: filter === f ? "#34d399" : "#64748b",
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Credit Score</th>
                      <th>Loan Ask</th>
                      <th>Status</th>
                      <th>Risk</th>
                      <th>Age</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(app => {
                      const sc = STATUS_CONFIG[app.status];
                      const rc = app.risk_level ? RISK_CONFIG[app.risk_level] : null;
                      return (
                        <tr
                          key={app.id}
                          onClick={() => setSelected(app)}
                          className={selected?.id === app.id ? "selected" : ""}
                        >
                          <td>
                            <div className="font-medium text-white text-[13.5px]">{app.owner_name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{app.shop_name}</div>
                            <div className="font-mono-code text-[10px] mt-0.5" style={{ color: "#a78bfa" }}>{app.id}</div>
                          </td>
                          <td><ScoreBar score={app.credit_score} /></td>
                          <td>
                            <div className="font-display font-bold text-white text-sm">
                              ₹{(app.loan_amount_requested / 100000).toFixed(1)}L
                            </div>
                            {app.approved_amount != null && app.approved_amount > 0 && (
                              <div className="text-[11px] mt-0.5" style={{ color: "#34d399" }}>
                                ✓ ₹{(app.approved_amount / 100000).toFixed(1)}L approved
                              </div>
                            )}
                          </td>
                          <td>
                            <span className={`tag ${sc.tagClass} text-[10px]`}>
                              <span
                                className="w-1.5 h-1.5 rounded-full inline-block"
                                style={{ background: sc.dot, boxShadow: `0 0 4px ${sc.dot}` }}
                              />
                              {sc.label}
                            </span>
                          </td>
                          <td>
                            {rc ? (
                              <span
                                className="text-xs font-display font-bold"
                                style={{ color: rc.color, textShadow: `0 0 8px ${rc.color}60` }}
                              >
                                {rc.label}
                              </span>
                            ) : (
                              <span className="text-slate-600 text-sm">—</span>
                            )}
                          </td>
                          <td className="text-slate-600 text-xs">{timeAgo(app.created_at)}</td>
                          <td>
                            <div className="flex gap-1.5">
                              {app.status !== "approved" && (
                                <button
                                  onClick={e => { e.stopPropagation(); updateStatus(app.id, "approved"); }}
                                  disabled={updating === app.id}
                                  className="text-[11px] px-2.5 py-1.5 rounded-lg font-display font-semibold transition-all disabled:opacity-40"
                                  style={{
                                    background: "rgba(52,211,153,0.1)",
                                    border: "1px solid rgba(52,211,153,0.3)",
                                    color: "#34d399",
                                  }}
                                >
                                  ✓ Approve
                                </button>
                              )}
                              {app.status !== "rejected" && (
                                <button
                                  onClick={e => { e.stopPropagation(); updateStatus(app.id, "rejected"); }}
                                  disabled={updating === app.id}
                                  className="text-[11px] px-2.5 py-1.5 rounded-lg font-display font-semibold transition-all disabled:opacity-40"
                                  style={{
                                    background: "rgba(248,113,113,0.1)",
                                    border: "1px solid rgba(248,113,113,0.3)",
                                    color: "#f87171",
                                  }}
                                >
                                  ✗ Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {filtered.length === 0 && (
                  <div className="text-center py-16 text-slate-600">
                    <div className="text-4xl mb-3">🔍</div>
                    <p>No applications found</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── DETAIL PANEL ── */}
            <div className="space-y-4">
              {selected ? (
                <>
                  {/* Identity card */}
                  <div className="card p-6">
                    <div className="flex items-start justify-between mb-5">
                      <div>
                        <h3 className="font-display font-bold text-white text-xl">{selected.owner_name}</h3>
                        <p className="text-slate-400 text-sm mt-0.5">{selected.shop_name}</p>
                        <p className="text-slate-600 text-xs mt-0.5">{selected.shop_address}</p>
                      </div>
                      <button
                        onClick={() => setSelected(null)}
                        className="text-slate-500 hover:text-white text-2xl leading-none transition-colors"
                      >
                        ×
                      </button>
                    </div>

                    {/* Credit score ring */}
                    {selected.credit_score !== null && (
                      <div className="flex items-center gap-4 mb-5 p-4 rounded-xl"
                        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                        <div className="relative" style={{ width: 64, height: 64 }}>
                          <svg width="64" height="64" viewBox="0 0 64 64">
                            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                            <circle
                              cx="32" cy="32" r="26" fill="none"
                              stroke={scoreColor(selected.credit_score)}
                              strokeWidth="6"
                              strokeLinecap="round"
                              strokeDasharray={`${(163.4 * selected.credit_score / 100).toFixed(1)} 163.4`}
                              transform="rotate(-90 32 32)"
                              style={{ filter: `drop-shadow(0 0 6px ${scoreColor(selected.credit_score)})` }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="font-display font-black text-sm" style={{ color: scoreColor(selected.credit_score) }}>
                              {selected.credit_score.toFixed(0)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 mb-0.5">Credit Score</div>
                          <div className="font-display font-bold text-lg" style={{ color: scoreColor(selected.credit_score) }}>
                            {selected.credit_score >= 70 ? "Strong" : selected.credit_score >= 50 ? "Moderate" : "Weak"}
                          </div>
                          {selected.risk_level && (
                            <span className={`tag ${selected.risk_level === "low" ? "tag-volt" : selected.risk_level === "medium" ? "tag-amber" : "tag-ruby"} text-[10px] mt-1 inline-flex`}>
                              {selected.risk_level.toUpperCase()} RISK
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {[
                        { label: "Phone", value: selected.phone },
                        { label: "Loan Requested", value: `₹${selected.loan_amount_requested.toLocaleString("en-IN")}` },
                        { label: "Shop Vintage", value: `${selected.shop_vintage_years} years` },
                        { label: "Daily Revenue", value: `₹${selected.daily_revenue.toLocaleString("en-IN")}` },
                      ].map(item => (
                        <div key={item.label} className="flex justify-between items-center text-sm py-1.5"
                          style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <span className="text-slate-500">{item.label}</span>
                          <span className="text-white font-medium">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Scores */}
                  {(selected.inventory_score !== null || selected.location_score !== null) && (
                    <div className="card p-5">
                      <h4 className="font-display font-bold text-white text-sm mb-4 flex items-center gap-2">
                        <span>🤖</span> AI Analysis Scores
                      </h4>
                      <div className="space-y-4">
                        <AiScoreBar label="📦 Inventory Score" value={selected.inventory_score} />
                        <AiScoreBar label="📍 Location Score" value={selected.location_score} />
                      </div>
                      {selected.items_detected && (
                        <div className="flex justify-between text-xs mt-4 pt-3"
                          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                          <span className="text-slate-500">Items Detected</span>
                          <span className="font-display font-bold text-white">{selected.items_detected}</span>
                        </div>
                      )}
                      {selected.stock_value && (
                        <div className="flex justify-between text-xs mt-2">
                          <span className="text-slate-500">Est. Stock Value</span>
                          <span className="font-display font-bold" style={{ color: "#34d399" }}>
                            ₹{selected.stock_value.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="card p-5 space-y-3">
                    <h4 className="font-display font-bold text-white text-sm mb-1">Admin Actions</h4>
                    <button
                      onClick={() => updateStatus(selected.id, "approved")}
                      className="btn btn-success w-full py-3 text-sm"
                    >
                      ✅ Approve Loan
                    </button>
                    <button
                      onClick={() => updateStatus(selected.id, "review")}
                      className="btn btn-ghost w-full py-3 text-sm"
                      style={{ color: "#60a5fa", borderColor: "rgba(96,165,250,0.3)" }}
                    >
                      🔍 Send to Review
                    </button>
                    <button
                      onClick={() => updateStatus(selected.id, "rejected")}
                      className="btn btn-danger w-full py-3 text-sm"
                    >
                      ❌ Reject Application
                    </button>
                  </div>
                </>
              ) : (
                <div className="card p-10 text-center">
                  <div className="text-5xl mb-3 anim-float">👆</div>
                  <p className="text-slate-500 text-sm">Select an application to view details</p>

                  <div className="mt-8 space-y-3 text-left">
                    <div
                      className="p-4 rounded-xl"
                      style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}
                    >
                      <div className="text-[11px] text-slate-500 mb-1 font-display uppercase tracking-wide">Today's Pipeline</div>
                      <div
                        className="font-display font-black text-2xl"
                        style={{ color: "#34d399", textShadow: "0 0 16px rgba(52,211,153,0.4)" }}
                      >
                        ₹{(stats.total_loan_value / 100000).toFixed(1)}L
                      </div>
                    </div>

                    <div
                      className="p-4 rounded-xl"
                      style={{ background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.15)" }}
                    >
                      <div className="text-[11px] text-slate-500 mb-1 font-display uppercase tracking-wide">AI Processing Time</div>
                      <div
                        className="font-display font-black text-2xl"
                        style={{ color: "#a78bfa", textShadow: "0 0 16px rgba(167,139,250,0.4)" }}
                      >
                        {stats.avg_processing_time_seconds}s
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">vs 7–15 days manual</div>
                    </div>

                    <div
                      className="p-4 rounded-xl"
                      style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.15)" }}
                    >
                      <div className="text-[11px] text-slate-500 mb-1 font-display uppercase tracking-wide">Avg Credit Score</div>
                      <div
                        className="font-display font-black text-2xl"
                        style={{ color: "#fbbf24", textShadow: "0 0 16px rgba(251,191,36,0.4)" }}
                      >
                        {stats.avg_credit_score}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}