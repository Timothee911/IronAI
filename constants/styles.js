import { C } from "./colors";

export const iStyle = (extra = {}) => ({
  width: "100%", background: "#1a1a1a", border: `1px solid ${C.border}`,
  borderRadius: 10, padding: "12px 14px", color: C.text, fontSize: 14,
  outline: "none", fontFamily: "'DM Sans', sans-serif", ...extra,
});

export const btnPrimary = (extra = {}) => ({
  background: C.accent, color: "#000", border: "none", borderRadius: 12,
  padding: "13px", fontSize: 15, cursor: "pointer",
  fontFamily: "'Bebas Neue', Impact, sans-serif", letterSpacing: 1.5, width: "100%", ...extra,
});

export const btnGhost = (extra = {}) => ({
  background: "#1a1a1a", color: C.muted, border: `1px solid ${C.border}`,
  borderRadius: 12, padding: "13px", fontSize: 15, cursor: "pointer",
  fontFamily: "'Bebas Neue', Impact, sans-serif", letterSpacing: 1.5, width: "100%", ...extra,
});
