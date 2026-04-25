"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

/* ── tiny hook: count up when element enters viewport ── */
function useCountUp(target: number, duration = 1800) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        let start = 0;
        const step = target / (duration / 16);
        const t = setInterval(() => {
          start += step;
          if (start >= target) { setVal(target); clearInterval(t); }
          else setVal(Math.floor(start));
        }, 16);
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration]);
  return { val, ref };
}

/* ── 3-D tilt card ── */
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
    el.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) translateZ(12px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "perspective(800px) rotateX(0) rotateY(0) translateZ(0)";
  };
  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={className}
      style={{ transition: "transform 0.15s ease", transformStyle: "preserve-3d", willChange: "transform" }}
    >
      {children}
    </div>
  );
}

/* ── floating particle ── */
function Particle({ x, y, size, color, duration, delay }: {
  x: number; y: number; size: number; color: string; duration: number; delay: number;
}) {
  return (
    <div style={{
      position: "absolute", left: `${x}%`, top: `${y}%`,
      width: size, height: size, borderRadius: "50%",
      background: color, opacity: 0.2,
      animation: `floatP ${duration}s ease-in-out ${delay}s infinite`,
      pointerEvents: "none", filter: "blur(1px)",
    }} />
  );
}

const PARTICLES = [
  { x: 8, y: 15, size: 6, color: "#16a34a", duration: 7, delay: 0 },
  { x: 22, y: 72, size: 4, color: "#0284c7", duration: 9, delay: 1.5 },
  { x: 55, y: 10, size: 8, color: "#d97706", duration: 6, delay: 0.8 },
  { x: 78, y: 35, size: 5, color: "#16a34a", duration: 11, delay: 2 },
  { x: 88, y: 80, size: 7, color: "#7c3aed", duration: 8, delay: 0.4 },
  { x: 42, y: 90, size: 4, color: "#0284c7", duration: 10, delay: 3 },
  { x: 65, y: 60, size: 5, color: "#d97706", duration: 7, delay: 1 },
  { x: 15, y: 50, size: 3, color: "#16a34a", duration: 12, delay: 2.5 },
];

export default function HomePage() {
  const seconds = useCountUp(90);
  const stores = useCountUp(2847, 2200);
  const [heroVisible, setHeroVisible] = useState(false);
  const [activeFeature, setActiveFeature] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  const features = [
    {
      icon: "🎥", title: "AI Video Onboarding",
      desc: "KiranaMitra AI greets you in Hindi or English and guides you through the entire process — zero paperwork, zero branch visits.",
      glowColor: "rgba(124,58,237,0.15)", tag: "NLP Agent",
      tagBg: "rgba(124,58,237,0.1)", tagColor: "#7c3aed", tagBorder: "rgba(124,58,237,0.2)",
      iconBg: "rgba(124,58,237,0.1)", iconBorder: "rgba(124,58,237,0.2)",
      accentColor: "#7c3aed",
    },
    {
      icon: "👁️", title: "OpenCV + YOLOv8 Vision",
      desc: "Upload 2–3 shop photos. Our AI detects rice, dal, oil, snacks, and 100+ SKUs to evaluate your real inventory depth.",
      glowColor: "rgba(217,119,6,0.15)", tag: "Computer Vision",
      tagBg: "rgba(217,119,6,0.1)", tagColor: "#d97706", tagBorder: "rgba(217,119,6,0.2)",
      iconBg: "rgba(217,119,6,0.1)", iconBorder: "rgba(217,119,6,0.2)",
      accentColor: "#d97706",
    },
    {
      icon: "📍", title: "Geo Intelligence",
      desc: "Google Maps-powered analysis: footfall score, competition density, and area income level — all in real time.",
      glowColor: "rgba(22,163,74,0.15)", tag: "Maps API",
      tagBg: "rgba(22,163,74,0.1)", tagColor: "#16a34a", tagBorder: "rgba(22,163,74,0.2)",
      iconBg: "rgba(22,163,74,0.1)", iconBorder: "rgba(22,163,74,0.2)",
      accentColor: "#16a34a",
    },
    {
      icon: "⚡", title: "Instant Credit Decision",
      desc: "LightGBM model generates your credit score (0–100) with full SHAP explanations in under 90 seconds — no human in the loop.",
      glowColor: "rgba(2,132,199,0.15)", tag: "LightGBM",
      tagBg: "rgba(2,132,199,0.1)", tagColor: "#0284c7", tagBorder: "rgba(2,132,199,0.2)",
      iconBg: "rgba(2,132,199,0.1)", iconBorder: "rgba(2,132,199,0.2)",
      accentColor: "#0284c7",
    },
  ];

  const steps = [
    { num: "01", icon: "🎤", title: "Start AI Call", desc: "Click 'Talk to KiranaMitra' and chat with our AI in Hindi or English." },
    { num: "02", icon: "📸", title: "Upload Shop Photos", desc: "Share 2–3 photos of your store — shelves, counter, stocked items." },
    { num: "03", icon: "🔍", title: "AI Analysis", desc: "Inventory scanned, location analysed, credit score computed." },
    { num: "04", icon: "💰", title: "Get Loan Offer", desc: "Instant loan offer with EMI breakdown — apply in one click." },
  ];

  const demoSteps = [
    { emoji: "🙏", text: '"Namaste!\nPhoto dikhao"' },
    { emoji: "📸", text: "Shop photos\ncaptured" },
    { emoji: "🔍", text: "AI scans\n47 rice bags" },
    { emoji: "📍", text: "Mumbai geo:\n73 / 100" },
    { emoji: "💰", text: '"₹7.5L approved!\n47 seconds"' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap');

        /* ── LIGHT THEME VARIABLES ── */
        :root {
          --bg:       #f5f2ec;
          --bg2:      #eee9df;
          --bg3:      #e6dfd2;
          --ink:      #1a1208;
          --ink2:     #3d2e14;
          --ink3:     #6b5a3a;
          --green:    #16a34a;
          --greenl:   #dcfce7;
          --amber:    #d97706;
          --amberl:   #fef3c7;
          --blue:     #0284c7;
          --bluel:    #e0f2fe;
          --purple:   #7c3aed;
          --purplel:  #ede9fe;
        }

        @keyframes floatP {
          0%,100% { transform: translateY(0) scale(1); }
          50%      { transform: translateY(-14px) scale(1.08); }
        }
        @keyframes heroReveal {
          from { opacity:0; transform: translateY(40px) scale(0.97); }
          to   { opacity:1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmerLine {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        @keyframes orbit3d {
          0%   { transform: rotate(0deg) translateX(70px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(70px) rotate(-360deg); }
        }
        @keyframes pulseGreen {
          0%,100% { box-shadow: 0 0 0 0 rgba(22,163,74,0.45); }
          50%      { box-shadow: 0 0 0 14px rgba(22,163,74,0); }
        }
        @keyframes borderRun {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes scanLine {
          0%   { top: 0%; opacity:1; }
          90%  { top:100%; opacity:1; }
          100% { top:100%; opacity:0; }
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        .hero-reveal { animation: heroReveal 0.9s cubic-bezier(0.23,1,0.32,1) forwards; opacity:0; }
        .delay-1 { animation-delay: 0.15s; }
        .delay-2 { animation-delay: 0.3s;  }
        .delay-3 { animation-delay: 0.45s; }
        .delay-4 { animation-delay: 0.6s;  }
        .delay-5 { animation-delay: 0.75s; }

        /* ── LIGHT GLASS CARD ── */
        .card-3d {
          background: rgba(255,255,255,0.75);
          backdrop-filter: blur(28px) saturate(180%);
          border: 1px solid rgba(255,255,255,0.95);
          border-radius: 22px;
          box-shadow:
            0 2px 0 rgba(255,255,255,1) inset,
            0 -1px 0 rgba(26,18,8,0.06) inset,
            0 24px 64px rgba(26,18,8,0.10);
          position: relative;
          overflow: hidden;
          transition: all 0.35s cubic-bezier(0.23,1,0.32,1);
        }
        .card-3d::before {
          content:'';
          position:absolute; inset:0;
          background: linear-gradient(135deg, rgba(255,255,255,0.6) 0%, transparent 55%);
          pointer-events:none;
        }
        .card-3d:hover {
          border-color: rgba(22,163,74,0.25);
          box-shadow:
            0 2px 0 rgba(255,255,255,1) inset,
            0 -1px 0 rgba(26,18,8,0.06) inset,
            0 32px 80px rgba(26,18,8,0.14),
            0 0 40px rgba(22,163,74,0.08);
        }

        /* ── LIGHT STAT CARD ── */
        .stat-3d {
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,0.9);
          background: rgba(255,255,255,0.7);
          box-shadow: 0 12px 40px rgba(26,18,8,0.09), 0 1px 0 white inset;
          position: relative;
          overflow: hidden;
          transition: transform 0.4s cubic-bezier(0.23,1,0.32,1), box-shadow 0.4s;
        }
        .stat-3d:hover {
          transform: translateY(-6px) rotateX(2deg);
          box-shadow: 0 24px 60px rgba(26,18,8,0.14), 0 1px 0 white inset;
        }
        .stat-3d::after {
          content:'';
          position:absolute; top:0; left:-60%; width:40%; height:100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent);
          animation: shimmerLine 3.5s ease infinite;
        }

        .feature-card { transition: transform 0.4s cubic-bezier(0.23,1,0.32,1); }
        .feature-card:hover { transform: translateY(-8px) rotateX(2deg) rotateY(-1deg); }

        .step-card { transition: transform 0.35s cubic-bezier(0.23,1,0.32,1); }
        .step-card:hover { transform: translateY(-6px) scale(1.02); }

        /* ── GRADIENT BORDER BUTTON ── */
        .gradient-border-btn {
          border-radius: 16px; padding: 2px;
          background: linear-gradient(135deg, #16a34a, #7c3aed, #d97706);
          background-size: 200% 200%;
          animation: borderRun 4s ease infinite;
        }
        .gradient-border-btn-inner {
          background: var(--ink);
          border-radius: 14px;
          padding: 14px 32px;
          font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px;
          color: white; cursor: pointer;
          display: inline-flex; align-items: center; gap: 8px;
          transition: background 0.3s; text-decoration: none; white-space: nowrap;
        }
        .gradient-border-btn-inner:hover { background: #2d1e06; }

        .scan-overlay {
          position:absolute; left:0; right:0; height:3px;
          background: linear-gradient(90deg, transparent, rgba(22,163,74,0.6), transparent);
          animation: scanLine 2.5s linear infinite;
          pointer-events:none; z-index:10;
        }

        .cursor-blink { animation: blink 1s step-end infinite; }

        .demo-flow-step {
          flex:1;
          background: rgba(255,255,255,0.7);
          border: 1px solid rgba(22,163,74,0.12);
          border-radius: 16px; padding: 18px 12px; text-align: center;
          position: relative;
          transition: transform 0.3s, border-color 0.3s, box-shadow 0.3s;
        }
        .demo-flow-step:hover {
          transform: translateY(-4px) scale(1.04);
          border-color: rgba(22,163,74,0.3);
          box-shadow: 0 16px 40px rgba(26,18,8,0.1), 0 0 20px rgba(22,163,74,0.08);
        }

        /* ── LIGHT AMBIENT ORBS ── */
        .orb-1 {
          position:absolute; width:600px; height:600px; border-radius:50%;
          background: radial-gradient(circle, rgba(22,163,74,0.1) 0%, transparent 65%);
          top:-200px; left:-150px; pointer-events:none; filter:blur(60px);
          animation: floatP 14s ease-in-out infinite;
        }
        .orb-2 {
          position:absolute; width:500px; height:500px; border-radius:50%;
          background: radial-gradient(circle, rgba(217,119,6,0.08) 0%, transparent 65%);
          bottom:-100px; right:-100px; pointer-events:none; filter:blur(60px);
          animation: floatP 18s ease-in-out 3s infinite;
        }
        .orb-3 {
          position:absolute; width:400px; height:400px; border-radius:50%;
          background: radial-gradient(circle, rgba(2,132,199,0.07) 0%, transparent 65%);
          top:40%; left:50%; transform:translateX(-50%); pointer-events:none; filter:blur(70px);
          animation: floatP 12s ease-in-out 1.5s infinite;
        }

        /* ── ORBIT RING ── */
        .ring-orbit { position:relative; width:140px; height:140px; flex-shrink:0; }
        .ring-orbit .ring {
          position:absolute; inset:0; border-radius:50%;
          border: 1.5px solid rgba(22,163,74,0.25);
        }
        .ring-orbit .ring-2 {
          inset: 16px;
          border-color: rgba(2,132,199,0.2);
        }
        .ring-orbit .dot {
          position:absolute; width:10px; height:10px; border-radius:50%;
          background:#16a34a; top:-5px; left:50%; transform:translateX(-50%);
          box-shadow: 0 0 12px rgba(22,163,74,0.7);
          animation: orbit3d 4s linear infinite;
        }
        .ring-orbit .center-icon {
          position:absolute; inset:0;
          display:flex; align-items:center; justify-content:center;
          font-size:42px;
        }

        /* ── HERO BADGE ── */
        .hero-badge {
          display:inline-flex; align-items:center; gap:8px;
          padding:8px 18px; border-radius:100px;
          background: rgba(22,163,74,0.08);
          border: 1px solid rgba(22,163,74,0.22);
          font-size:13px; color: var(--ink2);
          margin-bottom:28px;
        }
        .live-dot {
          width:8px; height:8px; border-radius:50%; background:#16a34a;
          animation: pulseGreen 2s ease-in-out infinite; flex-shrink:0;
        }

        /* ── NAVBAR ── */
        .navbar-glass {
          position:fixed; top:0; width:100%; z-index:100;
          background: rgba(245,242,236,0.85);
          backdrop-filter: blur(40px) saturate(200%);
          border-bottom: 1px solid rgba(26,18,8,0.08);
          box-shadow: 0 1px 32px rgba(26,18,8,0.07);
        }

        /* ── GRID PATTERN ── */
        .grid-pattern {
          background-image:
            linear-gradient(rgba(22,163,74,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(22,163,74,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
        }

        /* ── BOTTOM NAV ── */
        .bottom-nav {
          position:fixed; bottom:0; left:0; right:0; z-index:100;
          background: rgba(245,242,236,0.92);
          backdrop-filter: blur(32px);
          border-top: 1px solid rgba(26,18,8,0.07);
          padding: 10px 24px 20px;
          display:flex; justify-content:space-around; align-items:center;
        }
        .nav-item {
          display:flex; flex-direction:column; align-items:center; gap:3px;
          padding:8px 20px; border-radius:14px;
          font-size:10px; font-weight:700; letter-spacing:.5px; text-transform:uppercase;
          text-decoration:none; color:var(--ink3); transition:all .2s;
          font-family:'DM Sans',sans-serif;
        }
        .nav-item.active { background:var(--greenl); color:var(--green); }
        .nav-item:hover:not(.active) { background:rgba(26,18,8,.05); }

        /* ── VIDEO HERO ── */
        .video-bg-wrap {
          position: absolute;
          inset: 0;
          overflow: hidden;
          z-index: 0;
        }
        .video-bg-wrap video {
          position: absolute;
          top: 50%; left: 50%;
          min-width: 100%; min-height: 100%;
          width: auto; height: auto;
          transform: translate(-50%, -50%);
          object-fit: cover;
        }
        .video-overlay {
          position: absolute;
          inset: 0;
          /* warm cream overlay so hero text stays readable */
          background: linear-gradient(
            160deg,
            rgba(245,242,236,0.88) 0%,
            rgba(245,242,236,0.72) 45%,
            rgba(245,242,236,0.88) 100%
          );
          z-index: 1;
        }
        .video-bottom-fade {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 220px;
          background: linear-gradient(to bottom, transparent, var(--bg));
          z-index: 2;
        }

        /* ── TECH PILLS ── */
        .tech-pill {
          padding: 8px 18px; border-radius: 100px;
          background: rgba(255,255,255,0.7);
          border: 1px solid rgba(26,18,8,0.1);
          font-size: 13px; font-family:'JetBrains Mono',monospace;
          color: var(--ink2); transition: all .25s; cursor: default;
        }
        .tech-pill:hover {
          background: var(--greenl);
          border-color: rgba(22,163,74,.35);
          color: var(--green);
        }
      `}</style>

      {/* ─────────────────────────────────────────── */}
      <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--ink)", overflowX: "hidden", position: "relative" }}>

        {/* Ambient light orbs */}
        <div className="orb-1" />
        <div className="orb-2" />
        <div className="orb-3" />

        {/* Floating light particles */}
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
          {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}
        </div>

        {/* Grid pattern overlay */}
        <div className="grid-pattern" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />

        {/* ════════ NAVBAR ════════ */}
        <nav className="navbar-glass">
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 28px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#16a34a,#d97706)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: "0 4px 16px rgba(22,163,74,0.35)" }}>🏪</div>
              <div>
                <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: "var(--ink)" }}>KiranaMitra</span>
                <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, background: "linear-gradient(135deg,#16a34a,#0284c7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}> AI</span>
              </div>
              <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 100, background: "var(--greenl)", color: "var(--green)", border: "1px solid rgba(22,163,74,0.25)", fontFamily: "'Syne',sans-serif", fontWeight: 700 }}>Poonawalla Fincorp</span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Link href="/admin" style={{ padding: "9px 20px", borderRadius: 12, background: "rgba(26,18,8,0.05)", border: "1px solid rgba(26,18,8,0.1)", color: "var(--ink2)", fontSize: 13, fontFamily: "'Syne',sans-serif", fontWeight: 600, textDecoration: "none" }}>Admin Dashboard</Link>
              <Link href="/onboarding" style={{ padding: "9px 22px", borderRadius: 12, background: "linear-gradient(135deg,#059669,#16a34a)", color: "white", fontSize: 13, fontFamily: "'Syne',sans-serif", fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 20px rgba(22,163,74,0.35)" }}>🚀 Apply Now</Link>
            </div>
          </div>
        </nav>

        {/* ════════ HERO ════════ */}
        <section style={{ paddingTop: 140, paddingBottom: 100, paddingLeft: 24, paddingRight: 24, position: "relative", minHeight: "100vh" }}>

          {/* ── VIDEO BACKGROUND ── */}
          {/* Using Pexels CDN direct MP4 — grocery/kirana store, no iframe needed */}
          <div className="video-bg-wrap">
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            >
              {/* Primary: Pexels grocery store video (direct CDN mp4, no auth needed) */}
              <source src="https://videos.pexels.com/video-files/3195394/3195394-uhd_2560_1440_25fps.mp4" type="video/mp4" />
              {/* Fallback 1 */}
              <source src="https://videos.pexels.com/video-files/4098946/4098946-hd_1920_1080_24fps.mp4" type="video/mp4" />
              {/* Fallback 2 */}
              <source src="https://videos.pexels.com/video-files/5706370/5706370-hd_1920_1080_30fps.mp4" type="video/mp4" />
            </video>
            <div className="video-overlay" />
            <div className="video-bottom-fade" />
          </div>

          {/* Hero content sits above video — z-index:1 */}
          <div style={{ position: "relative", zIndex: 3, maxWidth: 900, margin: "0 auto", textAlign: "center" }}>

            {heroVisible && (
              <div className="hero-badge hero-reveal">
                <div className="live-dot" />
                <span>TenzorX 2026 Hackathon Project — Live Demo Available</span>
              </div>
            )}

            {heroVisible && (
              <h1 className="hero-reveal delay-1" style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "clamp(44px,8vw,88px)", lineHeight: 1.05, marginBottom: 28, letterSpacing: "-1.5px", color: "var(--ink)" }}>
                AI Loans for<br />
                <span style={{ background: "linear-gradient(135deg,#16a34a 0%,#0284c7 50%,#d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundSize: "200% 200%" }}>Kirana Stores</span>
                <br />
                <span style={{ color: "var(--ink3)", fontStyle: "italic" }}>in 90 Seconds</span>
              </h1>
            )}

            {heroVisible && (
              <p className="hero-reveal delay-2" style={{ fontSize: 19, color: "var(--ink2)", maxWidth: 620, margin: "0 auto 40px", lineHeight: 1.7, fontFamily: "'DM Sans',sans-serif" }}>
                Video call → shop photo scan → instant{" "}
                <span style={{ color: "var(--green)", fontWeight: 600 }}>₹10 Lakh loan offer</span>.
                No paperwork. No branch visit. Powered by{" "}
                <span style={{ color: "var(--purple)", fontWeight: 600 }}>OpenCV + YOLOv8 + AI Agent.</span>
              </p>
            )}

            {heroVisible && (
              <div className="hero-reveal delay-3" style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginBottom: 56 }}>
                <div className="gradient-border-btn">
                  <Link href="/onboarding" className="gradient-border-btn-inner">🎤 Talk to KiranaMitra AI</Link>
                </div>
                <Link href="/demo" style={{ padding: "14px 32px", borderRadius: 14, background: "rgba(255,255,255,0.82)", border: "1px solid rgba(26,18,8,0.12)", color: "var(--ink)", fontSize: 15, fontFamily: "'Syne',sans-serif", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8, boxShadow: "0 4px 20px rgba(26,18,8,0.08)" }}>👁️ See Live Demo</Link>
              </div>
            )}

            {heroVisible && (
              <div className="hero-reveal delay-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, maxWidth: 820, margin: "0 auto" }}>
                {[
                  { ref: seconds.ref, val: `${seconds.val}s`, label: "Decision Time", color: "var(--purple)", bg: "rgba(124,58,237,0.08)", border: "rgba(124,58,237,0.2)" },
                  { ref: null, val: "₹10L", label: "Max Loan Amount", color: "var(--amber)", bg: "rgba(217,119,6,0.08)", border: "rgba(217,119,6,0.2)" },
                  { ref: null, val: "18%", label: "Interest p.a.", color: "var(--green)", bg: "rgba(22,163,74,0.08)", border: "rgba(22,163,74,0.2)" },
                  { ref: stores.ref, val: `${stores.val.toLocaleString()}+`, label: "Stores Analysed", color: "var(--blue)", bg: "rgba(2,132,199,0.08)", border: "rgba(2,132,199,0.2)" },
                ].map((s, i) => (
                  <TiltCard key={i}>
                    <div ref={s.ref ?? undefined} className="stat-3d" style={{ padding: "22px 16px", textAlign: "center", background: s.bg, borderColor: s.border }}>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 34, color: s.color, marginBottom: 4, lineHeight: 1 }}>{s.val}</div>
                      <div style={{ fontSize: 12, color: "var(--ink3)", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{s.label}</div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>

          {/* Voice CTA card */}
          {heroVisible && (
            <div className="hero-reveal delay-5" style={{ position: "relative", zIndex: 3, maxWidth: 520, margin: "40px auto 0", padding: "0 24px" }}>
              <TiltCard>
                <div className="card-3d" style={{ padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0, boxShadow: "0 4px 20px rgba(22,163,74,0.4)", animation: "pulseGreen 2.2s ease-in-out infinite" }}>🎤</div>
                    <div>
                      <p style={{ fontWeight: 800, fontSize: 17, color: "var(--ink)", fontFamily: "'Syne',sans-serif" }}>Talk to AI</p>
                      <p style={{ fontSize: 11, color: "var(--green)", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>Tap to start Voice KYC</p>
                    </div>
                  </div>
                  <div style={{ fontSize: 22, color: "var(--green)", fontWeight: 900 }}>›</div>
                </div>
              </TiltCard>
            </div>
          )}
        </section>

        {/* ════════ FEATURES ════════ */}
        <section style={{ padding: "80px 24px", position: "relative", zIndex: 1, background: "var(--bg2)" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <div style={{ display: "inline-block", padding: "4px 14px", borderRadius: 100, background: "var(--greenl)", border: "1px solid rgba(22,163,74,0.2)", fontSize: 12, color: "var(--green)", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>Technology Stack</div>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "clamp(28px,4vw,48px)", marginBottom: 14, letterSpacing: "-0.5px", color: "var(--ink)" }}>
                Why{" "}
                <span style={{ background: "linear-gradient(135deg,#16a34a,#0284c7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>KiranaMitra AI</span>{" "}
                Wins
              </h2>
              <p style={{ color: "var(--ink3)", fontSize: 17, fontFamily: "'DM Sans',sans-serif" }}>First platform to turn physical kirana signals into financial trust</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20 }}>
              {features.map((f, i) => (
                <TiltCard key={i} className="feature-card">
                  <div
                    className="card-3d"
                    onMouseEnter={() => setActiveFeature(i)}
                    onMouseLeave={() => setActiveFeature(null)}
                    style={{
                      padding: 28, height: "100%", cursor: "default",
                      ...(activeFeature === i ? { boxShadow: `0 0 0 1px rgba(255,255,255,0.9), 0 32px 80px rgba(26,18,8,0.14), 0 0 60px ${f.glowColor}` } : {})
                    }}
                  >
                    {activeFeature === i && <div className="scan-overlay" />}
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 18 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 14, background: f.iconBg, border: `1px solid ${f.iconBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{f.icon}</div>
                      <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 100, background: f.tagBg, color: f.tagColor, border: `1px solid ${f.tagBorder}`, fontWeight: 700, letterSpacing: "0.3px", marginTop: 4, fontFamily: "'Syne',sans-serif" }}>{f.tag}</span>
                    </div>
                    <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: "var(--ink)", marginBottom: 10 }}>{f.title}</h3>
                    <p style={{ color: "var(--ink3)", fontSize: 14, lineHeight: 1.7, fontFamily: "'DM Sans',sans-serif" }}>{f.desc}</p>
                    <div style={{ marginTop: 20, height: 2, borderRadius: 2, background: f.glowColor, boxShadow: `0 0 8px ${f.glowColor}` }} />
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ════════ HOW IT WORKS ════════ */}
        <section style={{ padding: "80px 24px", position: "relative", zIndex: 1, background: "var(--bg)" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <div style={{ display: "inline-block", padding: "4px 14px", borderRadius: 100, background: "var(--purplel)", border: "1px solid rgba(124,58,237,0.2)", fontSize: 12, color: "var(--purple)", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 16 }}>Process</div>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-0.5px", color: "var(--ink)" }}>
                How It Works in{" "}
                <span style={{ background: "linear-gradient(135deg,#7c3aed,#d97706)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>4 Steps</span>
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20 }}>
              {steps.map((step, i) => (
                <TiltCard key={i} className="step-card">
                  <div className="card-3d" style={{ padding: "28px 22px", height: "100%", cursor: "default" }}>
                    <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 56, color: "rgba(22,163,74,0.1)", lineHeight: 1, marginBottom: 10 }}>{step.num}</div>
                    <div style={{ fontSize: 32, marginBottom: 14 }}>{step.icon}</div>
                    <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, color: "var(--ink)", marginBottom: 8 }}>{step.title}</h3>
                    <p style={{ color: "var(--ink3)", fontSize: 13.5, lineHeight: 1.65, fontFamily: "'DM Sans',sans-serif" }}>{step.desc}</p>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ════════ DEMO STORY ════════ */}
        <section style={{ padding: "60px 24px", position: "relative", zIndex: 1, background: "var(--bg2)" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            <TiltCard>
              <div className="card-3d" style={{ padding: "48px 36px", textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
                  <div className="ring-orbit">
                    <div className="ring" />
                    <div className="ring ring-2" />
                    <div className="dot" />
                    <div className="center-icon">🎬</div>
                  </div>
                </div>
                <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 26, color: "var(--ink)", marginBottom: 8 }}>Live Demo Story</h3>
                <p style={{ color: "var(--ink3)", fontSize: 14, marginBottom: 32, fontFamily: "'DM Sans',sans-serif" }}>Real 47-second loan approval — watch the flow</p>
                <div style={{ display: "flex", gap: 8, alignItems: "stretch", flexWrap: "wrap", justifyContent: "center" }}>
                  {demoSteps.map((ds, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="demo-flow-step" style={{ minWidth: 120 }}>
                        <div style={{ fontSize: 28, marginBottom: 8 }}>{ds.emoji}</div>
                        <div style={{ fontSize: 12, color: "var(--ink3)", fontFamily: "'DM Sans',sans-serif", lineHeight: 1.5, whiteSpace: "pre-line" }}>{ds.text}</div>
                      </div>
                      {i < demoSteps.length - 1 && (
                        <div style={{ color: "var(--green)", fontSize: 18, fontWeight: 900, flexShrink: 0 }}>→</div>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 32, padding: "14px 20px", borderRadius: 12, background: "rgba(22,163,74,0.06)", border: "1px solid rgba(22,163,74,0.15)", display: "inline-flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", boxShadow: "0 0 8px rgba(22,163,74,0.7)", display: "inline-block" }} />
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: "var(--green)" }}>
                    credit_score=82 | loan=₹7,50,000 | emi=₹16,240/mo | decision=APPROVED
                  </span>
                  <span className="cursor-blink" style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: "var(--green)" }}>▋</span>
                </div>
              </div>
            </TiltCard>
          </div>
        </section>

        {/* ════════ TECH PILLS ════════ */}
        <section style={{ padding: "40px 24px 80px", position: "relative", zIndex: 1, background: "var(--bg)", textAlign: "center" }}>
          <p style={{ color: "var(--ink3)", fontSize: 12, fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 20 }}>Powered By</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            {["OpenCV", "YOLOv8", "LangGraph", "LightGBM", "SHAP", "Google Maps", "FastAPI", "Next.js"].map(tech => (
              <span key={tech} className="tech-pill">{tech}</span>
            ))}
          </div>
        </section>

        {/* ════════ CTA ════════ */}
        <section style={{ padding: "80px 24px 140px", position: "relative", zIndex: 1, background: "var(--bg2)" }}>
          <div style={{ maxWidth: 740, margin: "0 auto" }}>
            <TiltCard>
              <div style={{ borderRadius: 28, padding: "64px 48px", textAlign: "center", background: "linear-gradient(135deg,#16a34a 0%,#059669 50%,#0284c7 100%)", boxShadow: "0 24px 72px rgba(22,163,74,0.35)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.12)", pointerEvents: "none" }} />
                <div style={{ position: "absolute", bottom: -40, left: -40, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />
                <div style={{ fontSize: 56, marginBottom: 20, animation: "floatP 5s ease-in-out infinite" }}>🏪</div>
                <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "clamp(28px,4vw,44px)", marginBottom: 14, color: "white", letterSpacing: "-0.5px", position: "relative" }}>
                  Ready to Get Your Loan?
                </h2>
                <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 17, fontFamily: "'DM Sans',sans-serif", marginBottom: 36, lineHeight: 1.6, position: "relative" }}>
                  Join thousands of kirana store owners who got instant credit decisions — no paperwork, no waiting.
                </p>
                <Link href="/onboarding" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", borderRadius: 16, background: "white", color: "var(--green)", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, textDecoration: "none", boxShadow: "0 8px 32px rgba(0,0,0,0.2)", position: "relative" }}>
                  🚀 Start AI Onboarding — Free
                </Link>
                <p style={{ marginTop: 18, fontSize: 13, color: "rgba(255,255,255,0.65)", fontFamily: "'DM Sans',sans-serif" }}>
                  No documents required • Available in Hindi &amp; English • 90-second decision
                </p>
                <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 32, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.2)" }}>
                  {[["₹0", "Setup Fee"], ["90s", "Decision Time"], ["₹10L", "Max Loan"]].map(([v, l]) => (
                    <div key={l} style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: 22, color: "white" }}>{v}</div>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", fontFamily: "'DM Sans',sans-serif", marginTop: 2 }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </TiltCard>
          </div>
        </section>

        {/* ════════ FOOTER ════════ */}
        <footer style={{ borderTop: "1px solid rgba(26,18,8,0.08)", padding: "32px 24px", textAlign: "center", position: "relative", zIndex: 1, background: "var(--bg)" }}>
          <p style={{ fontSize: 13, color: "var(--ink3)", fontFamily: "'DM Sans',sans-serif", marginBottom: 6 }}>
            KiranaMitra AI — Powered by Poonawalla Fincorp | Shopkeeper Loan at 18% p.a. | TenzorX 2026
          </p>
          <p style={{ fontSize: 12, color: "rgba(26,18,8,0.3)", fontFamily: "'JetBrains Mono',monospace" }}>
            OpenCV • YOLOv8 • LangGraph • LightGBM • Google Maps Intelligence
          </p>
        </footer>

        {/* ════════ BOTTOM NAV ════════ */}
        <nav className="bottom-nav">
          {[
            { icon: "🏠", label: "Home", active: true },
            { icon: "🧮", label: "Calculator", active: false },
            { icon: "💬", label: "Support", active: false },
            { icon: "👤", label: "Profile", active: false },
          ].map(n => (
            <a key={n.label} href="#" className={`nav-item${n.active ? " active" : ""}`}>
              <span style={{ fontSize: 22 }}>{n.icon}</span>
              <span>{n.label}</span>
            </a>
          ))}
        </nav>

      </div>
    </>
  );
}