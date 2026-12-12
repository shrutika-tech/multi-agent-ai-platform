import React from "react"

function ModeIllustration({ mode = "Auto" }) {
  const theme = "#e6e6ee"
  if (mode === "Chat") return <svg className="mode-illustration chat-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><path d="M24 20c0-6 5-10 11-10h34c6 0 11 4 11 10v17c0 6-5 10-11 10H48l-12 9 2-9h-3c-6 0-11-4-11-10z" fill="none" stroke="currentColor" /><circle cx="43" cy="29" r="3" fill="currentColor" /><circle cx="54" cy="29" r="3" fill="currentColor" /><circle cx="65" cy="29" r="3" fill="currentColor" /><path d="M68 48h15c6 0 11 4 11 10v3l-8-3H72c-6 0-10-4-10-9" fill="none" stroke="currentColor" opacity=".65" /></svg>
  if (mode === "Coding") return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><rect x="18" y="14" width="84" height="46" rx="8" fill="none" stroke="currentColor" /><path d="M30 29l8 7-8 7M45 45h18" /><circle cx="82" cy="45" r="3" className="illustration-cursor" /></svg>
  if (mode === "PDF") return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><path d="M34 14h42l12 12v36H34z" fill="none" stroke="currentColor" /><path d="M76 14v14h12M45 39h31M45 48h25" /></svg>
  if (mode === "PPT") return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><rect x="20" y="20" width="70" height="40" rx="5" fill="none" stroke="currentColor" transform="rotate(-8 55 40)" /><rect x="30" y="14" width="70" height="40" rx="5" fill="none" stroke="currentColor" /><path d="M43 29h42M43 37h27" /></svg>
  if (mode === "Vision") return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><circle cx="60" cy="36" r="25" fill="none" stroke="currentColor" /><circle cx="60" cy="36" r="12" fill="none" stroke="currentColor" className="illustration-pulse" /><path d="M60 11v13M60 48v13M35 36H22M85 36h13" /></svg>
  if (mode === "Search") return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><circle cx="54" cy="36" r="24" fill="none" stroke="currentColor" /><circle cx="54" cy="36" r="13" fill="none" stroke="currentColor" /><path d="M54 12v48M30 36h48M72 53l18 10" /><circle cx="76" cy="22" r="3" fill="currentColor" className="illustration-dot" /></svg>
  return <svg className="mode-illustration" viewBox="0 0 120 72" style={{ "--illustration": theme }}><circle cx="60" cy="36" r="10" fill="currentColor" /><circle cx="60" cy="36" r="25" fill="none" stroke="currentColor" strokeDasharray="4 5" className="illustration-orbit" /><circle cx="35" cy="25" r="5" fill="currentColor" /><circle cx="85" cy="48" r="5" fill="currentColor" /></svg>
}

export default ModeIllustration
