import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search, Plus, X, ChevronRight, Mail, Phone, Building2, GraduationCap,
  FlaskConical, Sparkles, TrendingUp, Clock, CheckCircle2,
  AlertTriangle, FileText, Send, Wand2, ListChecks,
  Calendar, DollarSign, Library, Beaker,
  Landmark, Loader2
} from "lucide-react";

/* ----------------------------------------------------------------------
   DESIGN TOKENS
   Navy + brass "registrar's office" palette. Ink navy / parchment bg /
   brass accent / sage success / rust alert.
---------------------------------------------------------------------- */
const T = {
  ink: "#1B2A4A",
  inkLight: "#2E4470",
  parchment: "#F7F3EC",
  parchmentDark: "#EFE8D9",
  card: "#FFFFFF",
  brass: "#B8860B",
  brassLight: "#E8C766",
  brassBg: "#FBF3DD",
  sage: "#5C7A5C",
  sageBg: "#E9F0E7",
  rust: "#A8503D",
  rustBg: "#F6E9E4",
  slate: "#5A5F6B",
  slateLight: "#9499A3",
  border: "#E3DCC9",
};

const FONT_SERIF = "'Source Serif 4', Georgia, serif";
const FONT_SANS = "'Inter', system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Courier New', monospace";

/* ----------------------------------------------------------------------
   SAMPLE DATA — academia-flavored but lightly so. Universities, labs,
   library systems, dept budgets, PIs vs procurement.
---------------------------------------------------------------------- */

const STAGES = [
  { id: "discovery", label: "Discovery", color: T.slate },
  { id: "pilot", label: "Pilot / trial", color: "#3D6EA8" },
  { id: "procurement", label: "Procurement review", color: T.brass },
  { id: "grant", label: "Grant approval", color: "#8B5FB0" },
  { id: "won", label: "Closed won", color: T.sage },
];

const ICONS_BY_TYPE = {
  university: GraduationCap,
  lab: FlaskConical,
  library: Library,
  institute: Landmark,
};

let dealSeq = 1000;
function makeDeal(d) {
  dealSeq += 1;
  return { id: `D-${dealSeq}`, ...d };
}

const INITIAL_DEALS = [
  makeDeal({
    org: "Whitfield University",
    orgType: "university",
    dept: "Dept. of Molecular Biology",
    contact: "Dr. Anika Rao",
    title: "Principal Investigator",
    value: 84000,
    stage: "discovery",
    fiscalDeadline: "2026-09-30",
    lastActivity: "2 days ago",
    score: null,
    notes: "Initial call. Interested in our spectral imaging suite for the new cryo-EM lab. Mentioned NIH R01 renewal pending — budget not locked yet. Wants a live demo before bringing in the dept chair.",
    history: [
      { date: "Jun 12", type: "call", text: "Discovery call with Dr. Rao — walked through imaging suite capabilities." },
      { date: "Jun 18", type: "email", text: "Sent product one-pager and case study from Drummond Lab." },
    ],
  }),
  makeDeal({
    org: "Castellan Institute of Technology",
    orgType: "institute",
    dept: "Office of Research Computing",
    contact: "Marcus Oyelaran",
    title: "Director of Research Computing",
    value: 156000,
    stage: "pilot",
    fiscalDeadline: "2026-08-15",
    lastActivity: "yesterday",
    score: null,
    notes: "Running a 30-day pilot of our HPC scheduling layer across 3 research groups. Feedback so far is strong on the queueing dashboard, but their cluster admin flagged a concern about SSO integration with their existing Shibboleth setup.",
    history: [
      { date: "May 28", type: "meeting", text: "Pilot kickoff with research computing team." },
      { date: "Jun 20", type: "note", text: "Cluster admin raised SSO/Shibboleth integration concern — needs follow-up before pilot review." },
    ],
  }),
  makeDeal({
    org: "Bellrose State Library Consortium",
    orgType: "library",
    dept: "Consortium Acquisitions",
    contact: "Helen Mercer",
    title: "Head of Acquisitions",
    value: 42000,
    stage: "procurement",
    fiscalDeadline: "2026-06-30",
    lastActivity: "3 hours ago",
    score: null,
    notes: "12-campus consortium deal for our journal access platform. Procurement sent over their standard vendor security questionnaire and a redlined MSA — legal wants indemnification language softened. Fiscal year closes June 30, so there's real urgency on their end.",
    history: [
      { date: "Jun 1", type: "email", text: "Sent consortium pricing tiers for 12 campuses." },
      { date: "Jun 22", type: "note", text: "Received redlined MSA from their legal team — indemnification clause flagged." },
      { date: "Jun 24", type: "call", text: "Helen confirmed board sign-off contingent on contract finalization before FY close." },
    ],
  }),
  makeDeal({
    org: "Aldermere College",
    orgType: "university",
    dept: "Dept. of Economics",
    contact: "Prof. Daniel Kessler",
    title: "Department Chair",
    value: 18500,
    stage: "discovery",
    fiscalDeadline: "2027-01-15",
    lastActivity: "6 days ago",
    score: null,
    notes: "Reached out after seeing our econometrics dataset license at a peer institution. Small department, modest budget, but Chair has direct signing authority under $25k — no procurement loop needed.",
    history: [
      { date: "Jun 19", type: "email", text: "Inbound inquiry referencing peer institution's use of our dataset license." },
    ],
  }),
  makeDeal({
    org: "Ferro Marine Biology Station",
    orgType: "lab",
    dept: "Field Research Operations",
    contact: "Dr. Yusuf Idris",
    title: "Station Director",
    value: 67000,
    stage: "grant",
    fiscalDeadline: "2026-07-10",
    lastActivity: "1 day ago",
    score: null,
    notes: "Equipment purchase tied to a multi-year NSF grant. Grant officer confirmed funds are encumbered but final disbursement needs sub-award paperwork through their sponsored programs office — typically a 3-4 week process on their end.",
    history: [
      { date: "May 30", type: "meeting", text: "Site visit — discussed sensor array specs for reef monitoring." },
      { date: "Jun 15", type: "note", text: "NSF grant officer confirmed funds encumbered, pending sub-award paperwork." },
    ],
  }),
  makeDeal({
    org: "Highgrove Polytechnic",
    orgType: "university",
    dept: "Office of the CFO",
    contact: "Renata Aguilar",
    title: "VP of Finance & Procurement",
    value: 210000,
    stage: "procurement",
    fiscalDeadline: "2026-07-31",
    lastActivity: "4 days ago",
    score: null,
    notes: "Campus-wide rollout of our research data management platform. RFP process, three vendors shortlisted. We're told we lead on technical scoring but trail slightly on price versus one competitor. Final committee vote scheduled for next month.",
    history: [
      { date: "May 10", type: "meeting", text: "RFP presentation to selection committee." },
      { date: "Jun 5", type: "email", text: "Submitted best-and-final pricing." },
      { date: "Jun 21", type: "note", text: "Heard informally we lead on technical score, trail on price vs. competitor." },
    ],
  }),
  makeDeal({
    org: "Thornwood University",
    orgType: "university",
    dept: "Dept. of Computer Science",
    contact: "Dr. Priya Nataraj",
    title: "Associate Professor",
    value: 31000,
    stage: "won",
    fiscalDeadline: "2026-05-01",
    lastActivity: "2 weeks ago",
    score: null,
    notes: "Closed for GPU cluster time allocation tool. Smooth process — Dr. Nataraj had discretionary startup funds and didn't need committee approval.",
    history: [
      { date: "Apr 2", type: "call", text: "Demo call." },
      { date: "Apr 20", type: "note", text: "PO issued from discretionary startup funds." },
      { date: "Apr 30", type: "note", text: "Contract signed. Closed won." },
    ],
  }),
  makeDeal({
    org: "Okafor Institute for Genomics",
    orgType: "institute",
    dept: "Bioinformatics Core",
    contact: "Dr. Linh Tran",
    title: "Core Facility Manager",
    value: 95000,
    stage: "pilot",
    fiscalDeadline: "2026-10-01",
    lastActivity: "5 days ago",
    score: null,
    notes: "Pilot of our variant-calling pipeline against their existing in-house tool. Early benchmarks favor us on speed but they want to validate accuracy on a larger cohort before committing — asked for two more weeks.",
    history: [
      { date: "Jun 1", type: "meeting", text: "Pilot kickoff, benchmark plan agreed." },
      { date: "Jun 19", type: "email", text: "Sent interim benchmark results — favorable on speed." },
    ],
  }),
];

const ACTIVITY_TYPE_ICON = { call: Phone, email: Mail, meeting: Calendar, note: FileText };

/* ----------------------------------------------------------------------
   MOCK "AI" ENGINE
   Deterministic, content-aware scoring/drafting/summarizing dressed up
   as model output. No network calls — fully reliable for a live demo.
---------------------------------------------------------------------- */

function scoreDeal(deal) {
  let score = 50;
  const reasons = [];

  // Stage weight
  const stageWeight = { discovery: 0, pilot: 12, procurement: 18, grant: 15, won: 0 };
  score += stageWeight[deal.stage] || 0;
  if (deal.stage === "procurement") reasons.push({ sign: "+", text: "In active procurement review — historically the highest-conversion stage" });
  if (deal.stage === "pilot") reasons.push({ sign: "+", text: "Pilot underway, indicating committed technical evaluation" });

  // Deal size relative to portfolio
  if (deal.value >= 100000) {
    score += 8;
    reasons.push({ sign: "+", text: "Large deal size ($" + (deal.value / 1000).toFixed(0) + "k) signals institutional-level budget access" });
  } else if (deal.value < 25000) {
    score -= 4;
    reasons.push({ sign: "-", text: "Smaller deal size may indicate limited department budget authority" });
  }

  // Fiscal deadline urgency
  const days = Math.round((new Date(deal.fiscalDeadline) - new Date("2026-06-25")) / 86400000);
  if (days <= 14 && days >= 0) {
    score += 14;
    reasons.push({ sign: "+", text: `Fiscal deadline in ${days} days — urgency typically accelerates sign-off` });
  } else if (days < 0) {
    score -= 6;
    reasons.push({ sign: "-", text: "Stated fiscal deadline has passed — budget cycle may need to be re-confirmed" });
  } else if (days <= 45) {
    score += 6;
    reasons.push({ sign: "+", text: `Fiscal deadline in ${days} days — enough runway with mild urgency` });
  }

  // Signing authority heuristic from title
  const lowAuthority = /chair|cfo|vp|director|provost/i.test(deal.title);
  if (lowAuthority) {
    score += 7;
    reasons.push({ sign: "+", text: `${deal.title} typically holds direct budget or signing authority` });
  }

  // Notes-based risk flags (keyword heuristics standing in for NLP)
  const notes = deal.notes.toLowerCase();
  if (notes.includes("legal") || notes.includes("redline") || notes.includes("indemnif")) {
    score -= 5;
    reasons.push({ sign: "-", text: "Legal/contract redlines mentioned — may extend timeline" });
  }
  if (notes.includes("grant") || notes.includes("nsf") || notes.includes("nih")) {
    reasons.push({ sign: "~", text: "Funding tied to external grant — disbursement may depend on sponsor paperwork" });
  }
  if (notes.includes("budget not locked") || notes.includes("pending")) {
    score -= 5;
    reasons.push({ sign: "-", text: "Budget not yet confirmed as locked" });
  }
  if (notes.includes("competitor") || notes.includes("shortlist") || notes.includes("rfp")) {
    score -= 4;
    reasons.push({ sign: "-", text: "Competitive RFP process — outcome not yet decided" });
  }
  if (notes.includes("strong") || notes.includes("favorable") || notes.includes("lead on")) {
    score += 5;
    reasons.push({ sign: "+", text: "Recent signal favors us in evaluation" });
  }

  score = Math.max(5, Math.min(96, Math.round(score)));

  let tier = "Cold";
  if (score >= 75) tier = "Hot";
  else if (score >= 50) tier = "Warm";

  reasons.sort((a, b) => (a.sign === "+" ? -1 : 1) - (b.sign === "+" ? -1 : 1));

  return { score, tier, reasons: reasons.slice(0, 5) };
}

function draftEmail(deal) {
  const firstName = deal.contact.split(" ").slice(-1)[0];
  const days = Math.round((new Date(deal.fiscalDeadline) - new Date("2026-06-25")) / 86400000);
  const notes = deal.notes.toLowerCase();

  let subject = `Following up — ${deal.org}`;
  let urgencyLine = "";
  if (days >= 0 && days <= 21) {
    subject = `Closing this out before your ${new Date(deal.fiscalDeadline).toLocaleDateString("en-US", { month: "long", day: "numeric" })} deadline`;
    urgencyLine = `I know your fiscal window closes soon, so I want to make sure paperwork isn't the thing standing between us and a signed agreement. `;
  }

  let body = "";
  if (deal.stage === "discovery") {
    body = `Hi Dr. ${firstName},\n\nGreat speaking with you about ${deal.dept}'s needs. ${urgencyLine}Based on what you shared, I think a short technical walkthrough with your team would be the natural next step before any budget conversation.\n\nWould a 30-minute call next week work? Happy to bring in one of our solutions engineers if that's useful.\n\nBest,\n`;
  } else if (deal.stage === "pilot") {
    body = `Hi ${firstName},\n\nChecking in on how the pilot is landing with your team. ${urgencyLine}If there's a specific concern that's come up on your end, I'd rather hear it directly than guess — happy to jump on a call this week.\n\nIf things are going well, I can also start putting together what a full rollout would look like for ${deal.org}, so you have it ready whenever you want to move.\n\nBest,\n`;
  } else if (deal.stage === "procurement") {
    body = `Hi ${firstName},\n\nWanted to check in on where things stand with procurement. ${urgencyLine}If there's anything in the paperwork — contract language, security questionnaire, pricing structure — that's holding things up, let me know and I'll get it resolved quickly on our end.\n\nWe're ready to move as soon as you are.\n\nBest,\n`;
  } else if (deal.stage === "grant") {
    body = `Hi ${firstName},\n\nFollowing up on the funding timeline for this. ${urgencyLine}I know sub-award and sponsor paperwork can take a few weeks on your end — let me know if there's anything I can provide (W9, insurance certs, technical specs) to help that process move faster.\n\nBest,\n`;
  } else {
    body = `Hi ${firstName},\n\nThanks again for choosing us. ${urgencyLine}Looking forward to getting everything set up.\n\nBest,\n`;
  }

  if (notes.includes("legal") || notes.includes("redline")) {
    body = body.replace("Best,\n", "I saw your legal team had a note on the indemnification language — I've looped in our contracts team and expect to have a response back within two business days.\n\nBest,\n");
  }

  return { subject, body };
}

function summarizeNotes(deal) {
  const sentences = deal.notes.split(/(?<=[.!?])\s+/).filter(Boolean);
  const summary = sentences.slice(0, 2).join(" ");

  const nextSteps = [];
  const notes = deal.notes.toLowerCase();

  if (notes.includes("demo")) nextSteps.push("Schedule the requested live demo");
  if (notes.includes("dept chair") || notes.includes("bring in")) nextSteps.push("Loop in department leadership before next call");
  if (notes.includes("sso") || notes.includes("shibboleth") || notes.includes("integration")) nextSteps.push("Get IT/security team answers on integration concern");
  if (notes.includes("redline") || notes.includes("legal") || notes.includes("indemnif")) nextSteps.push("Route contract redlines to legal for response");
  if (notes.includes("grant") || notes.includes("sub-award") || notes.includes("nsf") || notes.includes("nih")) nextSteps.push("Check in on sponsor/sub-award paperwork status");
  if (notes.includes("competitor") || notes.includes("rfp") || notes.includes("price")) nextSteps.push("Reinforce technical differentiation ahead of committee decision");
  if (notes.includes("budget not locked") || notes.includes("pending")) nextSteps.push("Confirm budget status before pushing forward");
  if (nextSteps.length === 0) nextSteps.push("Send a check-in to keep momentum");

  const days = Math.round((new Date(deal.fiscalDeadline) - new Date("2026-06-25")) / 86400000);
  if (days >= 0 && days <= 30) nextSteps.unshift(`Flag the fiscal deadline (${days} days out) in next outreach`);

  return { summary, nextSteps: [...new Set(nextSteps)].slice(0, 4) };
}

/* ----------------------------------------------------------------------
   SMALL UI PRIMITIVES
---------------------------------------------------------------------- */

function fmtMoney(n) {
  return "$" + n.toLocaleString("en-US");
}

function daysUntil(dateStr) {
  return Math.round((new Date(dateStr) - new Date("2026-06-25")) / 86400000);
}

function Avatar({ name, size = 36 }) {
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div
      style={{
        width: size, height: size, borderRadius: "50%",
        background: T.ink, color: T.brassLight,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FONT_SERIF, fontWeight: 600, fontSize: size * 0.38,
        flexShrink: 0, letterSpacing: 0.5,
      }}
    >
      {initials}
    </div>
  );
}

function OrgIcon({ type, size = 18, color }) {
  const Icon = ICONS_BY_TYPE[type] || Building2;
  return <Icon size={size} color={color || T.ink} strokeWidth={1.8} />;
}

function ScoreBadge({ score, tier, size = "md" }) {
  const colorMap = {
    Hot: { bg: T.rustBg, fg: T.rust },
    Warm: { bg: T.brassBg, fg: T.brass },
    Cold: { bg: "#EEF0F3", fg: T.slate },
  };
  const c = colorMap[tier];
  const pad = size === "sm" ? "2px 8px" : "4px 10px";
  const fs = size === "sm" ? 11 : 12;
  return (
    <span
      style={{
        background: c.bg, color: c.fg, padding: pad, borderRadius: 20,
        fontSize: fs, fontWeight: 600, fontFamily: FONT_SANS,
        display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap",
      }}
    >
      <Sparkles size={size === "sm" ? 11 : 12} />
      {score === null ? "—" : score}
      {tier ? ` · ${tier}` : ""}
    </span>
  );
}

function StageTag({ stageId }) {
  const stage = STAGES.find((s) => s.id === stageId);
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, color: stage.color, fontFamily: FONT_SANS,
      textTransform: "uppercase", letterSpacing: 0.4,
    }}>
      {stage.label}
    </span>
  );
}

function Button({ children, onClick, variant = "secondary", icon: Icon, style, disabled, size = "md" }) {
  const base = {
    display: "inline-flex", alignItems: "center", gap: 7, cursor: disabled ? "default" : "pointer",
    fontFamily: FONT_SANS, fontWeight: 600, borderRadius: 8, border: "none",
    transition: "background 0.15s, transform 0.1s", opacity: disabled ? 0.55 : 1,
    fontSize: size === "sm" ? 12.5 : 13.5, padding: size === "sm" ? "6px 11px" : "9px 16px",
  };
  const variants = {
    primary: { background: T.ink, color: T.parchment },
    brass: { background: T.brass, color: "#fff" },
    secondary: { background: "transparent", color: T.ink, border: `1px solid ${T.border}` },
    ghost: { background: "transparent", color: T.slate },
  };
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = "scale(0.97)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 15} />}
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------------
   AI BRIEF PANEL — the signature element. Memo-styled slide-over.
---------------------------------------------------------------------- */

function AIBrief({ deal, onClose, onUpdateDeal }) {
  const [tab, setTab] = useState("score");
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [emailEdited, setEmailEdited] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    setResult(null);
    setEmailEdited(null);
    const t = setTimeout(() => {
      const score = scoreDeal(deal);
      const email = draftEmail(deal);
      const summary = summarizeNotes(deal);
      setResult({ score, email, summary });
      if (deal.score !== score.score) onUpdateDeal(deal.id, { score: score.score, tier: score.tier });
      setLoading(false);
    }, 650);
    return () => clearTimeout(t);
  }, [deal.id]);

  const tabs = [
    { id: "score", label: "Lead score", icon: TrendingUp },
    { id: "email", label: "Drafted email", icon: Mail },
    { id: "summary", label: "Notes summary", icon: ListChecks },
  ];

  return (
    <div style={{
      position: "fixed", top: 0, right: 0, bottom: 0, width: 420, maxWidth: "92vw",
      background: T.parchment, borderLeft: `1px solid ${T.border}`, zIndex: 50,
      display: "flex", flexDirection: "column", boxShadow: "-8px 0 24px rgba(27,42,74,0.08)",
    }}>
      {/* Header */}
      <div style={{ padding: "20px 22px 16px", borderBottom: `1px solid ${T.border}`, background: T.ink }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center", color: T.brassLight, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", fontFamily: FONT_SANS }}>
            <Sparkles size={13} />
            AI deal brief
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: T.parchment, padding: 2 }}>
            <X size={18} />
          </button>
        </div>
        <h2 style={{ fontFamily: FONT_SERIF, color: "#fff", fontSize: 21, margin: "10px 0 2px", fontWeight: 600 }}>{deal.org}</h2>
        <p style={{ color: "#B9C3D9", fontSize: 13, margin: 0, fontFamily: FONT_SANS }}>{deal.dept}</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${T.border}`, background: T.card }}>
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            style={{
              flex: 1, padding: "12px 6px", background: "transparent", border: "none", cursor: "pointer",
              borderBottom: tab === tb.id ? `2px solid ${T.brass}` : "2px solid transparent",
              color: tab === tb.id ? T.ink : T.slateLight, fontFamily: FONT_SANS,
              fontSize: 12, fontWeight: 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            }}
          >
            <tb.icon size={15} />
            {tb.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "20px 22px" }}>
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 220, color: T.slate, gap: 10 }}>
            <Loader2 size={22} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ fontFamily: FONT_SANS, fontSize: 13 }}>
              {tab === "score" ? "Scoring this lead…" : tab === "email" ? "Drafting outreach…" : "Summarizing notes…"}
            </span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : tab === "score" ? (
          <ScoreTab deal={deal} result={result.score} />
        ) : tab === "email" ? (
          <EmailTab
            deal={deal}
            result={result.email}
            edited={emailEdited}
            setEdited={setEmailEdited}
            copied={copied}
            setCopied={setCopied}
          />
        ) : (
          <SummaryTab deal={deal} result={result.summary} />
        )}
      </div>
    </div>
  );
}

function ScoreTab({ deal, result }) {
  const colorMap = { Hot: T.rust, Warm: T.brass, Cold: T.slate };
  return (
    <div>
      <div style={{
        display: "flex", alignItems: "center", gap: 18, background: T.card, border: `1px solid ${T.border}`,
        borderRadius: 10, padding: "18px 20px", marginBottom: 18,
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", border: `3px solid ${colorMap[result.tier]}`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 22, fontWeight: 700, color: colorMap[result.tier] }}>{result.score}</span>
        </div>
        <div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 12, color: T.slate, marginBottom: 2 }}>Likelihood to close</div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 19, fontWeight: 600, color: colorMap[result.tier] }}>{result.tier} lead</div>
        </div>
      </div>

      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
        Why this score
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {result.reasons.map((r, i) => (
          <div key={i} style={{
            display: "flex", gap: 10, fontSize: 13.5, fontFamily: FONT_SANS, lineHeight: 1.5,
            background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px",
          }}>
            <span style={{
              flexShrink: 0, width: 18, height: 18, borderRadius: "50%", fontSize: 11, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1,
              background: r.sign === "+" ? T.sageBg : r.sign === "-" ? T.rustBg : T.brassBg,
              color: r.sign === "+" ? T.sage : r.sign === "-" ? T.rust : T.brass,
            }}>
              {r.sign === "+" ? "↑" : r.sign === "-" ? "↓" : "•"}
            </span>
            <span style={{ color: T.ink }}>{r.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmailTab({ deal, result, edited, setEdited, copied, setCopied }) {
  const body = edited !== null ? edited : result.body;
  return (
    <div>
      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
        Subject
      </div>
      <div style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px",
        fontFamily: FONT_SANS, fontSize: 13.5, color: T.ink, marginBottom: 16, fontWeight: 600,
      }}>
        {result.subject}
      </div>

      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
        Drafted message <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(editable)</span>
      </div>
      <textarea
        value={body}
        onChange={(e) => setEdited(e.target.value)}
        style={{
          width: "100%", minHeight: 220, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8,
          padding: "12px 14px", fontFamily: FONT_SANS, fontSize: 13.5, color: T.ink, lineHeight: 1.6,
          resize: "vertical", boxSizing: "border-box",
        }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <Button
          variant="brass"
          icon={copied ? CheckCircle2 : Send}
          onClick={() => {
            navigator.clipboard?.writeText(`Subject: ${result.subject}\n\n${body}`).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
        >
          {copied ? "Copied to clipboard" : "Copy email"}
        </Button>
        <Button variant="secondary" icon={Wand2} onClick={() => setEdited(null)}>Reset draft</Button>
      </div>
    </div>
  );
}

function SummaryTab({ deal, result }) {
  return (
    <div>
      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
        Summary
      </div>
      <div style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "14px 16px",
        fontFamily: FONT_SERIF, fontSize: 14.5, color: T.ink, lineHeight: 1.65, marginBottom: 20,
      }}>
        {result.summary}
      </div>

      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
        Extracted next steps
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
        {result.nextSteps.map((s, i) => (
          <div key={i} style={{
            display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, fontFamily: FONT_SANS,
            background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", color: T.ink,
          }}>
            <ListChecks size={15} color={T.brass} style={{ flexShrink: 0, marginTop: 1 }} />
            {s}
          </div>
        ))}
      </div>

      <div style={{ fontFamily: FONT_SANS, fontSize: 12, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>
        Activity log
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {deal.history.slice().reverse().map((h, i) => {
          const Icon = ACTIVITY_TYPE_ICON[h.type] || FileText;
          return (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 13, fontFamily: FONT_SANS, color: T.slate }}>
              <Icon size={14} style={{ flexShrink: 0, marginTop: 2, color: T.brass }} />
              <div>
                <div style={{ color: T.ink }}>{h.text}</div>
                <div style={{ fontSize: 11.5, color: T.slateLight, marginTop: 2 }}>{h.date}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------
   DEAL CARD (Kanban)
---------------------------------------------------------------------- */

function DealCard({ deal, onOpen, onDragStart }) {
  const days = daysUntil(deal.fiscalDeadline);
  const urgent = days >= 0 && days <= 14;
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, deal.id)}
      onClick={() => onOpen(deal)}
      style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, padding: "14px 14px 12px",
        marginBottom: 10, cursor: "pointer", transition: "box-shadow 0.15s, transform 0.1s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 14px rgba(27,42,74,0.08)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <div style={{ marginTop: 2 }}><OrgIcon type={deal.orgType} size={16} color={T.brass} /></div>
          <div>
            <div style={{ fontFamily: FONT_SERIF, fontWeight: 600, fontSize: 14.5, color: T.ink, lineHeight: 1.25 }}>{deal.org}</div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 11.5, color: T.slate, marginTop: 1 }}>{deal.dept}</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
        <span style={{ fontFamily: FONT_MONO, fontWeight: 600, fontSize: 14, color: T.ink }}>{fmtMoney(deal.value)}</span>
        {deal.score !== null && <ScoreBadge score={deal.score} tier={deal.tier} size="sm" />}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, fontFamily: FONT_SANS, fontSize: 11.5 }}>
        <span style={{ color: T.slateLight }}>{deal.contact.split(" ").pop()} · {deal.lastActivity}</span>
        {urgent && (
          <span style={{ display: "flex", alignItems: "center", gap: 3, color: T.rust, fontWeight: 600 }}>
            <AlertTriangle size={11} /> {days}d
          </span>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------
   PIPELINE BOARD
---------------------------------------------------------------------- */

function PipelineBoard({ deals, setDeals, onOpenDeal }) {
  const [dragOverStage, setDragOverStage] = useState(null);
  const dragDealId = useRef(null);

  function onDragStart(e, id) {
    dragDealId.current = id;
  }
  function onDrop(stageId) {
    if (!dragDealId.current) return;
    setDeals((prev) => prev.map((d) => (d.id === dragDealId.current ? { ...d, stage: stageId, lastActivity: "just now" } : d)));
    dragDealId.current = null;
    setDragOverStage(null);
  }

  return (
    <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 8 }}>
      {STAGES.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage.id);
        const total = stageDeals.reduce((a, d) => a + d.value, 0);
        return (
          <div
            key={stage.id}
            onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.id); }}
            onDragLeave={() => setDragOverStage(null)}
            onDrop={() => onDrop(stage.id)}
            style={{
              minWidth: 252, width: 252, flexShrink: 0, background: dragOverStage === stage.id ? T.parchmentDark : "transparent",
              borderRadius: 12, padding: 6, transition: "background 0.15s",
            }}
          >
            <div style={{ padding: "6px 8px 12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: stage.color, flexShrink: 0 }} />
                <span style={{ fontFamily: FONT_SANS, fontWeight: 700, fontSize: 12.5, color: T.ink, textTransform: "uppercase", letterSpacing: 0.4 }}>
                  {stage.label}
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 12, color: T.slateLight }}>{stageDeals.length}</span>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 12, color: T.slate, marginLeft: 15 }}>{fmtMoney(total)}</div>
            </div>
            <div style={{ minHeight: 40 }}>
              {stageDeals.map((deal) => (
                <DealCard key={deal.id} deal={deal} onOpen={onOpenDeal} onDragStart={onDragStart} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------------
   CONTACTS LIST VIEW
---------------------------------------------------------------------- */

function ContactsView({ deals, onOpenDeal }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: FONT_SANS }}>
        <thead>
          <tr style={{ background: T.parchmentDark, textAlign: "left" }}>
            {["Contact", "Institution", "Title", "Deal value", "Stage", "AI score"].map((h) => (
              <th key={h} style={{ padding: "11px 16px", fontSize: 11.5, fontWeight: 700, color: T.slate, textTransform: "uppercase", letterSpacing: 0.4, borderBottom: `1px solid ${T.border}` }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {deals.map((deal) => (
            <tr
              key={deal.id}
              onClick={() => onOpenDeal(deal)}
              style={{ cursor: "pointer", borderBottom: `1px solid ${T.border}` }}
              onMouseEnter={(e) => (e.currentTarget.style.background = T.parchment)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <td style={{ padding: "12px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar name={deal.contact} size={30} />
                  <span style={{ fontSize: 13.5, color: T.ink, fontWeight: 600 }}>{deal.contact}</span>
                </div>
              </td>
              <td style={{ padding: "12px 16px", fontSize: 13, color: T.ink }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <OrgIcon type={deal.orgType} size={14} color={T.brass} />
                  {deal.org}
                </div>
              </td>
              <td style={{ padding: "12px 16px", fontSize: 13, color: T.slate }}>{deal.title}</td>
              <td style={{ padding: "12px 16px", fontSize: 13, color: T.ink, fontFamily: FONT_MONO }}>{fmtMoney(deal.value)}</td>
              <td style={{ padding: "12px 16px" }}><StageTag stageId={deal.stage} /></td>
              <td style={{ padding: "12px 16px" }}>
                {deal.score !== null ? <ScoreBadge score={deal.score} tier={deal.tier} size="sm" /> : <span style={{ fontSize: 12, color: T.slateLight }}>Not scored</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ----------------------------------------------------------------------
   AI INBOX — batch-style view: "AI prioritized these for you today"
---------------------------------------------------------------------- */

function AIInbox({ deals, onOpenDeal }) {
  const scored = useMemo(() => deals.map((d) => ({ deal: d, ...scoreDeal(d) })).sort((a, b) => b.score - a.score), [deals]);
  const hot = scored.filter((s) => s.tier === "Hot");
  const urgent = deals.filter((d) => { const days = daysUntil(d.fiscalDeadline); return days >= 0 && days <= 14 && d.stage !== "won"; });

  return (
    <div>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 26,
      }}>
        {[
          { label: "Hot leads right now", value: hot.length, icon: TrendingUp, color: T.rust, bg: T.rustBg },
          { label: "Fiscal deadlines within 14 days", value: urgent.length, icon: Clock, color: T.brass, bg: T.brassBg },
          { label: "Total pipeline value", value: fmtMoney(deals.reduce((a, d) => a + d.value, 0)), icon: DollarSign, color: T.sage, bg: T.sageBg },
        ].map((c) => (
          <div key={c.label} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10,
            }}>
              <c.icon size={16} color={c.color} />
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 22, fontWeight: 700, color: T.ink }}>{c.value}</div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 12.5, color: T.slate, marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Sparkles size={15} color={T.brass} />
        <h3 style={{ fontFamily: FONT_SERIF, fontSize: 16.5, color: T.ink, margin: 0, fontWeight: 600 }}>
          AI-prioritized — work these first
        </h3>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {scored.filter((s) => s.deal.stage !== "won").slice(0, 5).map(({ deal, score, tier, reasons }) => {
          const days = daysUntil(deal.fiscalDeadline);
          return (
            <div
              key={deal.id}
              onClick={() => onOpenDeal(deal)}
              style={{
                background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, padding: "14px 16px",
                cursor: "pointer", display: "flex", alignItems: "center", gap: 14,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = T.brass)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = T.border)}
            >
              <Avatar name={deal.contact} size={38} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontWeight: 600, fontSize: 14.5, color: T.ink }}>{deal.org}</span>
                  <StageTag stageId={deal.stage} />
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 12.5, color: T.slate, marginTop: 2 }}>
                  {reasons[0]?.text || "No major signals yet"}
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <ScoreBadge score={score} tier={tier} />
                {days >= 0 && days <= 21 && (
                  <div style={{ fontSize: 11, color: T.rust, marginTop: 4, fontWeight: 600 }}>{days}d to deadline</div>
                )}
              </div>
              <ChevronRight size={16} color={T.slateLight} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------
   ADD DEAL MODAL
---------------------------------------------------------------------- */

function AddDealModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    org: "", orgType: "university", dept: "", contact: "", title: "",
    value: "", fiscalDeadline: "2026-12-31", notes: "",
  });
  const canSubmit = form.org && form.contact && form.value;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(27,42,74,0.45)", zIndex: 60,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: T.parchment, borderRadius: 14, width: 480, maxWidth: "100%", maxHeight: "88vh",
          overflowY: "auto", border: `1px solid ${T.border}`,
        }}
      >
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontFamily: FONT_SERIF, fontSize: 19, color: T.ink, margin: 0, fontWeight: 600 }}>New deal</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.slate }}><X size={18} /></button>
        </div>
        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="Institution name">
            <input value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} placeholder="e.g. Whitfield University" style={inputStyle} />
          </Field>
          <Field label="Institution type">
            <select value={form.orgType} onChange={(e) => setForm({ ...form, orgType: e.target.value })} style={inputStyle}>
              <option value="university">University</option>
              <option value="lab">Research lab</option>
              <option value="library">Library system</option>
              <option value="institute">Institute</option>
            </select>
          </Field>
          <Field label="Department">
            <input value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} placeholder="e.g. Dept. of Chemistry" style={inputStyle} />
          </Field>
          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Contact name" style={{ flex: 1 }}>
              <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Dr. Jane Smith" style={inputStyle} />
            </Field>
            <Field label="Title" style={{ flex: 1 }}>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Principal Investigator" style={inputStyle} />
            </Field>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Field label="Deal value ($)" style={{ flex: 1 }}>
              <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="50000" style={inputStyle} />
            </Field>
            <Field label="Fiscal deadline" style={{ flex: 1 }}>
              <input type="date" value={form.fiscalDeadline} onChange={(e) => setForm({ ...form, fiscalDeadline: e.target.value })} style={inputStyle} />
            </Field>
          </div>
          <Field label="Notes">
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Context for the AI brief — budget status, concerns, grant info…" style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} />
          </Field>
        </div>
        <div style={{ padding: "16px 24px", borderTop: `1px solid ${T.border}`, display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            variant="brass"
            icon={Plus}
            disabled={!canSubmit}
            onClick={() => {
              onAdd({
                ...form,
                value: Number(form.value) || 0,
                stage: "discovery",
                lastActivity: "just now",
                score: null,
                notes: form.notes || "New deal — no notes yet.",
                history: [{ date: "Today", type: "note", text: "Deal created." }],
              });
              onClose();
            }}
          >
            Add deal
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, style }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontFamily: FONT_SANS, fontSize: 12.5, fontWeight: 600, color: T.slate, ...style }}>
      {label}
      {children}
    </label>
  );
}

const inputStyle = {
  fontFamily: FONT_SANS, fontSize: 13.5, padding: "9px 11px", borderRadius: 8,
  border: `1px solid ${T.border}`, background: T.card, color: T.ink, boxSizing: "border-box", width: "100%",
};

/* ----------------------------------------------------------------------
   APP SHELL
---------------------------------------------------------------------- */

export default function AcademiaCRM() {
  const [deals, setDeals] = useState(INITIAL_DEALS);
  const [view, setView] = useState("inbox"); // inbox | pipeline | contacts
  const [activeDeal, setActiveDeal] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  function updateDeal(id, patch) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }
  function addDeal(d) {
    dealSeq += 1;
    setDeals((prev) => [...prev, { id: `D-${dealSeq}`, ...d }]);
  }

  const filteredDeals = useMemo(() => {
    if (!search.trim()) return deals;
    const q = search.toLowerCase();
    return deals.filter((d) => d.org.toLowerCase().includes(q) || d.contact.toLowerCase().includes(q) || d.dept.toLowerCase().includes(q));
  }, [deals, search]);

  const activeDealLive = activeDeal ? deals.find((d) => d.id === activeDeal.id) : null;

  const NAV = [
    { id: "inbox", label: "AI inbox", icon: Sparkles },
    { id: "pipeline", label: "Pipeline", icon: ListChecks },
    { id: "contacts", label: "Contacts", icon: Building2 },
  ];

  return (
    <div style={{
      fontFamily: FONT_SANS, background: T.parchment, minHeight: "100vh", color: T.ink,
      display: "flex",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::selection { background: ${T.brassLight}; }
        input:focus, select:focus, textarea:focus { outline: none; border-color: ${T.brass} !important; box-shadow: 0 0 0 3px ${T.brassBg}; }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: 224, flexShrink: 0, background: T.ink, color: T.parchment, padding: "22px 16px",
        display: "flex", flexDirection: "column", minHeight: "100vh",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 8px 28px" }}>
          <div style={{ width: 30, height: 30, borderRadius: 7, background: T.brass, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Beaker size={16} color="#fff" />
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 16.5, letterSpacing: 0.2 }}>Quadrivium</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8,
                background: view === n.id ? "rgba(255,255,255,0.1)" : "transparent", border: "none", cursor: "pointer",
                color: view === n.id ? "#fff" : "#AEB8CE", fontFamily: FONT_SANS, fontSize: 13.5, fontWeight: 600,
                textAlign: "left", width: "100%",
              }}
            >
              <n.icon size={16} />
              {n.label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: "auto", padding: "14px 12px", background: "rgba(255,255,255,0.06)", borderRadius: 10 }}>
          <div style={{ fontSize: 11.5, color: "#AEB8CE", fontFamily: FONT_SANS, lineHeight: 1.5 }}>
            Fiscal year close
            <div style={{ fontFamily: FONT_MONO, color: T.brassLight, fontSize: 13, marginTop: 3 }}>Jun 30, 2026</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, minWidth: 0, padding: "26px 32px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 14 }}>
          <div>
            <h1 style={{ fontFamily: FONT_SERIF, fontSize: 25, margin: 0, fontWeight: 600, color: T.ink }}>
              {view === "inbox" ? "Good morning" : view === "pipeline" ? "Pipeline" : "Contacts"}
            </h1>
            <p style={{ fontFamily: FONT_SANS, fontSize: 13.5, color: T.slate, margin: "4px 0 0" }}>
              {view === "inbox"
                ? "Here's what the AI thinks needs your attention today."
                : view === "pipeline"
                ? `${deals.length} active relationships across ${STAGES.length} stages`
                : `${deals.length} contacts across your institutions`}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {view !== "inbox" && (
              <div style={{ position: "relative" }}>
                <Search size={14} color={T.slateLight} style={{ position: "absolute", left: 11, top: 10 }} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search institutions, contacts…"
                  style={{ ...inputStyle, width: 230, paddingLeft: 32 }}
                />
              </div>
            )}
            <Button variant="brass" icon={Plus} onClick={() => setShowAdd(true)}>New deal</Button>
          </div>
        </div>

        {view === "inbox" && <AIInbox deals={deals} onOpenDeal={setActiveDeal} />}
        {view === "pipeline" && <PipelineBoard deals={filteredDeals} setDeals={setDeals} onOpenDeal={setActiveDeal} />}
        {view === "contacts" && <ContactsView deals={filteredDeals} onOpenDeal={setActiveDeal} />}
      </div>

      {activeDealLive && (
        <AIBrief deal={activeDealLive} onClose={() => setActiveDeal(null)} onUpdateDeal={updateDeal} />
      )}
      {showAdd && <AddDealModal onClose={() => setShowAdd(false)} onAdd={addDeal} />}
    </div>
  );
}
