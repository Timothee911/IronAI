import React, { useState, useEffect, useRef } from "react";
import { C } from "./constants/colors";
import { PLANS } from "./constants/plans";
import { EXERCISE_LIST } from "./constants/exerciseList";
import { ONBOARDING_STEPS } from "./constants/onboardingSteps";
import { iStyle, btnPrimary, btnGhost } from "./constants/styles";

export default function App() {
  const [onboarded, setOnboarded] = useState(false);
  const [obStep, setObStep] = useState(0);
  const [obData, setObData] = useState({});
  const [obInput, setObInput] = useState("");

  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState("free");
  const [tab, setTab] = useState("dashboard");

  const [sessions, setSessions] = useState([]);
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSession, setNewSession] = useState({ date: new Date().toISOString().split("T")[0], exercises: [] });
  const [showExModal, setShowExModal] = useState(false);
  const [exSearch, setExSearch] = useState("");

  const [weightLog, setWeightLog] = useState([]);
  const [newWeight, setNewWeight] = useState("");

  const [manualProgram, setManualProgram] = useState({ days: [] });
  const [showAddDay, setShowAddDay] = useState(false);
  const [newDay, setNewDay] = useState({ date: new Date().toISOString().split("T")[0], focus: "", exercises: [] });
  const [newExLine, setNewExLine] = useState({ name: "", reps: "10" });

  const [aiProgram, setAiProgram] = useState(null);
  const [progLoading, setProgLoading] = useState(false);

  const ANTHROPIC_KEY = typeof process !== "undefined" ? process.env?.REACT_APP_ANTHROPIC_KEY || "" : "";
  const anthropicHeaders = {
    "Content-Type": "application/json",
    ...(ANTHROPIC_KEY ? { Authorization: `Bearer ${ANTHROPIC_KEY}` } : {}),
  };

  const [messages, setMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [profileDraft, setProfileDraft] = useState({ prenom: "", age: "", poids: "", taille: "", niveau: "Débutant", objectif: "Prise de masse" });
  const chatEnd = useRef(null);

  const isPremium = plan === "elite";

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const obNext = (val) => {
    const step = ONBOARDING_STEPS[obStep];
    const value = val !== undefined ? val : obInput;
    if (!value) return;
    const updated = { ...obData, [step.key]: value };
    setObData(updated);
    setObInput("");
    if (obStep < ONBOARDING_STEPS.length - 1) {
      setObStep(obStep + 1);
    } else {
      setProfile(updated);
      setWeightLog([{ date: new Date().toISOString().split("T")[0], weight: parseFloat(updated.poids) }]);
      setOnboarded(true);
    }
  };

  // ─── ONBOARDING ───────────────────────────────────────────────
  if (!onboarded) {
    const step = ONBOARDING_STEPS[obStep];
    return (
      <div style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", background: C.bg, minHeight: "100vh", color: C.text, maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column", padding: 28 }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
          * { box-sizing:border-box; margin:0; padding:0; }
          input { font-family:'DM Sans',sans-serif; }
          @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
          .fu { animation:fadeUp .35s ease forwards; }
        `}</style>

        <div style={{ marginBottom: 36 }}>
          <div style={{ fontSize: 30, color: C.accent, letterSpacing: 2 }}>IRON<span style={{ color: C.text }}>AI</span></div>
          <div style={{ height: 4, background: C.border, borderRadius: 4, marginTop: 14 }}>
            <div style={{ height: "100%", background: C.accent, borderRadius: 4, width: `${(obStep / ONBOARDING_STEPS.length) * 100}%`, transition: "width 0.4s ease" }} />
          </div>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: C.muted, marginTop: 6 }}>{obStep + 1} / {ONBOARDING_STEPS.length}</div>
        </div>

        <div className="fu" key={obStep} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 52, marginBottom: 10 }}>{step.emoji}</div>
          <div style={{ fontSize: 28, marginBottom: 28, lineHeight: 1.2 }}>{step.label}</div>

          {step.type === "choice" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {step.choices.map(c => (
                <button key={c} onClick={() => obNext(c)} style={{ background: "#1a1a1a", color: C.text, border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 18px", fontSize: 16, cursor: "pointer", fontFamily: "'Bebas Neue',Impact,sans-serif", letterSpacing: 1, textAlign: "left" }}>
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input autoFocus type={step.type} value={obInput} onChange={e => setObInput(e.target.value)} onKeyDown={e => e.key === "Enter" && obNext()} placeholder={step.placeholder} style={{ ...iStyle(), fontSize: 18, padding: "14px 16px" }} />
                {step.unit && <div style={{ fontFamily: "'DM Sans',sans-serif", color: C.muted, whiteSpace: "nowrap" }}>{step.unit}</div>}
              </div>
              <button onClick={() => obNext()} style={{ ...btnPrimary(), marginTop: 16 }}>CONTINUER →</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── APP ───────────────────────────────────────────────────────
  const totalSets = sessions.reduce((a, s) => a + s.exercises.reduce((b, e) => b + e.sets.length, 0), 0);
  const lastWeight = weightLog.length ? weightLog[weightLog.length - 1].weight : parseFloat(profile.poids);
  const firstWeight = weightLog.length ? weightLog[0].weight : parseFloat(profile.poids);
  const weightDiff = (lastWeight - firstWeight).toFixed(1);

  const sendAi = async () => {
    if (!aiInput.trim() || aiLoading) return;
    if (!isPremium) { setShowPaywall(true); return; }
    const userMsg = { role: "user", content: aiInput };
    const hist = [...messages, userMsg];
    setMessages(hist); setAiInput(""); setAiLoading(true);
    try {
      if (!ANTHROPIC_KEY) throw new Error("Clé API Anthropic non configurée.");
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: anthropicHeaders,
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1000,
          system: `Tu es un coach sportif expert. L'utilisateur: ${profile.prenom}, ${profile.age} ans, ${profile.poids}kg, ${profile.taille}cm, niveau ${profile.niveau}, objectif: ${profile.objectif}. Réponds en français, concis et motivant.`,
          messages: hist,
        }),
      });
      const d = await res.json();
      const aiText = d?.content?.[0]?.text || "Réponse invalide de l'IA.";
      setMessages([...hist, { role: "assistant", content: aiText }]);
    } catch (err) {
      setMessages([...hist, { role: "assistant", content: err?.message || "Erreur de connexion. Réessaie." }]);
    }
    setAiLoading(false);
  };

  const generateAiProgram = async () => {
    if (!isPremium) { setShowPaywall(true); return; }
    setProgLoading(true);
    try {
      if (!ANTHROPIC_KEY) throw new Error("Clé API Anthropic non configurée.");
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: anthropicHeaders,
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 1200,
          system: `Coach sportif expert. Génère un programme en JSON uniquement, sans texte ni backticks. Format: {"title":string,"days":[{"day":string,"exercises":[{"name":string,"reps":string}]}]}`,
          messages: [{ role: "user", content: `Programme pour: ${profile.prenom}, ${profile.age} ans, ${profile.poids}kg, niveau ${profile.niveau}, objectif ${profile.objectif}. 5-6 jours, progressif, sans focus musculaire.` }],
        }),
      });
      const d = await res.json();
      const rawText = d?.content?.[0]?.text?.trim();
      if (!rawText) throw new Error("Réponse IA vide ou invalide.");
      try {
        setAiProgram(JSON.parse(rawText));
      } catch (jsonError) {
        throw new Error(`Impossible de parser la réponse IA: ${jsonError.message}`);
      }
    } catch (err) {
      setAiProgram({ title: err?.message || "Erreur de génération", days: [] });
    }
    setProgLoading(false);
  };

  const tabs = [
    { id: "dashboard", label: "🏠", title: "Accueil" },
    { id: "workout", label: "💪", title: "Séances" },
    { id: "program", label: "📋", title: "Programme" },
    { id: "progress", label: "📈", title: "Progression" },
    { id: "coach", label: "🤖", title: "Coach" },
    { id: "profile", label: "👤", title: "Profil" },
  ];

  return (
    <div style={{ fontFamily: "'Bebas Neue', Impact, sans-serif", background: C.bg, minHeight: "100vh", color: C.text, maxWidth: 480, margin: "0 auto", paddingBottom: 90 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        .df { font-family:'DM Sans',sans-serif; }
        input { font-family:'DM Sans',sans-serif; }
        ::-webkit-scrollbar { width:3px; }
        ::-webkit-scrollbar-thumb { background:#2a2a2a; border-radius:2px; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        .fi { animation:fadeIn .28s ease forwards; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .pu { animation:pulse 1.4s infinite; }
        button { transition:all .15s; }
        button:active { transform:scale(.97); }
      `}</style>

      {/* Header */}
      <div style={{ padding: "18px 20px 10px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}` }}>
        <div>
          <div style={{ fontSize: 26, letterSpacing: 2, color: C.accent }}>IRON<span style={{ color: C.text }}>AI</span></div>
          <div className="df" style={{ fontSize: 11, color: C.muted }}>Bienvenue, {profile.prenom} 👊</div>
        </div>
        <div className="df" style={{ fontSize: 11, fontWeight: 600, background: plan === "free" ? "#1a1a1a" : C.premium + "22", color: plan === "free" ? C.muted : C.premium, padding: "4px 10px", borderRadius: 20, border: `1px solid ${plan === "free" ? C.border : C.premium + "55"}` }}>
          {PLANS.find(p => p.id === plan).name.toUpperCase()}
        </div>
      </div>

      <div style={{ padding: 18 }}>
        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <div className="fi">
            <div style={{ fontSize: 30, letterSpacing: 1, marginBottom: 4 }}>
              SALUT,<br /><span style={{ color: C.accent }}>{profile.prenom.toUpperCase()} 💪</span>
            </div>
            <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 22 }}>{profile.niveau} · {profile.objectif}</div>

            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16, marginBottom: 14 }}>
              <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 12 }}>MON PROFIL</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[{ label: "Âge", value: `${profile.age} ans` }, { label: "Poids", value: `${lastWeight} kg` }, { label: "Taille", value: `${profile.taille} cm` }].map((s, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 18, color: C.accent }}>{s.value}</div>
                    <div className="df" style={{ fontSize: 11, color: C.muted }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {[
                { label: "Séances", value: sessions.length, icon: "🏋️" },
                { label: "Séries totales", value: totalSets, icon: "🔥" },
                { label: "Poids actuel", value: `${lastWeight} kg`, icon: "⚖️" },
                { label: "Évolution", value: `${parseFloat(weightDiff) > 0 ? "+" : ""}${weightDiff} kg`, icon: "📈" },
              ].map((s, i) => (
                <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
                  <div style={{ fontSize: 22, color: C.accent }}>{s.value}</div>
                  <div className="df" style={{ fontSize: 11, color: C.muted }}>{s.label}</div>
                </div>
              ))}
            </div>

            {sessions.length === 0 ? (
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, textAlign: "center" }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🏁</div>
                <div style={{ fontSize: 18, marginBottom: 6 }}>PRÊT À COMMENCER ?</div>
                <div className="df" style={{ fontSize: 13, color: C.muted, marginBottom: 18 }}>Enregistre ta première séance !</div>
                <button onClick={() => { setTab("workout"); setShowAddSession(true); }} style={btnPrimary()}>+ MA PREMIÈRE SÉANCE</button>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>DERNIÈRE SÉANCE</div>
                <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 14 }}>
                  <div className="df" style={{ fontWeight: 600 }}>{sessions[sessions.length - 1].name}</div>
                  <div className="df" style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{sessions[sessions.length - 1].date} · {sessions[sessions.length - 1].exercises.length} exercice(s)</div>
                </div>
                <button onClick={() => { setTab("workout"); setShowAddSession(true); }} style={btnPrimary()}>+ NOUVELLE SÉANCE</button>
              </>
            )}
          </div>
        )}

        {/* ── SÉANCES ── */}
        {tab === "profile" && (
          <div className="fi">
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 12 }}>MON <span style={{ color: C.accent }}>PROFIL</span></div>
            <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 20 }}>Gère tes informations personnelles et ton plan.</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: 12, marginBottom: 16 }}>
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>Informations</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Prénom</div>
                    <div style={{ fontSize: 18, color: C.text }}>{profile.prenom}</div>
                  </div>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Objectif</div>
                    <div style={{ fontSize: 18, color: C.text }}>{profile.objectif}</div>
                  </div>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Niveau</div>
                    <div style={{ fontSize: 18, color: C.text }}>{profile.niveau}</div>
                  </div>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Âge</div>
                    <div style={{ fontSize: 18, color: C.text }}>{profile.age} ans</div>
                  </div>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Poids</div>
                    <div style={{ fontSize: 18, color: C.text }}>{lastWeight} kg</div>
                  </div>
                  <div style={{ background: "#111", borderRadius: 14, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Taille</div>
                    <div style={{ fontSize: 18, color: C.text }}>{profile.taille} cm</div>
                  </div>
                </div>
              </div>
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>Mon plan</div>
                  <div style={{ fontSize: 22, color: C.text, marginBottom: 8 }}>{PLANS.find(p => p.id === plan)?.name}</div>
                  <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 18 }}>{plan === "elite" ? "IA + manuel disponibles" : "Version gratuite"}</div>
                </div>
                <div style={{ display: "grid", gap: 10 }}>
                  <button onClick={() => setTab("sub")} style={{ ...btnPrimary(), width: "100%" }}>OFFRES</button>
                  <button onClick={() => { setShowProfileEdit(true); setProfileDraft({ ...profile }); }} style={{ ...btnGhost(), width: "100%" }}>MODIFIER</button>
                </div>
              </div>
            </div>

            {showProfileEdit && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                <div style={{ background: C.card, borderRadius: "22px 22px 0 0", padding: 22, width: "100%", maxWidth: 480, maxHeight: "85vh", overflowY: "auto" }}>
                  <div style={{ fontSize: 20, letterSpacing: 1, marginBottom: 14 }}>MODIFIER <span style={{ color: C.accent }}>MON PROFIL</span></div>
                  <input value={profileDraft.prenom} onChange={e => setProfileDraft({ ...profileDraft, prenom: e.target.value })} placeholder="Prénom" style={iStyle({ marginBottom: 10 })} />
                  <input value={profileDraft.age} onChange={e => setProfileDraft({ ...profileDraft, age: e.target.value })} placeholder="Âge" type="number" style={iStyle({ marginBottom: 10 })} />
                  <input value={profileDraft.poids} onChange={e => setProfileDraft({ ...profileDraft, poids: e.target.value })} placeholder="Poids" type="number" style={iStyle({ marginBottom: 10 })} />
                  <input value={profileDraft.taille} onChange={e => setProfileDraft({ ...profileDraft, taille: e.target.value })} placeholder="Taille" type="number" style={iStyle({ marginBottom: 10 })} />
                  <select value={profileDraft.niveau} onChange={e => setProfileDraft({ ...profileDraft, niveau: e.target.value })} style={iStyle({ marginBottom: 10 })}>
                    <option>Débutant</option>
                    <option>Intermédiaire</option>
                    <option>Avancé</option>
                  </select>
                  <select value={profileDraft.objectif} onChange={e => setProfileDraft({ ...profileDraft, objectif: e.target.value })} style={iStyle({ marginBottom: 16 })}>
                    <option>Prise de masse</option>
                    <option>Perte de graisse</option>
                    <option>Force</option>
                    <option>Endurance</option>
                    <option>Remise en forme</option>
                  </select>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={() => setShowProfileEdit(false)} style={{ ...btnGhost(), flex: 1 }}>ANNULER</button>
                    <button onClick={() => {
                      if (!profileDraft.prenom) return;
                      const updatedProfile = { ...profileDraft };
                      if (profileDraft.poids !== profile.poids) {
                        setWeightLog([...weightLog, { date: new Date().toISOString().split("T")[0], weight: parseFloat(profileDraft.poids) }]);
                      }
                      setProfile(updatedProfile);
                      setShowProfileEdit(false);
                    }} style={{ ...btnPrimary(), flex: 2 }}>SAUVER</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {tab === "workout" && (
          <div className="fi">
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 18 }}>MES <span style={{ color: C.accent }}>SÉANCES</span></div>
            <button onClick={() => { setShowAddSession(true); setNewSession({ date: new Date().toISOString().split("T")[0], exercises: [] }); }} style={{ ...btnPrimary(), marginBottom: 18 }}>+ NOUVELLE SÉANCE</button>

            {sessions.length === 0 ? (
              <div className="df" style={{ textAlign: "center", color: C.muted, padding: "40px 0", fontSize: 14 }}>Aucune séance encore. Ajoutes-en une !</div>
            ) : (
              [...sessions].reverse().map((s, i) => (
                <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 17, letterSpacing: 1 }}>Séance</div>
                      <div className="df" style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{s.date}</div>
                    </div>
                    <div className="df" style={{ fontSize: 11, background: C.accent + "22", color: C.accent, padding: "3px 8px", borderRadius: 8 }}>
                      {s.exercises.reduce((a, e) => a + e.sets.length, 0)} séries
                    </div>
                  </div>
                  <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                    {s.exercises.map((e, j) => (
                      <div key={j} style={{ background: "#1a1a1a", border: `1px solid ${C.border}`, borderRadius: 12, padding: 10 }}>
                        <div className="df" style={{ justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                          <span>{e.name}</span>
                          <span style={{ color: C.accent }}>{e.sets?.length ?? 1} séries</span>
                        </div>
                        <div className="df" style={{ gap: 8, flexWrap: "wrap", fontSize: 12, color: C.muted }}>
                          {e.sets?.map((set, si) => (
                            <span key={si}>{set.reps || ""} reps · {set.weight || ""} kg</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}

            {/* Modal ajout séance */}
            {showAddSession && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ background: C.card, borderRadius: 22, padding: 22, width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
                  <div style={{ fontSize: 20, letterSpacing: 1, marginBottom: 14 }}>NOUVELLE <span style={{ color: C.accent }}>SÉANCE</span></div>
                  <input type="date" value={newSession.date} onChange={e => setNewSession({ ...newSession, date: e.target.value })} style={iStyle({ marginBottom: 16 })} />

                  <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>EXERCICES ({newSession.exercises.length})</div>

                  {newSession.exercises.map((ex, i) => (
                    <div key={i} style={{ background: "#161616", border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, marginBottom: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <div className="df" style={{ fontWeight: 600, fontSize: 13 }}>{ex.name}</div>
                        <button onClick={() => setNewSession({ ...newSession, exercises: newSession.exercises.filter((_, j) => j !== i) })} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontSize: 14 }}>✕</button>
                      </div>
                      <div className="df" style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>Reps · Poids (kg)</div>
                      {ex.sets.map((set, si) => (
                        <div key={si} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 6, marginBottom: 6, alignItems: "center" }}>
                          <input type="number" value={set.reps} onChange={e => { const exs = [...newSession.exercises]; exs[i].sets[si].reps = e.target.value; setNewSession({ ...newSession, exercises: exs }); }} placeholder="Reps" style={iStyle({ padding: "8px", textAlign: "center", fontSize: 13 })} />
                          <input type="number" value={set.weight} onChange={e => { const exs = [...newSession.exercises]; exs[i].sets[si].weight = e.target.value; setNewSession({ ...newSession, exercises: exs }); }} placeholder="Kg" style={iStyle({ padding: "8px", textAlign: "center", fontSize: 13 })} />
                          <button onClick={() => { const exs = [...newSession.exercises]; exs[i].sets = exs[i].sets.filter((_, j) => j !== si); setNewSession({ ...newSession, exercises: exs }); }} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13 }}>✕</button>
                        </div>
                      ))}
                      <button onClick={() => { const exs = [...newSession.exercises]; exs[i].sets.push({ reps: "", weight: "" }); setNewSession({ ...newSession, exercises: exs }); }} style={{ background: "none", border: `1px dashed ${C.border}`, borderRadius: 8, padding: "6px", width: "100%", color: C.muted, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans',sans-serif" }}>
                        + Ajouter une série
                      </button>
                    </div>
                  ))}

                  <button onClick={() => setShowExModal(true)} style={{ width: "100%", background: "transparent", color: C.accent, border: `2px dashed ${C.accent}44`, borderRadius: 12, padding: "12px", fontSize: 14, letterSpacing: 2, cursor: "pointer", fontFamily: "'Bebas Neue',Impact,sans-serif", marginBottom: 14 }}>
                    + AJOUTER UN EXERCICE
                  </button>

                  <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={() => setShowAddSession(false)} style={{ ...btnGhost(), flex: 1 }}>ANNULER</button>
                    <button onClick={() => {
                      if (newSession.exercises.length === 0) return;
                      setSessions([...sessions, { ...newSession, id: Date.now() }]);
                      setShowAddSession(false);
                    }} style={{ ...btnPrimary(), flex: 2 }}>ENREGISTRER</button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal choix exercice */}
            {showExModal && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.94)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                <div style={{ background: C.card, borderRadius: "22px 22px 0 0", padding: 22, width: "100%", maxWidth: 480, maxHeight: "70vh", overflowY: "auto" }}>
                  <div style={{ fontSize: 18, letterSpacing: 1, marginBottom: 12 }}>CHOISIR UN <span style={{ color: C.accent }}>EXERCICE</span></div>
                  <input value={exSearch} onChange={e => setExSearch(e.target.value)} placeholder="Rechercher ou taper un nom..." style={iStyle({ marginBottom: 12 })} autoFocus />
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {EXERCISE_LIST.filter(e => e.toLowerCase().includes(exSearch.toLowerCase())).map(ex => (
                      <button key={ex} onClick={() => { setNewSession({ ...newSession, exercises: [...newSession.exercises, { name: ex, sets: [{ reps: "", weight: "" }] }] }); setExSearch(""); setShowExModal(false); }} style={{ background: "#1a1a1a", border: `1px solid ${C.border}`, borderRadius: 10, padding: "11px 14px", color: C.text, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left" }}>
                        {ex}
                      </button>
                    ))}
                    {exSearch && !EXERCISE_LIST.find(e => e.toLowerCase() === exSearch.toLowerCase()) && (
                      <button onClick={() => { setNewSession({ ...newSession, exercises: [...newSession.exercises, { name: exSearch, sets: [{ reps: "", weight: "" }] }] }); setExSearch(""); setShowExModal(false); }} style={{ background: C.accent + "22", border: `1px solid ${C.accent}55`, borderRadius: 10, padding: "11px 14px", color: C.accent, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", textAlign: "left" }}>
                        + Ajouter "{exSearch}"
                      </button>
                    )}
                  </div>
                  <button onClick={() => setShowExModal(false)} style={{ ...btnGhost(), marginTop: 14 }}>FERMER</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PROGRAMME ── */}
        {tab === "program" && (
          <div className="fi">
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 6 }}>MON <span style={{ color: C.accent }}>PROGRAMME</span></div>
            <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 20 }}>{isPremium ? "IA + manuel" : "Crée ton programme manuellement"}</div>

            {isPremium && (
              <>
                <button onClick={generateAiProgram} disabled={progLoading} style={{ ...btnPrimary({ cursor: progLoading ? "not-allowed" : "pointer", background: progLoading ? C.muted : C.accent }), marginBottom: 12 }}>
                  {progLoading ? <span className="pu">⚙️ GÉNÉRATION...</span> : "⚡ GÉNÉRER AVEC L'IA"}
                </button>
                {aiProgram && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 18, color: C.accent, marginBottom: 12 }}>{aiProgram.title}</div>
                    {aiProgram.days?.map((d, i) => (
                      <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 10 }}>
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ fontSize: 17 }}>{d.day}</div>
                        </div>
                        {d.exercises?.map((ex, j) => (
                          <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderTop: `1px solid ${C.border}` }}>
                            <div className="df" style={{ fontSize: 13, fontWeight: 500 }}>{ex.name}</div>
                            <div className="df" style={{ fontSize: 12, color: C.muted }}>{ex.reps ? `${ex.reps} reps` : `${ex.sets}×${ex.reps} · ${ex.rest}`}</div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ borderTop: `1px solid ${C.border}`, marginBottom: 16 }} />
              </>
            )}

            <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>{isPremium ? "PROGRAMME MANUEL" : "MON PROGRAMME"}</div>

            {manualProgram.days.length === 0 && (
              <div className="df" style={{ textAlign: "center", color: C.muted, padding: "24px 0", fontSize: 13 }}>Aucun jour ajouté. Crée ta première journée !</div>
            )}

            {manualProgram.days.map((day, i) => (
              <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 17 }}>{day.date}</div>
                    <div className="df" style={{ fontSize: 11, color: C.accent }}>{day.focus}</div>
                  </div>
                  <button onClick={() => setManualProgram({ ...manualProgram, days: manualProgram.days.filter((_, j) => j !== i) })} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontSize: 15 }}>✕</button>
                </div>
                {day.exercises.map((ex, j) => (
                  <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderTop: `1px solid ${C.border}` }}>
                    <div className="df" style={{ fontSize: 13 }}>{ex.name}</div>
                    <div className="df" style={{ fontSize: 12, color: C.muted }}>{ex.reps ? `${ex.reps} reps` : `${ex.sets}×${ex.reps} · ${ex.rest}`}</div>
                  </div>
                ))}
              </div>
            ))}

            <button onClick={() => setShowAddDay(true)} style={{ width: "100%", background: "transparent", color: C.accent, border: `2px dashed ${C.accent}44`, borderRadius: 12, padding: "13px", fontSize: 14, letterSpacing: 2, cursor: "pointer", fontFamily: "'Bebas Neue',Impact,sans-serif" }}>
              + AJOUTER UN JOUR
            </button>

            {showAddDay && (
              <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ background: C.card, borderRadius: 22, padding: 22, width: "100%", maxWidth: 480, maxHeight: "85vh", overflowY: "auto" }}>
                  <div style={{ fontSize: 20, letterSpacing: 1, marginBottom: 14 }}>NOUVEAU <span style={{ color: C.accent }}>JOUR</span></div>
                  <input type="date" value={newDay.date} onChange={e => setNewDay({ ...newDay, date: e.target.value })} style={iStyle({ marginBottom: 10 })} />
                  <input value={newDay.focus} onChange={e => setNewDay({ ...newDay, focus: e.target.value })} placeholder="Focus musculaire (ex: Poitrine, Dos)" style={iStyle({ marginBottom: 16 })} />

                  <div style={{ fontSize: 14, letterSpacing: 1, marginBottom: 10 }}>EXERCICES</div>
                  {newDay.exercises.map((ex, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1a1a1a", borderRadius: 10, padding: "10px 12px", marginBottom: 6 }}>
                      <div className="df" style={{ fontSize: 13 }}>{ex.name}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div className="df" style={{ fontSize: 11, color: C.muted }}>{ex.reps ? `${ex.reps} reps` : `${ex.sets}×${ex.reps} · ${ex.rest}`}</div>
                        <button onClick={() => setNewDay({ ...newDay, exercises: newDay.exercises.filter((_, j) => j !== i) })} style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontSize: 13 }}>✕</button>
                      </div>
                    </div>
                  ))}

                  <div style={{ background: "#1a1a1a", borderRadius: 12, padding: 12, marginBottom: 14 }}>
                    <input value={newExLine.name} onChange={e => setNewExLine({ ...newExLine, name: e.target.value })} placeholder="Nom de l'exercice" style={iStyle({ marginBottom: 8, background: "#111" })} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8, marginBottom: 8 }}>
                      <input value={newExLine.reps} onChange={e => setNewExLine({ ...newExLine, reps: e.target.value })} placeholder="Répétitions" style={iStyle({ padding: "8px", textAlign: "center", fontSize: 12, background: "#111" })} />
                    </div>
                    <button onClick={() => { if (!newExLine.name) return; setNewDay({ ...newDay, exercises: [...newDay.exercises, { ...newExLine }] }); setNewExLine({ name: "", reps: "10" }); }} style={{ width: "100%", background: "#222", color: C.accent, border: `1px solid ${C.accent}44`, borderRadius: 8, padding: "9px", fontSize: 13, cursor: "pointer", fontFamily: "'Bebas Neue',Impact,sans-serif", letterSpacing: 1 }}>
                      + AJOUTER CET EXERCICE
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: 10 }}>
                    <button onClick={() => { setShowAddDay(false); setNewDay({ day: "", date: new Date().toISOString().split("T")[0], focus: "", exercises: [] }); }} style={{ ...btnGhost(), flex: 1 }}>ANNULER</button>
                    <button onClick={() => { if (!newDay.date) return; setManualProgram({ ...manualProgram, days: [...manualProgram.days, { ...newDay }] }); setNewDay({ date: new Date().toISOString().split("T")[0], focus: "", exercises: [] }); setShowAddDay(false); }} style={{ ...btnPrimary(), flex: 2 }}>ENREGISTRER</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PROGRESSION ── */}
        {tab === "progress" && (
          <div className="fi">
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 20 }}>MA <span style={{ color: C.accent }}>PROGRESSION</span></div>

            {weightLog.length > 1 && (
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 14 }}>ÉVOLUTION DU POIDS</div>
                <svg viewBox="0 0 320 90" width="100%" style={{ overflow: "visible" }}>
                  {(() => {
                    const ws = weightLog.map(w => w.weight);
                    const min = Math.min(...ws) - 1, max = Math.max(...ws) + 1;
                    const pts = weightLog.map((w, i) => {
                      const x = (i / (weightLog.length - 1)) * 300 + 10;
                      const y = 80 - ((w.weight - min) / (max - min)) * 70;
                      return `${x},${y}`;
                    }).join(" ");
                    return (
                      <>
                        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.accent} stopOpacity=".2" /><stop offset="100%" stopColor={C.accent} stopOpacity="0" /></linearGradient></defs>
                        <polygon points={`10,80 ${pts} ${(weightLog.length - 1) / (weightLog.length - 1) * 300 + 10},80`} fill="url(#g)" />
                        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                        {weightLog.map((w, i) => { const x = (i / (weightLog.length - 1)) * 300 + 10; const y = 80 - ((w.weight - min) / (max - min)) * 70; return <circle key={i} cx={x} cy={y} r="4" fill={C.accent} />; })}
                      </>
                    );
                  })()}
                </svg>
              </div>
            )}

            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 12 }}>ENREGISTRER MON POIDS</div>
              <div style={{ display: "flex", gap: 10 }}>
                <input type="number" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder={`Actuel: ${lastWeight} kg`} style={iStyle({ flex: 1 })} />
                <button onClick={() => { if (!newWeight) return; setWeightLog([...weightLog, { date: new Date().toISOString().split("T")[0], weight: parseFloat(newWeight) }]); setNewWeight(""); }} style={{ ...btnPrimary({ width: "auto", padding: "12px 20px" }) }}>OK</button>
              </div>
            </div>

            <div style={{ fontSize: 15, letterSpacing: 1, marginBottom: 10 }}>HISTORIQUE</div>
            {weightLog.length === 0 ? (
              <div className="df" style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Aucune entrée encore</div>
            ) : (
              [...weightLog].reverse().map((w, i) => (
                <div key={i} className="df" style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13 }}>
                  <span style={{ color: C.muted }}>{w.date}</span>
                  <span style={{ color: C.accent, fontWeight: 600 }}>{w.weight} kg</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── COACH IA ── */}
        {tab === "coach" && (
          <div className="fi" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 160px)" }}>
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 4 }}>COACH <span style={{ color: C.accent }}>IA</span></div>
            <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>
              {isPremium ? <span style={{ color: C.success }}>✓ Actif · Propulsé par Claude</span> : <span style={{ color: C.danger }}>🔒 Réservé au plan Élite</span>}
            </div>

            {!isPremium ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>🤖</div>
                <div style={{ fontSize: 22, letterSpacing: 1, marginBottom: 8 }}>TON COACH <span style={{ color: C.accent }}>PERSONNEL</span></div>
                <div className="df" style={{ fontSize: 13, color: C.muted, marginBottom: 22, maxWidth: 270 }}>Conseils sur mesure, programmes IA, nutrition… tout adapté à ton profil.</div>
                <button onClick={() => setTab("sub")} style={{ ...btnPrimary({ width: "auto", padding: "13px 28px" }) }}>DÉBLOQUER LE COACH</button>
              </div>
            ) : (
              <>
                {messages.length === 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="df" style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>Suggestions :</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {["Crée mon programme", "Conseils nutrition", "Comment progresser ?", "Technique squat"].map(s => (
                        <button key={s} onClick={() => setAiInput(s)} style={{ background: "#1a1a1a", color: C.muted, border: `1px solid ${C.border}`, borderRadius: 20, padding: "5px 11px", fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>{s}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ flex: 1, overflowY: "auto", marginBottom: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                  {messages.map((m, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                      <div className="df" style={{ maxWidth: "82%", background: m.role === "user" ? C.accent : C.card, color: m.role === "user" ? "#000" : C.text, borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "10px 13px", fontSize: 13, lineHeight: 1.5, border: m.role === "assistant" ? `1px solid ${C.border}` : "none", whiteSpace: "pre-wrap" }}>
                        {m.content}
                      </div>
                    </div>
                  ))}
                  {aiLoading && <div style={{ display: "flex" }}><div className="df pu" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "16px 16px 16px 4px", padding: "10px 14px", fontSize: 13, color: C.muted }}>● ● ●</div></div>}
                  <div ref={chatEnd} />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <input value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendAi()} placeholder="Pose ta question..." style={iStyle({ flex: 1 })} />
                  <button onClick={sendAi} disabled={aiLoading} style={{ background: C.accent, color: "#000", border: "none", borderRadius: 12, padding: "12px 16px", fontSize: 17, cursor: "pointer" }}>➤</button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── OFFRES ── */}
        {tab === "sub" && (
          <div className="fi">
            <div style={{ fontSize: 26, letterSpacing: 1, marginBottom: 4 }}>NOS <span style={{ color: C.accent }}>OFFRES</span></div>
            <div className="df" style={{ fontSize: 12, color: C.muted, marginBottom: 22 }}>Débloque tout le potentiel de IRONAI</div>
            {PLANS.map(p => (
              <div key={p.id} onClick={() => setPlan(p.id)} style={{ background: plan === p.id ? p.color + "12" : C.card, border: `2px solid ${plan === p.id ? p.color : C.border}`, borderRadius: 18, padding: 18, marginBottom: 12, cursor: "pointer", transition: "all .2s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 22, color: p.color, letterSpacing: 1 }}>{p.name.toUpperCase()}</div>
                    <div className="df" style={{ fontSize: 12, color: C.muted }}>{p.price === 0 ? "Gratuit pour toujours" : `${p.price}€ / mois`}</div>
                  </div>
                  <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${p.color}`, background: plan === p.id ? p.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#000" }}>
                    {plan === p.id && "✓"}
                  </div>
                </div>
                {p.features.map((f, i) => (
                  <div key={i} className="df" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, fontSize: 13 }}>
                    <span style={{ color: p.color, fontSize: 9 }}>●</span>
                    <span style={{ color: plan === p.id ? C.text : C.muted }}>{f}</span>
                  </div>
                ))}
                {plan !== p.id && p.price > 0 && (
                  <button style={{ background: p.color, color: "#000", border: "none", borderRadius: 10, padding: "11px", width: "100%", fontSize: 14, cursor: "pointer", fontFamily: "'Bebas Neue',Impact,sans-serif", letterSpacing: 1, marginTop: 10 }}>
                    CHOISIR {p.name.toUpperCase()}
                  </button>
                )}
                {plan === p.id && <div className="df" style={{ textAlign: "center", marginTop: 10, fontSize: 12, color: p.color, fontWeight: 600 }}>✓ Plan actuel</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Paywall */}
      {showPaywall && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: C.card, border: `1px solid ${C.accent}44`, borderRadius: 22, padding: 26, textAlign: "center", maxWidth: 320 }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>⚡</div>
            <div style={{ fontSize: 22, letterSpacing: 1, marginBottom: 8 }}>FONCTIONNALITÉ <span style={{ color: C.accent }}>ÉLITE</span></div>
            <div className="df" style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Passe au plan Élite pour accéder au coach IA</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowPaywall(false)} style={{ ...btnGhost(), flex: 1 }}>RETOUR</button>
              <button onClick={() => { setShowPaywall(false); setTab("sub"); }} style={{ ...btnPrimary(), flex: 2 }}>VOIR LES OFFRES</button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: C.card, borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-around", padding: "8px 0 14px" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, background: "none", border: "none", cursor: "pointer", padding: "5px 8px" }}>
            <span style={{ fontSize: 19 }}>{t.label}</span>
            {tab === t.id && <div style={{ width: 3, height: 3, borderRadius: "50%", background: C.accent }} />}
          </button>
        ))}
      </div>
    </div>
  );
}