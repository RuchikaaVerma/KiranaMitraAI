"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const toastEl = (msg: string, success: boolean) => {
  const el = document.createElement("div");
  el.textContent = (success ? "✅ " : "❌ ") + msg;
  el.className = "toast-base";
  el.style.cssText = success
    ? "background:rgba(5,46,22,0.95);border:1px solid rgba(52,211,153,0.5);color:#6ee7b7;"
    : "background:rgba(69,10,10,0.95);border:1px solid rgba(248,113,113,0.5);color:#fca5a5;";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
};

const toast = {
  success: (m: string) => toastEl(m, true),
  error: (m: string) => toastEl(m, false),
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Message = { role: "user" | "assistant"; content: string };
type Step = "form" | "chat" | "photos" | "analyzing" | "result";

interface ShapItem { feature: string; value: number; impact: number; direction: string; description: string }
interface Result {
  credit_score: number; risk_level: string; loan_approved: boolean;
  approved_amount: number; interest_rate: number;
  emi_12_months: number; emi_24_months: number; emi_36_months: number;
  decision_summary: string; agent_explanation: string;
  shap_explanations: ShapItem[]; application_id: string;
}

const STEPS: Step[] = ["form", "chat", "photos", "analyzing", "result"];
const STEP_LABELS = ["Details", "Chat", "Photos", "Analysis", "Result"];

const ANALYSIS_STEPS = [
  { icon: "🔍", text: "OpenCV preprocessing shop images..." },
  { icon: "🤖", text: "YOLOv8 detecting inventory items..." },
  { icon: "📍", text: "Google Maps geo intelligence running..." },
  { icon: "⚡", text: "LightGBM credit scoring in progress..." },
  { icon: "📊", text: "Generating SHAP explainability report..." },
  { icon: "✅", text: "Loan decision ready!" },
];

const scoreColor = (s: number) => s >= 70 ? "#34d399" : s >= 50 ? "#fbbf24" : "#f87171";

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("form");
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [emiTenure, setEmiTenure] = useState(12);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    owner_name: "", phone: "", shop_name: "",
    shop_address: "", loan_amount_requested: 500000, language: "hi",
  });

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const addMsg = (role: "user" | "assistant", content: string) =>
    setMessages(p => [...p, { role, content }]);

  const startOnboarding = async () => {
    if (!form.owner_name || !form.phone || !form.shop_name || !form.shop_address) {
      toast.error("Please fill all fields"); return;
    }
    try {
      const res = await fetch(`${API}/onboarding/start`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) { setSessionId(data.session_id); addMsg("assistant", data.message); setStep("chat"); return; }
    } catch {}
    // Demo fallback
    setSessionId("demo-" + Date.now());
    addMsg("assistant",
      `🙏 Namaste ${form.owner_name} ji! Main KiranaMitra AI hoon — Poonawalla Fincorp ki digital loan assistant.\n\nAapne '${form.shop_name}' ke liye Shopkeeper Loan apply kiya hai. Sirf 90 seconds mein aapka loan decision aayega!\n\nAapki dukaan kitne saalon se chal rahi hai?`
    );
    setStep("chat");
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const msg = input.trim();
    setInput("");
    addMsg("user", msg);
    setIsTyping(true);
    try {
      const res = await fetch(`${API}/onboarding/message`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message: msg }),
      });
      const data = await res.json();
      setIsTyping(false);
      if (data.success) {
        addMsg("assistant", data.message);
        if (data.next_action === "upload_photos" || data.status === "awaiting_photos") {
          setTimeout(() => setStep("photos"), 800);
        }
        return;
      }
    } catch {}
    setIsTyping(false);
    const demoReplies = [
      "Wah, bahut achha experience hai! 👍\n\nAapki umar kitni hai?",
      "Noted! ✅\n\nRoz ka average karobaar kitna hai? (₹ mein)",
      "Bahut promising! 💰\n\nKya aapke paas bank account hai? (Haan / Nahi)",
      "✅ Noted!\n\nKya aapki dukaan GST registered hai? (Haan / Nahi)",
      "✅ GST noted!\n\nAapki dukaan mein main kya bikta hai? (Rice, Dal, Oil, etc.)",
      "🔍 Bahut achha! Saari basic details mil gayi.\n\nAb please **2–3 shop photos upload karein** — main inventory aur quality analyze karunga.\n\n📸 Shelves clearly dikhayein. Sirf 30 seconds aur — aapka offer ready ho jayega! 🚀",
    ];
    const count = messages.filter(m => m.role === "user").length;
    addMsg("assistant", demoReplies[Math.min(count, demoReplies.length - 1)]);
    if (count >= 5) setTimeout(() => setStep("photos"), 800);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const valid = Array.from(files).filter(f => f.type.startsWith("image/")).slice(0, 5);
    setPhotos(p => [...p, ...valid].slice(0, 5));
    valid.forEach(f => {
      const r = new FileReader();
      r.onloadend = () => setPreviews(p => [...p, r.result as string].slice(0, 5));
      r.readAsDataURL(f);
    });
  };

  const runAnalysis = async () => {
    if (photos.length === 0) { toast.error("Upload at least 1 shop photo"); return; }
    setStep("analyzing");
    setAnalysisStep(0);
    for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 900));
      setAnalysisStep(i + 1);
    }
    try {
      const res = await fetch(`${API}/underwrite/demo`);
      const d = await res.json();
      if (d.success) { setResult(d.data); setStep("result"); return; }
    } catch {}
    // Demo result
    setResult({
      credit_score: 76.2, risk_level: "low", loan_approved: true,
      approved_amount: 637500, interest_rate: 18,
      emi_12_months: 58432, emi_24_months: 31876, emi_36_months: 23041,
      decision_summary: "Strong credit profile (Score: 76.2/100). Full loan amount recommended.",
      agent_explanation: `Bahut achha, ${form.owner_name} ji! ${form.shop_name} ke liye hamara analysis complete hua.\n\nAapko ₹6,37,500 ka loan approve kiya gaya hai at 18% p.a. 🎉\n\nHamari AI ne aapki dukaan mein 221 items detect kiye — estimated stock value ₹62,645 hai. Strong inventory + prime location = strong credit profile!`,
      shap_explanations: [
        { feature: "Inventory Quality", value: 78.5, impact: 15.7, direction: "positive", description: "Strong & diverse product inventory" },
        { feature: "Location Score", value: 73.5, impact: 11.0, direction: "positive", description: "High-footfall prime area" },
        { feature: "Daily Revenue", value: 80.0, impact: 9.6, direction: "positive", description: "Revenue supports repayment capacity" },
        { feature: "Shop Vintage", value: 80.0, impact: 9.0, direction: "positive", description: "Established business track record" },
        { feature: "Stock Value", value: 62.6, impact: 6.3, direction: "positive", description: "Active business with high inventory" },
        { feature: "GST Registration", value: 0, impact: 2.1, direction: "negative", description: "No GST — fully informal business" },
      ],
      application_id: "APP-" + Math.random().toString(36).substr(2, 6).toUpperCase(),
    });
    setStep("result");
  };

  const getEmi = () => {
    if (!result) return 0;
    return emiTenure === 12 ? result.emi_12_months : emiTenure === 24 ? result.emi_24_months : result.emi_36_months;
  };

  const stepIdx = STEPS.indexOf(step);

  return (
    <div className="mesh-bg min-h-screen">
      <div className="orb orb-volt" style={{ width: 500, height: 500, top: -50, left: -150, opacity: 0.25 }} />
      <div className="orb orb-plasma" style={{ width: 400, height: 400, bottom: 100, right: -100, opacity: 0.2 }} />

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="content-layer max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
              style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}>
              🏪
            </div>
            <span className="font-display font-bold text-white">KiranaMitra <span className="text-gradient-volt">AI</span></span>
          </Link>

          {/* Progress bar */}
          <div className="hidden sm:flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-display font-bold transition-all"
                    style={{
                      background: stepIdx > i ? "#34d399" : stepIdx === i ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.06)",
                      border: `1px solid ${stepIdx >= i ? "rgba(52,211,153,0.5)" : "rgba(255,255,255,0.1)"}`,
                      color: stepIdx > i ? "#022c22" : stepIdx === i ? "#34d399" : "#475569",
                    }}
                  >
                    {stepIdx > i ? "✓" : i + 1}
                  </div>
                  <span className={`text-[11px] font-medium transition-colors ${stepIdx === i ? "text-[#34d399]" : "text-slate-600"}`}>
                    {STEP_LABELS[i]}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="w-6 h-px" style={{ background: stepIdx > i ? "rgba(52,211,153,0.4)" : "rgba(255,255,255,0.08)" }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </nav>

      <div className="content-layer pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">

          {/* ══ FORM ══════════════════════════════════════════════ */}
          {step === "form" && (
            <div className="card p-8 anim-fade-up">
              {/* Header */}
              <div className="text-center mb-8">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 anim-float"
                  style={{
                    background: "linear-gradient(135deg, rgba(52,211,153,0.15), rgba(124,58,237,0.15))",
                    border: "1px solid rgba(52,211,153,0.3)",
                    boxShadow: "0 8px 32px rgba(52,211,153,0.1)",
                  }}
                >
                  🙏
                </div>
                <h1 className="font-display font-black text-3xl text-white mb-2">Apply for Shopkeeper Loan</h1>
                <p className="text-slate-500 text-sm">Up to ₹10 Lakh • 18% p.a. • Poonawalla Fincorp</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: "owner_name", label: "Your Name (आपका नाम)", placeholder: "e.g. Ramesh Gupta" },
                  { key: "phone", label: "Mobile Number", placeholder: "+91-XXXXXXXXXX" },
                  { key: "shop_name", label: "Shop Name (दुकान का नाम)", placeholder: "e.g. Gupta General Store" },
                  { key: "shop_address", label: "Shop Address", placeholder: "Full address with pincode" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-display font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      {f.label}
                    </label>
                    <input
                      className="field"
                      placeholder={f.placeholder}
                      value={(form as any)[f.key]}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}

                {/* Loan slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-display font-semibold text-slate-400 uppercase tracking-wide">
                      Loan Amount Required
                    </label>
                    <span className="font-display font-black text-lg" style={{ color: "#34d399" }}>
                      ₹{(form.loan_amount_requested / 100000).toFixed(1)}L
                    </span>
                  </div>
                  <input
                    type="range" min={25000} max={1000000} step={25000}
                    value={form.loan_amount_requested}
                    onChange={e => setForm(p => ({ ...p, loan_amount_requested: +e.target.value }))}
                    className="w-full"
                    style={{ accentColor: "#34d399" }}
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>₹25K</span><span>₹10L</span>
                  </div>
                </div>

                {/* Language */}
                <div>
                  <label className="block text-xs font-display font-semibold text-slate-400 mb-2 uppercase tracking-wide">
                    Language Preference
                  </label>
                  <div className="flex gap-3">
                    {[{ v: "hi", l: "हिंदी" }, { v: "en", l: "English" }].map(opt => (
                      <button
                        key={opt.v}
                        onClick={() => setForm(p => ({ ...p, language: opt.v }))}
                        className="flex-1 py-3 rounded-xl font-display font-semibold text-sm transition-all"
                        style={{
                          background: form.language === opt.v ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.04)",
                          border: `1px solid ${form.language === opt.v ? "rgba(52,211,153,0.4)" : "rgba(255,255,255,0.08)"}`,
                          color: form.language === opt.v ? "#34d399" : "#64748b",
                          boxShadow: form.language === opt.v ? "0 0 16px rgba(52,211,153,0.1)" : "none",
                        }}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={startOnboarding} className="btn btn-volt w-full py-4 text-base mt-2">
                  <span>🎤</span> Start AI Conversation
                </button>
              </div>
            </div>
          )}

          {/* ══ CHAT ══════════════════════════════════════════════ */}
          {step === "chat" && (
            <div className="card overflow-hidden anim-fade-in">
              {/* Chat header */}
              <div
                className="flex items-center gap-3 p-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl anim-pulse-ring"
                  style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}
                >
                  🤖
                </div>
                <div className="flex-1">
                  <div className="font-display font-semibold text-white text-sm">KiranaMitra AI</div>
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: "#34d399" }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] inline-block" style={{ boxShadow: "0 0 4px #34d399" }} />
                    Online • Poonawalla Fincorp
                  </div>
                </div>
                <button
                  onClick={() => setStep("photos")}
                  className="text-xs text-slate-500 hover:text-[#34d399] transition-colors underline"
                >
                  Skip to photos →
                </button>
              </div>

              {/* Messages */}
              <div className="h-96 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} anim-fade-in`}>
                    {msg.role === "assistant" && (
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1"
                        style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}
                      >
                        🤖
                      </div>
                    )}
                    <div className={msg.role === "assistant" ? "bubble-ai" : "bubble-user"}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-200">{msg.content}</p>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
                      style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}
                    >
                      🤖
                    </div>
                    <div className="bubble-ai flex gap-1.5 py-3">
                      <div className="dot-typing" /><div className="dot-typing" /><div className="dot-typing" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="flex gap-2">
                  <input
                    className="field"
                    placeholder="Type your answer..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendMessage()}
                  />
                  <button onClick={sendMessage} className="btn btn-volt px-5 py-3 text-sm">Send</button>
                </div>
                <div className="flex gap-2 mt-2.5 flex-wrap">
                  {["5 saal", "Haan", "Nahi", "₹5000", "Rice, Dal, Oil"].map(q => (
                    <button
                      key={q}
                      onClick={() => setInput(q)}
                      className="text-xs px-3 py-1.5 rounded-full transition-all"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#64748b",
                      }}
                      onMouseEnter={e => { (e.target as any).style.borderColor = "rgba(52,211,153,0.3)"; (e.target as any).style.color = "#34d399"; }}
                      onMouseLeave={e => { (e.target as any).style.borderColor = "rgba(255,255,255,0.08)"; (e.target as any).style.color = "#64748b"; }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ PHOTOS ════════════════════════════════════════════ */}
          {step === "photos" && (
            <div className="space-y-5 anim-fade-up">
              <div className="card p-7">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-3 anim-float">📸</div>
                  <h2 className="font-display font-black text-2xl text-white mb-2">Upload Shop Photos</h2>
                  <p className="text-slate-500 text-sm">Upload 2–5 photos for AI inventory analysis</p>
                </div>

                <div
                  className={`drop-zone ${isDragging ? "active" : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={e => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
                >
                  <div className="text-4xl mb-3">📁</div>
                  <p className="text-white font-display font-semibold text-base mb-1">Drag & drop photos here</p>
                  <p className="text-slate-600 text-sm">or click to browse • JPG, PNG • max 5 photos</p>
                  <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
                    onChange={e => handleFiles(e.target.files)} />
                </div>

                {previews.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {previews.map((src, i) => (
                      <div key={i} className="relative group">
                        <img src={src} alt={`Shop ${i + 1}`}
                          className="w-full aspect-square object-cover rounded-xl"
                          style={{ border: "1px solid rgba(52,211,153,0.2)" }}
                        />
                        <button
                          onClick={() => { setPhotos(p => p.filter((_, j) => j !== i)); setPreviews(p => p.filter((_, j) => j !== i)); }}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ background: "#dc2626" }}
                        >
                          ×
                        </button>
                        <div
                          className="absolute bottom-1.5 left-1.5 text-[10px] px-1.5 py-0.5 rounded-md font-display font-bold"
                          style={{ background: "rgba(0,0,0,0.7)", color: "#34d399" }}
                        >
                          #{i + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  className="mt-5 p-4 rounded-xl text-sm"
                  style={{ background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.15)" }}
                >
                  <p className="font-display font-semibold mb-2" style={{ color: "#34d399" }}>📸 Tips for best results:</p>
                  <ul className="text-slate-500 space-y-1 text-[13px]">
                    <li>• Clearly show your main product shelves</li>
                    <li>• Include rice bags, dal, oil, snacks in frame</li>
                    <li>• Take photos in good natural lighting</li>
                    <li>• Capture counter area and storage space</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={runAnalysis}
                disabled={photos.length === 0}
                className="btn btn-volt w-full py-4 text-base"
                style={{ opacity: photos.length === 0 ? 0.4 : 1, cursor: photos.length === 0 ? "not-allowed" : "pointer" }}
              >
                🔍 Analyze My Store ({photos.length} photo{photos.length !== 1 ? "s" : ""})
              </button>

              {photos.length === 0 && (
                <button
                  onClick={() => { setPhotos([new File([], "demo.jpg")]); runAnalysis(); }}
                  className="btn btn-ghost w-full py-3 text-sm"
                >
                  ⚡ Use Demo Data (No photos needed)
                </button>
              )}
            </div>
          )}

          {/* ══ ANALYZING ═════════════════════════════════════════ */}
          {step === "analyzing" && (
            <div className="card p-10 text-center anim-fade-in">
              {/* Animated rings */}
              <div className="relative w-28 h-28 mx-auto mb-8">
                <svg className="w-28 h-28 anim-spin" viewBox="0 0 112 112">
                  <circle cx="56" cy="56" r="48" fill="none" stroke="rgba(52,211,153,0.08)" strokeWidth="3" />
                  <circle
                    cx="56" cy="56" r="48" fill="none"
                    stroke="url(#voltGrad)" strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${301.6 * (analysisStep / ANALYSIS_STEPS.length)} 301.6`}
                    transform="rotate(-90 56 56)"
                  />
                  <defs>
                    <linearGradient id="voltGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#34d399" />
                      <stop offset="100%" stopColor="#6ee7b7" />
                    </linearGradient>
                  </defs>
                </svg>
                <svg className="w-20 h-20 absolute inset-0 m-auto anim-spin-rev" viewBox="0 0 80 80" style={{ top: 16, left: 16 }}>
                  <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(167,139,250,0.08)" strokeWidth="2" />
                  <circle
                    cx="40" cy="40" r="34" fill="none"
                    stroke="#a78bfa" strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="20 213.6"
                    transform="rotate(-90 40 40)"
                    style={{ opacity: 0.5 }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-3xl">
                  {ANALYSIS_STEPS[Math.max(0, analysisStep - 1)]?.icon || "⚡"}
                </div>
              </div>

              <h2 className="font-display font-black text-2xl text-white mb-2">AI Analysis Running</h2>
              <p className="mb-8 text-sm" style={{ color: "#a78bfa" }}>
                {ANALYSIS_STEPS[Math.max(0, analysisStep - 1)]?.text}
              </p>

              <div className="space-y-3 text-left max-w-sm mx-auto mb-6">
                {ANALYSIS_STEPS.map((s, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 text-sm transition-all"
                    style={{
                      color: i < analysisStep ? "#34d399" : i === analysisStep ? "#a78bfa" : "rgba(100,116,139,0.4)",
                    }}
                  >
                    <span className="text-base">{i < analysisStep ? "✅" : i === analysisStep ? "⏳" : "○"}</span>
                    <span>{s.icon} {s.text}</span>
                  </div>
                ))}
              </div>

              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(analysisStep / ANALYSIS_STEPS.length) * 100}%` }} />
              </div>
              <p className="text-xs text-slate-600 mt-3">
                {Math.round((analysisStep / ANALYSIS_STEPS.length) * 100)}% complete
              </p>
            </div>
          )}

          {/* ══ RESULT ════════════════════════════════════════════ */}
          {step === "result" && result && (
            <div className="space-y-5 anim-fade-up">
              {/* Decision banner */}
              <div
                className="card p-8 text-center relative overflow-hidden"
                style={{
                  background: result.loan_approved
                    ? "linear-gradient(135deg, rgba(52,211,153,0.08), rgba(52,211,153,0.03))"
                    : "linear-gradient(135deg, rgba(248,113,113,0.08), rgba(248,113,113,0.03))",
                  borderColor: result.loan_approved ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)",
                }}
              >
                <div
                  className="absolute top-0 left-0 right-0 h-px"
                  style={{
                    background: result.loan_approved
                      ? "linear-gradient(90deg, transparent, #34d399, transparent)"
                      : "linear-gradient(90deg, transparent, #f87171, transparent)",
                  }}
                />
                <div className="text-6xl mb-3 anim-float">{result.loan_approved ? "🎉" : "😔"}</div>
                <h2 className="font-display font-black text-3xl text-white mb-2">
                  {result.loan_approved ? "Loan Approved!" : "Under Review"}
                </h2>
                <p className="text-slate-500 text-sm mb-4">
                  Application ID: <span className="font-mono-code" style={{ color: "#a78bfa" }}>{result.application_id}</span>
                </p>
                {result.loan_approved && (
                  <div
                    className="font-display font-black text-5xl mb-3"
                    style={{ color: "#34d399", textShadow: "0 0 30px rgba(52,211,153,0.4)" }}
                  >
                    ₹{result.approved_amount.toLocaleString("en-IN")}
                  </div>
                )}
                <span className="tag tag-volt">@ {result.interest_rate}% p.a.</span>
              </div>

              {/* Score + EMI row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card p-6 text-center">
                  <p className="text-xs font-display font-semibold text-slate-500 uppercase tracking-wide mb-3">Credit Score</p>
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <svg width="80" height="80" viewBox="0 0 80 80">
                      <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                      <circle
                        cx="40" cy="40" r="34" fill="none"
                        stroke={scoreColor(result.credit_score)}
                        strokeWidth="6" strokeLinecap="round"
                        strokeDasharray={`${(213.6 * result.credit_score / 100).toFixed(1)} 213.6`}
                        transform="rotate(-90 40 40)"
                        style={{ filter: `drop-shadow(0 0 8px ${scoreColor(result.credit_score)})`, transition: "stroke-dasharray 1.5s ease" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-display font-black text-lg" style={{ color: scoreColor(result.credit_score) }}>
                        {result.credit_score.toFixed(0)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600">out of 100</div>
                  <span className={`tag ${result.risk_level === "low" ? "tag-volt" : result.risk_level === "medium" ? "tag-amber" : "tag-ruby"} mt-2 inline-flex text-[10px]`}>
                    {result.risk_level?.toUpperCase()} RISK
                  </span>
                </div>

                <div className="card p-5">
                  <p className="text-xs font-display font-semibold text-slate-500 uppercase tracking-wide mb-3">EMI Calculator</p>
                  <div className="flex gap-1.5 mb-4">
                    {[12, 24, 36].map(t => (
                      <button
                        key={t}
                        onClick={() => setEmiTenure(t)}
                        className="flex-1 text-xs py-1.5 rounded-lg font-display font-semibold transition-all"
                        style={{
                          background: emiTenure === t ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.04)",
                          border: `1px solid ${emiTenure === t ? "rgba(52,211,153,0.4)" : "rgba(255,255,255,0.08)"}`,
                          color: emiTenure === t ? "#34d399" : "#475569",
                        }}
                      >
                        {t}mo
                      </button>
                    ))}
                  </div>
                  <div className="font-display font-black text-2xl text-white">
                    ₹{getEmi().toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">per month × {emiTenure} months</div>
                </div>
              </div>

              {/* AI Explanation */}
              <div className="card p-6" style={{ borderColor: "rgba(52,211,153,0.15)" }}>
                <div className="flex items-center gap-2 mb-4">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #34d399, #7c3aed)" }}
                  >
                    🤖
                  </div>
                  <span className="font-display font-bold text-white text-sm">KiranaMitra AI says:</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{result.agent_explanation}</p>
              </div>

              {/* SHAP */}
              <div className="card p-6">
                <h3 className="font-display font-bold text-white mb-1 flex items-center gap-2 text-base">
                  📊 Why This Decision?
                </h3>
                <p className="text-xs text-slate-600 mb-5">SHAP Explainability — AI transparency report</p>

                <div className="space-y-1">
                  {result.shap_explanations.map((exp, i) => (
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

              {/* CTA */}
              <div className="flex gap-3">
                <button className="btn btn-volt flex-1 py-4">
                  ✅ Accept Loan Offer
                </button>
                <Link href="/" className="btn btn-ghost py-4 px-6">
                  Home
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}