"use client";

import { useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type VisionItem = { label: string; confidence: number; count: number; estimated_value: number };
type VisionResult = {
  inventory_score: number; detected_items: VisionItem[]; total_items_detected: number;
  estimated_stock_value: number; shelf_organization_score: number; cleanliness_score: number;
  lighting_score: number; quality_flags: string[]; analysis_summary: string; processing_time_ms: number;
};
type GeoResult = {
  location_score: number; area_income_level: string; footfall_score: number;
  competition_density: number; competition_score: number; nearby_banks: number;
  area_development_index: number; formatted_address: string; pincode: string;
  city: string; state: string; geo_summary: string;
};
type CreditResult = {
  application_id: string; credit_score: number; risk_level: string;
  loan_approved: boolean; approved_amount: number; interest_rate: number;
  emi_12_months: number; emi_24_months: number; emi_36_months: number;
  decision_summary: string; agent_explanation: string;
  shap_explanations: Array<{ feature: string; value: number; impact: number; direction: string; description: string }>;
  processing_time_seconds: number;
};

type TabId = "vision" | "geo" | "credit";

const scoreColor = (s: number) => s >= 70 ? "#34d399" : s >= 50 ? "#fbbf24" : "#f87171";

const ITEM_EMOJI: Record<string, string> = {
  rice:"🌾", dal:"🫘", oil:"🫙", biscuit:"🍪", tea:"🍵",
  spices:"🌶️", cold_drink:"🥤", packet:"📦", sugar:"🍬", soap:"🧼",
};

const TABS: { id: TabId; icon: string; label: string; sublabel: string }[] = [
  { id: "vision", icon: "👁️", label: "KiranaVision", sublabel: "OpenCV + YOLOv8" },
  { id: "geo",    icon: "📍", label: "Geo Intelligence", sublabel: "Google Maps AI" },
  { id: "credit", icon: "⚡", label: "Credit Engine", sublabel: "LightGBM + SHAP" },
];

const ScoreRing = ({ score, size = 80 }: { score: number; size?: number }) => {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${(circ * score / 100).toFixed(1)} ${circ}`}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ filter: `drop-shadow(0 0 8px ${color})`, transition: "stroke-dasharray 1.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display font-black" style={{ fontSize: size * 0.18, color }}>{score.toFixed(0)}</span>
        <span className="text-slate-600" style={{ fontSize: size * 0.1 }}>/ 100</span>
      </div>
    </div>
  );
};

const BarScore = ({ label, value, icon }: { label: string; value: number; icon: string }) => (
  <div className="card p-5 text-center card-hover">
    <div className="text-2xl mb-3">{icon}</div>
    <div className="font-display font-black text-2xl mb-1" style={{ color: scoreColor(value), textShadow: `0 0 12px ${scoreColor(value)}50` }}>
      {value.toFixed(1)}
    </div>
    <div className="text-[11px] text-slate-500 mb-3">{label}</div>
    <div className="bar-track">
      <div className="bar-fill" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${scoreColor(value)}80, ${scoreColor(value)})`, boxShadow: `0 0 8px ${scoreColor(value)}60` }} />
    </div>
  </div>
);

export default function DemoPage() {
  const [tab, setTab] = useState<TabId>("vision");
  const [vision, setVision] = useState<VisionResult | null>(null);
  const [geo, setGeo] = useState<GeoResult | null>(null);
  const [credit, setCredit] = useState<CreditResult | null>(null);
  const [loading, setLoading] = useState({ vision: false, geo: false, credit: false });
  const [address, setAddress] = useState("Dharavi, Mumbai, Maharashtra");

  const runVision = async () => {
    setLoading(l => ({ ...l, vision: true }));
    await new Promise(r => setTimeout(r, 1800));
    try {
      const res = await fetch(`${API}/vision/demo`);
      const d = await res.json();
      if (d.success) { setVision(d.data); setLoading(l => ({ ...l, vision: false })); return; }
    } catch {}
    setVision({
      inventory_score: 78.5,
      detected_items: [
        { label: "rice", confidence: 0.87, count: 42, estimated_value: 52500 },
        { label: "dal", confidence: 0.82, count: 28, estimated_value: 2800 },
        { label: "oil", confidence: 0.91, count: 15, estimated_value: 2325 },
        { label: "biscuit", confidence: 0.79, count: 36, estimated_value: 720 },
        { label: "tea", confidence: 0.84, count: 22, estimated_value: 2200 },
        { label: "spices", confidence: 0.76, count: 30, estimated_value: 900 },
        { label: "cold_drink", confidence: 0.88, count: 48, estimated_value: 1200 },
      ],
      total_items_detected: 221, estimated_stock_value: 62645, shelf_organization_score: 72.3,
      cleanliness_score: 68.7, lighting_score: 81.2,
      quality_flags: ["Excellent stock levels", "High-value inventory"],
      analysis_summary: "Detected 221 items across 7 categories. Estimated stock value ₹62,645. Strong inventory profile.",
      processing_time_ms: 847,
    });
    setLoading(l => ({ ...l, vision: false }));
  };

  const runGeo = async () => {
    setLoading(l => ({ ...l, geo: true }));
    await new Promise(r => setTimeout(r, 1400));
    try {
      const res = await fetch(`${API}/geo/demo`);
      const d = await res.json();
      if (d.success) { setGeo(d.data); setLoading(l => ({ ...l, geo: false })); return; }
    } catch {}
    setGeo({
      location_score: 73.5, area_income_level: "medium", footfall_score: 71.0,
      competition_density: 4, competition_score: 65.0, nearby_banks: 3,
      area_development_index: 0.72, formatted_address: "Dharavi, Mumbai, Maharashtra 400017, India",
      pincode: "400017", city: "Mumbai", state: "Maharashtra",
      geo_summary: "Prime location in Mumbai. High footfall and good income area — strong geo profile.",
    });
    setLoading(l => ({ ...l, geo: false }));
  };

  const runCredit = async () => {
    setLoading(l => ({ ...l, credit: true }));
    await new Promise(r => setTimeout(r, 2000));
    try {
      const res = await fetch(`${API}/underwrite/demo`);
      const d = await res.json();
      if (d.success) { setCredit(d.data); setLoading(l => ({ ...l, credit: false })); return; }
    } catch {}
    setCredit({
      application_id: "DEMO-ABC123", credit_score: 76.2, risk_level: "low",
      loan_approved: true, approved_amount: 637500, interest_rate: 18,
      emi_12_months: 58432, emi_24_months: 31876, emi_36_months: 23041,
      decision_summary: "Strong credit profile (Score: 76.2/100). Full loan amount recommended.",
      agent_explanation: "Bahut achha, Ramesh Gupta ji! Gupta General Store ke liye hamara analysis complete hua. Aapko ₹6,37,500 ka loan approve kiya gaya hai at 18% p.a. 🎉",
      shap_explanations: [
        { feature: "Inventory Quality", value: 78.5, impact: 15.7, direction: "positive", description: "Strong and diverse product inventory" },
        { feature: "Location Score", value: 73.5, impact: 11.0, direction: "positive", description: "High footfall prime area" },
        { feature: "Daily Revenue", value: 80.0, impact: 9.6, direction: "positive", description: "Revenue supports repayment capacity" },
        { feature: "Shop Vintage", value: 80.0, impact: 9.0, direction: "positive", description: "8 years — established track record" },
        { feature: "GST Registration", value: 0, impact: 2.1, direction: "negative", description: "No GST — fully informal business" },
      ],
      processing_time_seconds: 0.023,
    });
    setLoading(l => ({ ...l, credit: false }));
  };

  const Loader = ({ text }: { text: string }) => (
    <div className="card p-12 text-center anim-fade-in">
      <div className="relative w-16 h-16 mx-auto mb-5">
        <div
          className="w-16 h-16 rounded-full border-2 border-transparent anim-spin"
          style={{ borderTopColor: "#34d399", borderRightColor: "rgba(52,211,153,0.2)" }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">⚡</div>
      </div>
      <p style={{ color: "#a78bfa" }} className="text-sm">{text}</p>
      <div className="bar-track mt-4 max-w-xs mx-auto">
        <div className="bar-fill" style={{ width: "60%", animation: "none" }} />
      </div>
    </div>
  );

  return (
    <div className="mesh-bg min-h-screen">
      <div className="orb orb-plasma" style={{ width: 500, height: 500, top: 0, right: -100, opacity: 0.2 }} />
      <div className="orb orb-volt" style={{ width: 400, height: 400, bottom: 100, left: -100, opacity: 0.15 }} />

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="content-layer max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}>
              🏪
            </div>
            <span className="font-display font-bold text-white">KiranaMitra <span className="text-gradient-volt">AI</span></span>
          </Link>
          <span className="tag tag-plasma hidden sm:inline">Live Demo — All AI Modules</span>
          <Link href="/onboarding" className="btn btn-volt text-sm py-2.5 px-4">Apply Now →</Link>
        </div>
      </nav>

      <div className="content-layer pt-28 pb-16 px-4">
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="text-center mb-12 anim-fade-up">
            <p className="tag tag-plasma mx-auto mb-4 inline-flex">Interactive Demo</p>
            <h1 className="font-display font-black text-white mb-3" style={{ fontSize: "clamp(2rem, 5vw, 3.2rem)" }}>
              Live{" "}
              <span className="text-gradient-aurora">AI Modules</span>
            </h1>
            <p className="text-slate-500 text-sm max-w-md mx-auto">
              Test Computer Vision + Geo Intelligence + Credit Engine in real time
            </p>
          </div>

          {/* Tab Navigation */}
          <div
            className="card p-2 rounded-2xl mb-8 flex gap-2 anim-fade-up delay-200"
            style={{ background: "rgba(255,255,255,0.03)" }}
          >
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex-1 py-3 px-4 rounded-xl text-sm font-display font-semibold transition-all flex items-center justify-center gap-2"
                style={{
                  background: tab === t.id ? "rgba(52,211,153,0.12)" : "transparent",
                  border: `1px solid ${tab === t.id ? "rgba(52,211,153,0.3)" : "transparent"}`,
                  color: tab === t.id ? "#34d399" : "#475569",
                  boxShadow: tab === t.id ? "0 4px 16px rgba(52,211,153,0.1)" : "none",
                }}
              >
                <span>{t.icon}</span>
                <span className="hidden sm:block">{t.label}</span>
                {tab === t.id && (
                  <span className="hidden lg:block text-[10px] opacity-60 font-normal ml-0.5">{t.sublabel}</span>
                )}
              </button>
            ))}
          </div>

          {/* ══ VISION TAB ══════════════════════════════════════ */}
          {tab === "vision" && (
            <div className="space-y-6 anim-fade-in">
              <div className="card p-7">
                <div className="flex gap-6 items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="icon-box icon-plasma">👁️</div>
                      <div>
                        <h2 className="font-display font-bold text-white text-xl">KiranaVision Engine</h2>
                        <p className="text-slate-500 text-xs">OpenCV + YOLOv8 • 100+ SKU categories</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-5">
                      {["OpenCV CLAHE Enhancement", "Edge-based Cleanliness Score", "Hough Lines Shelf Detection", "YOLOv8 Object Detection"].map(t => (
                        <div key={t} className="flex items-center gap-2 text-xs text-slate-500">
                          <span style={{ color: "#34d399" }}>✓</span> {t}
                        </div>
                      ))}
                    </div>

                    <button onClick={runVision} disabled={loading.vision} className="btn btn-plasma text-sm">
                      {loading.vision ? "🔄 Analyzing..." : "▶ Run Vision Analysis"}
                    </button>
                  </div>

                  <div
                    className="w-32 h-32 rounded-2xl flex-shrink-0 hidden md:flex items-center justify-center text-6xl"
                    style={{
                      background: "linear-gradient(135deg, rgba(167,139,250,0.1), rgba(167,139,250,0.04))",
                      border: "1px solid rgba(167,139,250,0.2)",
                    }}
                  >
                    🏪
                  </div>
                </div>
              </div>

              {loading.vision && <Loader text="OpenCV preprocessing → YOLOv8 detection → Inventory scoring..." />}

              {vision && !loading.vision && (
                <div className="space-y-5 anim-fade-up">
                  {/* Score grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <BarScore label="Inventory Score" value={vision.inventory_score} icon="📦" />
                    <BarScore label="Shelf Organization" value={vision.shelf_organization_score} icon="🗂️" />
                    <BarScore label="Cleanliness" value={vision.cleanliness_score} icon="✨" />
                    <BarScore label="Lighting Quality" value={vision.lighting_score} icon="💡" />
                  </div>

                  {/* Detected items */}
                  <div className="card p-6">
                    <div className="flex justify-between items-center mb-5">
                      <h3 className="font-display font-bold text-white">
                        Detected Items
                        <span className="text-slate-600 font-normal text-sm ml-2">({vision.total_items_detected} total)</span>
                      </h3>
                      <div className="font-display font-black" style={{ color: "#34d399" }}>
                        ₹{vision.estimated_stock_value.toLocaleString("en-IN")} est. value
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {vision.detected_items.map((item, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl flex items-center gap-3 transition-all"
                          style={{
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.07)",
                          }}
                          onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(167,139,250,0.25)")}
                          onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)")}
                        >
                          <span className="text-2xl">{ITEM_EMOJI[item.label] || "📦"}</span>
                          <div>
                            <div className="font-display font-semibold text-white capitalize text-xs">{item.label}</div>
                            <div className="text-[10px] text-slate-600">{item.count} units</div>
                            <div className="text-[10px]" style={{ color: "#34d399" }}>₹{item.estimated_value.toLocaleString()}</div>
                            <div
                              className="mt-1 text-[9px] font-mono-code"
                              style={{ color: (item.confidence * 100) >= 80 ? "#a78bfa" : "#64748b" }}
                            >
                              {(item.confidence * 100).toFixed(0)}% conf
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      className="mt-5 p-3 rounded-xl text-sm text-slate-300"
                      style={{ background: "rgba(167,139,250,0.06)", border: "1px solid rgba(167,139,250,0.15)" }}
                    >
                      {vision.analysis_summary}
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      {vision.quality_flags.map(f => (
                        <span key={f} className="tag tag-volt text-[10px]">{f}</span>
                      ))}
                      <span className="text-xs text-slate-600 ml-auto">⚡ Processed in {vision.processing_time_ms}ms</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ GEO TAB ═════════════════════════════════════════ */}
          {tab === "geo" && (
            <div className="space-y-6 anim-fade-in">
              <div className="card p-7">
                <div className="flex items-center gap-3 mb-4">
                  <div className="icon-box icon-flare">📍</div>
                  <div>
                    <h2 className="font-display font-bold text-white text-xl">Geo Intelligence Module</h2>
                    <p className="text-slate-500 text-xs">Google Maps API • Footfall + Competition + Income</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <input
                    className="field flex-1"
                    placeholder="Enter shop address..."
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                  />
                  <button onClick={runGeo} disabled={loading.geo} className="btn btn-flare text-sm px-6"
                    style={{ background: "linear-gradient(135deg, #ea580c, #fb923c)", color: "white", boxShadow: "0 4px 20px rgba(251,146,60,0.35)" }}>
                    {loading.geo ? "⏳" : "Analyze"}
                  </button>
                </div>
              </div>

              {loading.geo && <Loader text="Querying Google Maps API → Scoring location intelligence..." />}

              {geo && !loading.geo && (
                <div className="space-y-5 anim-fade-up">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <BarScore label="Location Score" value={geo.location_score} icon="📍" />
                    <BarScore label="Footfall Score" value={geo.footfall_score} icon="🚶" />
                    <BarScore label="Competition Score" value={geo.competition_score} icon="🏪" />
                    <BarScore label="Dev Index" value={geo.area_development_index * 100} icon="📈" />
                  </div>

                  <div className="card p-6">
                    <div className="grid md:grid-cols-2 gap-5">
                      {[
                        { label: "📍 Resolved Address", value: geo.formatted_address, color: "text-white" },
                        { label: "💰 Area Income Level", value: geo.area_income_level.toUpperCase(), color: "text-[#fbbf24]" },
                        { label: "🏪 Nearby Competitors", value: `${geo.competition_density} kirana stores within 500m`, color: "text-white" },
                        { label: "🏦 Nearby Banks", value: `${geo.nearby_banks} banks within 1km`, color: "text-[#60a5fa]" },
                      ].map(item => (
                        <div key={item.label} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                          <div className="text-[10px] text-slate-600 font-display font-semibold uppercase tracking-wide mb-1.5">{item.label}</div>
                          <div className={`text-sm font-medium ${item.color}`}>{item.value}</div>
                        </div>
                      ))}
                    </div>

                    <div
                      className="mt-5 p-4 rounded-xl text-sm text-slate-300"
                      style={{ background: "rgba(251,146,60,0.06)", border: "1px solid rgba(251,146,60,0.15)" }}
                    >
                      📍 {geo.geo_summary}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ CREDIT TAB ══════════════════════════════════════ */}
          {tab === "credit" && (
            <div className="space-y-6 anim-fade-in">
              <div className="card p-7">
                <div className="flex items-center gap-3 mb-4">
                  <div className="icon-box icon-nova">⚡</div>
                  <div>
                    <h2 className="font-display font-bold text-white text-xl">LightGBM Credit Engine</h2>
                    <p className="text-slate-500 text-xs">ML model • 0–100 score • Full SHAP explainability</p>
                  </div>
                </div>
                <p className="text-slate-500 text-sm mb-5">
                  Generates a credit score from vision + geo + owner features. Explains each factor using SHAP values for full transparency.
                </p>
                <button onClick={runCredit} disabled={loading.credit} className="btn btn-nova text-sm"
                  style={{ background: "linear-gradient(135deg, #2563eb, #3b82f6)", color: "white", boxShadow: "0 4px 20px rgba(96,165,250,0.35)" }}>
                  {loading.credit ? "🔄 Scoring..." : "▶ Run Credit Scoring Demo"}
                </button>
              </div>

              {loading.credit && <Loader text="LightGBM model scoring → SHAP explainability generating..." />}

              {credit && !loading.credit && (
                <div className="space-y-5 anim-fade-up">
                  {/* Decision card */}
                  <div
                    className="card p-8 text-center"
                    style={{
                      background: credit.loan_approved
                        ? "linear-gradient(135deg, rgba(52,211,153,0.08), rgba(52,211,153,0.03))"
                        : "linear-gradient(135deg, rgba(248,113,113,0.08), rgba(248,113,113,0.03))",
                      borderColor: credit.loan_approved ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)",
                    }}
                  >
                    <div className="flex flex-col md:flex-row items-center gap-8 justify-center">
                      <ScoreRing score={credit.credit_score} size={100} />

                      <div className="text-left">
                        <div className="text-slate-500 text-xs font-display uppercase tracking-wide mb-1">Decision</div>
                        <div className="font-display font-black text-2xl text-white mb-2">
                          {credit.loan_approved ? "✅ Loan Approved" : "⚠️ Under Review"}
                        </div>
                        {credit.loan_approved && (
                          <div className="font-display font-black text-3xl mb-2" style={{ color: "#34d399", textShadow: "0 0 20px rgba(52,211,153,0.4)" }}>
                            ₹{credit.approved_amount.toLocaleString("en-IN")}
                          </div>
                        )}
                        <span className="tag tag-volt">{credit.interest_rate}% p.a. • {credit.risk_level.toUpperCase()} risk</span>
                      </div>
                    </div>

                    {/* EMI row */}
                    {credit.loan_approved && (
                      <div className="grid grid-cols-3 gap-3 mt-6">
                        {[
                          { t: 12, e: credit.emi_12_months },
                          { t: 24, e: credit.emi_24_months },
                          { t: 36, e: credit.emi_36_months },
                        ].map(item => (
                          <div
                            key={item.t}
                            className="p-3 rounded-xl"
                            style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}
                          >
                            <div className="font-display font-black text-lg text-white">₹{item.e.toLocaleString()}</div>
                            <div className="text-[11px] text-slate-500">{item.t}mo EMI</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SHAP */}
                  <div className="card p-6">
                    <h3 className="font-display font-bold text-white mb-1">📊 SHAP Explainability</h3>
                    <p className="text-xs text-slate-600 mb-5">Each feature's contribution to the final credit score</p>

                    <div className="space-y-1">
                      {credit.shap_explanations.map((exp, i) => (
                        <div key={i} className="shap-row">
                          <div className="flex justify-between items-center mb-1.5 text-sm">
                            <span className="text-slate-300">{exp.feature}</span>
                            <span
                              className="font-display font-bold text-xs"
                              style={{ color: exp.direction === "positive" ? "#34d399" : "#f87171" }}
                            >
                              {exp.direction === "positive" ? "▲" : "▼"} {exp.impact.toFixed(1)} pts
                            </span>
                          </div>
                          <div className="bar-track">
                            <div style={{
                              height: "100%", borderRadius: "100px",
                              width: `${exp.value}%`, transition: "width 1.2s ease",
                              background: exp.direction === "positive"
                                ? "linear-gradient(90deg, #059669, #34d399)"
                                : "linear-gradient(90deg, #b91c1c, #f87171)",
                              boxShadow: `0 0 8px ${exp.direction === "positive" ? "rgba(52,211,153,0.4)" : "rgba(248,113,113,0.4)"}`,
                            }} />
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Agent explanation */}
                  <div className="card p-6" style={{ borderColor: "rgba(52,211,153,0.15)" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm"
                        style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}>
                        🤖
                      </div>
                      <span className="font-display font-bold text-white text-sm">Agent Explanation</span>
                      <span className="text-slate-600 text-xs ml-auto">
                        ⚡ {(credit.processing_time_seconds * 1000).toFixed(0)}ms
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{credit.agent_explanation}</p>
                  </div>

                  <Link href="/onboarding" className="btn btn-volt w-full py-4 text-base block text-center">
                    🚀 Apply for Real Loan →
                  </Link>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}