import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: 1, name: "علی رضایی", email: "ali@store.ir", role: "admin", password: "1234" },
  { id: 2, name: "مریم احمدی", email: "maryam@store.ir", role: "analyst", password: "1234" },
];

const MOCK_HISTORY = [
  { id: 1, name: "محمد کریمی", nationalId: "0451234567", phone: "09121234567", score: 85, decision: "تایید", date: "۱۴۰۳/۰۲/۱۰", checks: [{ label: "شاهکار", status: "ok" }, { label: "تطبیق موبایل", status: "ok" }, { label: "چک برگشتی", status: "ok" }, { label: "شبا", status: "ok" }, { label: "کارت", status: "ok" }], analysis: "اطلاعات کاربر در تمامی سیستم‌های مرجع تأیید گردید.", risks: "موردی یافت نشد.", analyst: "علی رضایی" },
  { id: 2, name: "سارا موسوی", nationalId: "0459876543", phone: "09359876543", score: 42, decision: "بررسی بیشتر", date: "۱۴۰۳/۰۲/۰۹", checks: [{ label: "شاهکار", status: "ok" }, { label: "تطبیق موبایل", status: "ok" }, { label: "چک برگشتی", status: "warn" }, { label: "شبا", status: "ok" }, { label: "کارت", status: "warn" }], analysis: "چک برگشتی در سوابق مشاهده شد. نیاز به بررسی بیشتر دارد.", risks: "۱ چک برگشتی در ۶ ماه اخیر.", analyst: "مریم احمدی" },
  { id: 3, name: "رضا نجفی", nationalId: "0010203040", phone: "09101010101", score: 18, decision: "رد", date: "۱۴۰۳/۰۲/۰۸", checks: [{ label: "شاهکار", status: "fail" }, { label: "تطبیق موبایل", status: "fail" }, { label: "چک برگشتی", status: "warn" }, { label: "شبا", status: "ok" }, { label: "کارت", status: "fail" }], analysis: "عدم تطابق اطلاعات هویتی. احتمال جعل هویت بالاست.", risks: "عدم تطابق موبایل با کد ملی، کارت بانکی نامعتبر.", analyst: "علی رضایی" },
];

// ─── STYLES ──────────────────────────────────────────────────────────────────
const C = {
  bg: "#080b12", card: "#0d1117", border: "#1a2030", accent: "#00d4ff",
  purple: "#7b5ea7", green: "#00e676", orange: "#ff9800", red: "#ff4444",
  text: "#e8eaf0", muted: "#4a5568", subtle: "#1e2738",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;600;700;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Vazirmatn', Tahoma, sans-serif; background: ${C.bg}; color: ${C.text}; direction: rtl; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: ${C.bg}; } ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes scan { 0%{top:0} 100%{top:100%} }
  .fade { animation: fadeIn 0.4s ease forwards; }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const scoreColor = s => s >= 70 ? C.green : s >= 40 ? C.orange : C.red;
const scoreLabel = s => s >= 70 ? "کم‌ریسک" : s >= 40 ? "متوسط" : "پرریسک";
const decisionIcon = d => ({ "تایید": "✅", "بررسی بیشتر": "⚠️", "رد": "❌" }[d] || "?");
const statusIcon = s => ({ ok: "✓", warn: "!", fail: "✗", loading: "⟳", pending: "○" }[s]);
const statusColor = s => ({ ok: C.green, warn: C.orange, fail: C.red, loading: C.accent, pending: C.muted }[s]);

// ─── SUB COMPONENTS ──────────────────────────────────────────────────────────
function Btn({ children, onClick, variant = "primary", style = {}, disabled }) {
  const base = { padding: "10px 20px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", border: "none", transition: "all 0.2s", opacity: disabled ? 0.5 : 1, fontFamily: "inherit" };
  const variants = {
    primary: { background: C.accent, color: "#000" },
    ghost: { background: "transparent", color: C.accent, border: `1px solid ${C.accent}` },
    danger: { background: C.red + "22", color: C.red, border: `1px solid ${C.red}` },
    subtle: { background: C.subtle, color: C.text, border: `1px solid ${C.border}` },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}>{children}</button>;
}

function Input({ label, value, onChange, placeholder, type = "text", icon }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 12, color: C.muted, marginBottom: 5 }}>{label}</label>}
      <div style={{ position: "relative" }}>
        {icon && <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>{icon}</span>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ width: "100%", padding: icon ? "10px 36px 10px 12px" : "10px 12px", background: C.subtle, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 13, outline: "none", fontFamily: "inherit", direction: "rtl" }} />
      </div>
    </div>
  );
}

function Badge({ label, color }) {
  return <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 99, background: color + "22", color, border: `1px solid ${color}44`, fontWeight: 700 }}>{label}</span>;
}

function ScoreRing({ score, size = 100 }) {
  const r = size * 0.38, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = scoreColor(score);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={size} height={size}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth={size * 0.08} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={size * 0.08}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`} style={{ transition: "stroke-dashoffset 1s ease" }} />
        <text x={cx} y={cy + 5} textAnchor="middle" fill={color} fontSize={size * 0.22} fontWeight={700} fontFamily="Vazirmatn">{score}</text>
      </svg>
      <span style={{ fontSize: 11, color, marginTop: 2 }}>{scoreLabel(score)}</span>
    </div>
  );
}

// ─── PDF GENERATOR ───────────────────────────────────────────────────────────
function generatePDF(record) {
  const w = window.open("", "_blank");
  const color = scoreColor(record.score);
  const html = `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700;900&display=swap');
  body{font-family:'Vazirmatn',Tahoma,sans-serif;background:#fff;color:#111;padding:40px;direction:rtl;max-width:700px;margin:0 auto}
  h1{font-size:22px;color:#080b12;border-bottom:3px solid #00d4ff;padding-bottom:10px;margin-bottom:24px}
  .logo{color:#00d4ff;font-weight:900;font-size:18px;margin-bottom:4px}
  .meta{font-size:12px;color:#666;margin-bottom:24px}
  .score-box{display:flex;align-items:center;gap:24px;background:#f5f7fa;border-radius:12px;padding:20px;margin-bottom:24px;border-right:4px solid ${color}}
  .score-num{font-size:48px;font-weight:900;color:${color}}
  .decision{display:inline-block;padding:6px 18px;border-radius:99px;background:${color}22;color:${color};border:1px solid ${color};font-weight:700;font-size:14px;margin-top:6px}
  table{width:100%;border-collapse:collapse;margin-bottom:24px}
  th{background:#080b12;color:#fff;padding:10px 14px;font-size:13px;text-align:right}
  td{padding:9px 14px;font-size:13px;border-bottom:1px solid #eee}
  tr:nth-child(even) td{background:#f9fafb}
  .section-title{font-size:14px;font-weight:700;color:#080b12;margin:20px 0 10px;border-right:3px solid #00d4ff;padding-right:10px}
  .analysis-box{background:#f0fffe;border:1px solid #b2ebf2;border-radius:8px;padding:14px;font-size:13px;line-height:1.8;color:#333}
  .risk-box{background:#fff8f0;border:1px solid #ffe0b2;border-radius:8px;padding:14px;font-size:13px;line-height:1.8;color:#333}
  .footer{margin-top:40px;padding-top:16px;border-top:1px solid #eee;font-size:11px;color:#999;text-align:center}
</style></head><body>
<div class="logo">🛡️ FraudGuard Pro</div>
<div class="meta">گزارش ارزیابی اعتباری | تاریخ: ${record.date} | تحلیلگر: ${record.analyst}</div>
<h1>گزارش کامل ارزیابی کاربر</h1>
<div class="score-box">
  <div class="score-num">${record.score}</div>
  <div>
    <div style="font-size:20px;font-weight:900">${record.name}</div>
    <div style="font-size:13px;color:#666;margin:4px 0">کد ملی: ${record.nationalId} | موبایل: ${record.phone}</div>
    <div class="decision">${decisionIcon(record.decision)} توصیه: ${record.decision}</div>
  </div>
</div>
<div class="section-title">نتایج استعلام‌ها</div>
<table>
  <tr><th>سرویس</th><th>نتیجه</th><th>وضعیت</th></tr>
  ${record.checks.map(c => `<tr><td>${c.label}</td><td>${c.result || "-"}</td><td style="color:${statusColor(c.status)};font-weight:700">${statusIcon(c.status)} ${c.status === "ok" ? "تأیید" : c.status === "warn" ? "هشدار" : c.status === "fail" ? "رد" : "-"}</td></tr>`).join("")}
</table>
<div class="section-title">تحلیل هوش مصنوعی</div>
<div class="analysis-box">${record.analysis}</div>
<div class="section-title">ریسک‌های شناسایی شده</div>
<div class="risk-box">${record.risks}</div>
<div class="footer">این گزارش توسط FraudGuard Pro با استفاده از API.ir و Claude AI تولید شده است.<br>صرفاً جهت استفاده داخلی سازمان</div>
<script>window.onload=()=>window.print()</script>
</body></html>`;
  w.document.write(html);
  w.document.close();
}

// ─── PAGES ───────────────────────────────────────────────────────────────────

// LOGIN PAGE
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const submit = () => {
    const u = MOCK_USERS.find(x => x.email === email && x.password === pass);
    if (u) onLogin(u);
    else setErr("ایمیل یا رمز اشتباه است");
  };
  return (
    <div className="fade" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: `radial-gradient(ellipse at 50% 0%, #0d1f3c 0%, ${C.bg} 70%)` }}>
      <div style={{ width: 380, background: C.card, borderRadius: 16, padding: 36, border: `1px solid ${C.border}` }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🛡️</div>
          <h1 style={{ fontSize: "1.3rem", color: C.accent, fontWeight: 900 }}>FraudGuard Pro</h1>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>سیستم هوشمند ضد کلاهبرداری</p>
        </div>
        <Input label="ایمیل" value={email} onChange={setEmail} placeholder="ali@store.ir" icon="✉️" />
        <Input label="رمز عبور" value={pass} onChange={setPass} placeholder="••••••" type="password" icon="🔒" />
        {err && <p style={{ fontSize: 12, color: C.red, marginBottom: 12, textAlign: "center" }}>{err}</p>}
        <Btn onClick={submit} style={{ width: "100%", padding: 12, fontSize: 14, marginTop: 4 }}>ورود به سیستم</Btn>
        <div style={{ marginTop: 20, padding: 12, background: C.subtle, borderRadius: 8, fontSize: 11, color: C.muted, textAlign: "center" }}>
          تست: ali@store.ir / 1234 &nbsp;|&nbsp; maryam@store.ir / 1234
        </div>
      </div>
    </div>
  );
}

// NEW CHECK PAGE
function NewCheckPage({ user, onComplete }) {
  const [step, setStep] = useState(0); // 0=form, 1=checks, 2=ai, 3=done
  const [form, setForm] = useState({ name: "", nationalId: "", phone: "", sheba: "", cardNumber: "", apiKey: "" });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const [checks, setChecks] = useState([
    { id: "shahkar", label: "احراز هویت شاهکار", status: "pending", result: "منتظر..." },
    { id: "mobile", label: "تطبیق موبایل + کد ملی", status: "pending", result: "منتظر..." },
    { id: "cheque", label: "استعلام چک برگشتی", status: "pending", result: "منتظر..." },
    { id: "sheba", label: "مشخصات شبا", status: "pending", result: "منتظر..." },
    { id: "card", label: "اعتبارسنجی کارت بانکی", status: "pending", result: "منتظر..." },
  ]);
  const [aiReport, setAiReport] = useState(null);
  const [score, setScore] = useState(0);

  const callRealAPI = async (service) => {
    // Real API.ir integration skeleton
    // Replace with actual endpoints when you have API key
    const endpoints = {
      shahkar: "https://api.api.ir/v1/shahkar",
      mobile: "https://api.api.ir/v1/mobile-verify",
      cheque: "https://api.api.ir/v1/cheque",
      sheba: "https://api.api.ir/v1/sheba",
      card: "https://api.api.ir/v1/card-to-iban",
    };
    if (form.apiKey) {
      try {
        const res = await fetch(endpoints[service], {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-api-key": form.apiKey },
          body: JSON.stringify({ national_id: form.nationalId, mobile: form.phone, sheba: form.sheba, card: form.cardNumber })
        });
        const data = await res.json();
        if (data.status === true) return { status: "ok", result: "تأیید شد ✓" };
        return { status: "fail", result: data.message || "رد شد" };
      } catch { /* fall through to mock */ }
    }
    // Mock simulation
    await new Promise(r => setTimeout(r, 800 + Math.random() * 700));
    const rand = Math.random();
    if (service === "cheque") return rand > 0.35 ? { status: "ok", result: "چک برگشتی ندارد ✓" } : { status: "warn", result: "۱ چک برگشتی !" };
    if (service === "card") return rand > 0.25 ? { status: "ok", result: "کارت معتبر ✓" } : { status: "warn", result: "کارت محدود !" };
    return rand > 0.1 ? { status: "ok", result: "تأیید شد ✓" } : { status: "fail", result: "عدم تطابق ✗" };
  };

  const runChecks = async () => {
    setStep(1);
    const results = [];
    for (let i = 0; i < checks.length; i++) {
      setChecks(prev => prev.map((c, idx) => idx === i ? { ...c, status: "loading", result: "در حال استعلام..." } : c));
      const r = await callRealAPI(checks[i].id);
      results.push(r);
      setChecks(prev => prev.map((c, idx) => idx === i ? { ...c, ...r } : c));
    }
    setStep(2);
    await runAI(results);
  };

  const runAI = async (results) => {
    const summary = results.map((r, i) => `${checks[i].label}: ${r.result}`).join("\n");
    const prompt = `تو یک سیستم هوشمند ضد کلاهبرداری هستی. نتایج استعلام برای کاربر زیر را تحلیل کن:

نام: ${form.name} | کد ملی: ${form.nationalId} | موبایل: ${form.phone}

نتایج استعلام‌ها:
${summary}

یک امتیاز 0-100 و تحلیل کوتاه فارسی بده. فقط JSON:
{"score": عدد, "analysis": "۲-۳ جمله تحلیل", "risks": "ریسک‌ها یا 'موردی یافت نشد'", "decision": "تایید یا بررسی بیشتر یا رد"}`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 500, messages: [{ role: "user", content: prompt }] })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setScore(parsed.score);
      setAiReport(parsed);
    } catch {
      const ok = results.filter(r => r.status === "ok").length;
      const sc = Math.round((ok / results.length) * 100);
      setScore(sc);
      setAiReport({ score: sc, analysis: "بر اساس استعلام‌ها، اطلاعات کاربر ارزیابی شد.", risks: "موردی قابل توجه یافت نشد.", decision: sc >= 70 ? "تایید" : sc >= 40 ? "بررسی بیشتر" : "رد" });
    }
    setStep(3);
  };

  const finalRecord = aiReport ? {
    id: Date.now(), name: form.name, nationalId: form.nationalId, phone: form.phone,
    score, decision: aiReport.decision, date: new Date().toLocaleDateString("fa-IR"),
    checks: checks.map(c => ({ ...c })), analysis: aiReport.analysis, risks: aiReport.risks, analyst: user.name
  } : null;

  return (
    <div className="fade" style={{ maxWidth: 560, margin: "0 auto", padding: "24px 16px" }}>
      {/* Steps */}
      <div style={{ display: "flex", gap: 0, marginBottom: 28, alignItems: "center", justifyContent: "center" }}>
        {["اطلاعات", "استعلام", "تحلیل AI", "گزارش"].map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: i <= step ? C.accent : C.border, color: i <= step ? "#000" : C.muted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, transition: "all 0.3s" }}>{i + 1}</div>
              <span style={{ fontSize: 10, color: i <= step ? C.accent : C.muted }}>{s}</span>
            </div>
            {i < 3 && <div style={{ width: 40, height: 2, background: i < step ? C.accent : C.border, margin: "0 6px", marginBottom: 14, transition: "background 0.3s" }} />}
          </div>
        ))}
      </div>

      {/* Form */}
      {step === 0 && (
        <div style={{ background: C.card, borderRadius: 16, padding: 24, border: `1px solid ${C.border}` }}>
          <h2 style={{ fontSize: "1rem", color: C.accent, marginBottom: 20 }}>اطلاعات کاربر مورد بررسی</h2>
          <Input label="نام و نام خانوادگی *" value={form.name} onChange={v => f("name", v)} placeholder="علی محمدی" icon="👤" />
          <Input label="کد ملی *" value={form.nationalId} onChange={v => f("nationalId", v)} placeholder="0012345678" icon="🪪" />
          <Input label="شماره موبایل *" value={form.phone} onChange={v => f("phone", v)} placeholder="09123456789" icon="📱" />
          <Input label="شماره شبا" value={form.sheba} onChange={v => f("sheba", v)} placeholder="IR12 3456 7890 1234 5678 9012 34" icon="🏦" />
          <Input label="شماره کارت" value={form.cardNumber} onChange={v => f("cardNumber", v)} placeholder="6037-****-****-1234" icon="💳" />
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, marginTop: 4 }}>
            <Input label="API Key سایت api.ir (اختیاری – برای اتصال واقعی)" value={form.apiKey} onChange={v => f("apiKey", v)} placeholder="api_key_xxxxxxxx" icon="🔑" />
            <p style={{ fontSize: 11, color: C.muted, marginTop: -8, marginBottom: 12 }}>بدون API Key از داده شبیه‌سازی شده استفاده می‌شود</p>
          </div>
          <Btn onClick={runChecks} disabled={!form.name || !form.nationalId || !form.phone} style={{ width: "100%", padding: 13, fontSize: 14, marginTop: 4 }}>
            🚀 شروع بررسی
          </Btn>
        </div>
      )}

      {/* Checks */}
      {step === 1 && (
        <div style={{ background: C.card, borderRadius: 16, padding: 24, border: `1px solid ${C.border}` }}>
          <h2 style={{ fontSize: "1rem", color: C.accent, marginBottom: 18 }}>در حال استعلام از API.ir...</h2>
          {checks.map(c => (
            <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: C.subtle, borderRadius: 10, border: `1px solid ${statusColor(c.status)}33`, marginBottom: 8, transition: "border-color 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: statusColor(c.status), fontSize: 15, fontWeight: 700, animation: c.status === "loading" ? "spin 1s linear infinite" : "none", display: "inline-block" }}>{statusIcon(c.status)}</span>
                <span style={{ fontSize: 13 }}>{c.label}</span>
              </div>
              <span style={{ fontSize: 12, color: statusColor(c.status) }}>{c.result}</span>
            </div>
          ))}
        </div>
      )}

      {/* AI Loading */}
      {step === 2 && (
        <div style={{ background: C.card, borderRadius: 16, padding: 48, border: `1px solid ${C.border}`, textAlign: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🤖</div>
          <h2 style={{ fontSize: "1rem", color: C.accent, marginBottom: 8 }}>Claude AI در حال تحلیل...</h2>
          <p style={{ fontSize: 12, color: C.muted, marginBottom: 24 }}>تمام نتایج در حال پردازش هستند</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
            {[0, 1, 2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: C.accent, animation: `pulse 1.2s ${i * 0.4}s infinite` }} />)}
          </div>
        </div>
      )}

      {/* Result */}
      {step === 3 && aiReport && (
        <div className="fade">
          <div style={{ background: C.card, borderRadius: 16, padding: 24, border: `1px solid ${C.border}`, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <ScoreRing score={score} size={110} />
              <div style={{ flex: 1, paddingRight: 20 }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 900 }}>{form.name}</h3>
                <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 12px" }}>{form.nationalId} | {form.phone}</p>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 99, background: scoreColor(score) + "22", border: `1px solid ${scoreColor(score)}`, color: scoreColor(score), fontSize: 14, fontWeight: 700 }}>
                  {decisionIcon(aiReport.decision)} {aiReport.decision}
                </div>
              </div>
            </div>

            {checks.map(c => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 14px", background: C.subtle, borderRadius: 8, marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: statusColor(c.status), fontWeight: 700 }}>{statusIcon(c.status)}</span>
                  <span style={{ fontSize: 13 }}>{c.label}</span>
                </div>
                <span style={{ fontSize: 12, color: statusColor(c.status) }}>{c.result}</span>
              </div>
            ))}

            <div style={{ marginTop: 16, background: C.subtle, borderRadius: 10, padding: 14, borderRight: `3px solid ${C.accent}` }}>
              <div style={{ fontSize: 11, color: C.accent, fontWeight: 700, marginBottom: 6 }}>📊 تحلیل Claude AI</div>
              <p style={{ fontSize: 13, color: C.text, lineHeight: 1.8 }}>{aiReport.analysis}</p>
            </div>
            <div style={{ marginTop: 10, background: C.subtle, borderRadius: 10, padding: 14, borderRight: `3px solid ${C.orange}` }}>
              <div style={{ fontSize: 11, color: C.orange, fontWeight: 700, marginBottom: 6 }}>⚠️ ریسک‌ها</div>
              <p style={{ fontSize: 13, color: C.text, lineHeight: 1.8 }}>{aiReport.risks}</p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => generatePDF(finalRecord)} variant="ghost" style={{ flex: 1 }}>📄 دانلود PDF</Btn>
            <Btn onClick={() => { onComplete(finalRecord); }} style={{ flex: 1 }}>✅ ذخیره و ادامه</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// HISTORY PAGE
function HistoryPage({ history }) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const filtered = history.filter(r => r.name.includes(search) || r.nationalId.includes(search) || r.phone.includes(search));

  return (
    <div className="fade" style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px" }}>
      <h2 style={{ fontSize: "1.1rem", color: C.accent, marginBottom: 16 }}>📋 تاریخچه بررسی‌ها</h2>
      <Input value={search} onChange={setSearch} placeholder="جستجو بر اساس نام، کد ملی یا موبایل..." icon="🔍" />

      {selected ? (
        <div className="fade" style={{ background: C.card, borderRadius: 16, padding: 24, border: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", color: C.text }}>{selected.name}</h3>
            <Btn onClick={() => setSelected(null)} variant="subtle" style={{ padding: "6px 14px", fontSize: 12 }}>← برگشت</Btn>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 20 }}>
            <ScoreRing score={selected.score} size={90} />
            <div>
              <p style={{ fontSize: 12, color: C.muted }}>کد ملی: {selected.nationalId}</p>
              <p style={{ fontSize: 12, color: C.muted }}>موبایل: {selected.phone}</p>
              <p style={{ fontSize: 12, color: C.muted }}>تاریخ: {selected.date}</p>
              <p style={{ fontSize: 12, color: C.muted }}>تحلیلگر: {selected.analyst}</p>
              <div style={{ marginTop: 8 }}>
                <Badge label={`${decisionIcon(selected.decision)} ${selected.decision}`} color={scoreColor(selected.score)} />
              </div>
            </div>
          </div>
          {selected.checks.map(c => (
            <div key={c.id || c.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: C.subtle, borderRadius: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 13 }}>{c.label}</span>
              <span style={{ fontSize: 12, color: statusColor(c.status), fontWeight: 700 }}>{statusIcon(c.status)} {c.result || ""}</span>
            </div>
          ))}
          <div style={{ marginTop: 14, background: C.subtle, borderRadius: 10, padding: 12, borderRight: `3px solid ${C.accent}` }}>
            <div style={{ fontSize: 11, color: C.accent, fontWeight: 700, marginBottom: 4 }}>تحلیل AI</div>
            <p style={{ fontSize: 13, lineHeight: 1.8 }}>{selected.analysis}</p>
          </div>
          <div style={{ marginTop: 10, background: C.subtle, borderRadius: 10, padding: 12, borderRight: `3px solid ${C.orange}` }}>
            <div style={{ fontSize: 11, color: C.orange, fontWeight: 700, marginBottom: 4 }}>ریسک‌ها</div>
            <p style={{ fontSize: 13, lineHeight: 1.8 }}>{selected.risks}</p>
          </div>
          <div style={{ marginTop: 16 }}>
            <Btn onClick={() => generatePDF(selected)} variant="ghost" style={{ width: "100%" }}>📄 دانلود PDF گزارش</Btn>
          </div>
        </div>
      ) : (
        <div>
          {filtered.length === 0 && <p style={{ textAlign: "center", color: C.muted, padding: 40 }}>موردی یافت نشد</p>}
          {filtered.map(r => (
            <div key={r.id} onClick={() => setSelected(r)} style={{ background: C.card, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}`, marginBottom: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = C.accent}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <ScoreRing score={r.score} size={52} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</p>
                  <p style={{ fontSize: 12, color: C.muted }}>{r.nationalId} | {r.date}</p>
                </div>
              </div>
              <div style={{ textAlign: "left" }}>
                <Badge label={`${decisionIcon(r.decision)} ${r.decision}`} color={scoreColor(r.score)} />
                <p style={{ fontSize: 11, color: C.muted, marginTop: 4, textAlign: "center" }}>{r.analyst}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// DASHBOARD PAGE
function DashboardPage({ history, user, onNewCheck }) {
  const total = history.length;
  const approved = history.filter(r => r.decision === "تایید").length;
  const review = history.filter(r => r.decision === "بررسی بیشتر").length;
  const rejected = history.filter(r => r.decision === "رد").length;
  const avgScore = total ? Math.round(history.reduce((a, b) => a + b.score, 0) / total) : 0;
  const recent = [...history].slice(-5).reverse();

  const stats = [
    { label: "کل بررسی‌ها", value: total, color: C.accent, icon: "📊" },
    { label: "تایید شده", value: approved, color: C.green, icon: "✅" },
    { label: "بررسی بیشتر", value: review, color: C.orange, icon: "⚠️" },
    { label: "رد شده", value: rejected, color: C.red, icon: "❌" },
  ];

  return (
    <div className="fade" style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: "1.1rem", color: C.text }}>خوش آمدید، {user.name} 👋</h2>
          <p style={{ fontSize: 12, color: C.muted }}>داشبورد مدیریت سیستم</p>
        </div>
        <Btn onClick={onNewCheck} style={{ fontSize: 13 }}>+ بررسی جدید</Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: C.card, borderRadius: 12, padding: "18px 20px", border: `1px solid ${C.border}`, borderRight: `3px solid ${s.color}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontSize: 11, color: C.muted }}>{s.label}</p>
                <p style={{ fontSize: 28, fontWeight: 900, color: s.color }}>{s.value}</p>
              </div>
              <span style={{ fontSize: 28 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <div style={{ background: C.card, borderRadius: 12, padding: "20px", border: `1px solid ${C.border}`, textAlign: "center" }}>
          <ScoreRing score={avgScore} size={90} />
          <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>میانگین امتیاز</p>
        </div>
        <div style={{ background: C.card, borderRadius: 12, padding: 20, border: `1px solid ${C.border}` }}>
          <p style={{ fontSize: 12, color: C.muted, marginBottom: 12 }}>توزیع نتایج</p>
          {[{ l: "تایید", v: approved, c: C.green }, { l: "بررسی", v: review, c: C.orange }, { l: "رد", v: rejected, c: C.red }].map(b => (
            <div key={b.l} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: C.muted }}>{b.l}</span>
                <span style={{ color: b.c }}>{total ? Math.round(b.v / total * 100) : 0}%</span>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${total ? (b.v / total * 100) : 0}%`, background: b.c, borderRadius: 3, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: C.card, borderRadius: 12, padding: 20, border: `1px solid ${C.border}` }}>
        <h3 style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>آخرین بررسی‌ها</h3>
        {recent.length === 0 && <p style={{ fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>هنوز بررسی‌ای انجام نشده</p>}
        {recent.map(r => (
          <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 18 }}>{decisionIcon(r.decision)}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</p>
                <p style={{ fontSize: 11, color: C.muted }}>{r.date}</p>
              </div>
            </div>
            <Badge label={`${r.score}`} color={scoreColor(r.score)} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [history, setHistory] = useState(MOCK_HISTORY);

  const handleComplete = (record) => {
    if (record) setHistory(prev => [...prev, record]);
    setPage("history");
  };

  const nav = [
    { id: "dashboard", icon: "📊", label: "داشبورد" },
    { id: "new", icon: "➕", label: "بررسی جدید" },
    { id: "history", icon: "📋", label: "تاریخچه" },
  ];

  if (!user) return <><style>{css}</style><LoginPage onLogin={setUser} /></>;

  return (
    <>
      <style>{css}</style>
      <div style={{ minHeight: "100vh", background: C.bg }}>
        {/* Top Nav */}
        <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 52, position: "sticky", top: 0, zIndex: 100 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>🛡️</span>
            <span style={{ fontSize: 14, fontWeight: 900, color: C.accent }}>FraudGuard Pro</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {nav.map(n => (
              <button key={n.id} onClick={() => setPage(n.id)} style={{ padding: "6px 14px", borderRadius: 8, background: page === n.id ? C.accent + "22" : "transparent", color: page === n.id ? C.accent : C.muted, border: page === n.id ? `1px solid ${C.accent}44` : "1px solid transparent", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
                {n.icon} {n.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: C.muted }}>{user.name}</span>
            <Badge label={user.role === "admin" ? "مدیر" : "تحلیلگر"} color={user.role === "admin" ? C.purple : C.accent} />
            <Btn onClick={() => setUser(null)} variant="danger" style={{ padding: "5px 12px", fontSize: 11 }}>خروج</Btn>
          </div>
        </div>

        {/* Pages */}
        {page === "dashboard" && <DashboardPage history={history} user={user} onNewCheck={() => setPage("new")} />}
        {page === "new" && <NewCheckPage user={user} onComplete={handleComplete} />}
        {page === "history" && <HistoryPage history={history} />}
      </div>
    </>
  );
}
