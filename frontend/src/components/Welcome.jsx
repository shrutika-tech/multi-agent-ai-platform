import React, { useMemo } from "react"
import { WELCOME } from "../welcome"
import { MODE_THEMES } from "./ModeBackground"
import ModeIllustration from "./ModeIllustration"

export default function Welcome({ user, agent, onPick }) {
  const mode = agent?.label || agent?.id || "Auto"
  const content = WELCOME[mode] || WELCOME.Auto
  const line = useMemo(() => content.lines[Math.floor(Math.random() * content.lines.length)], [mode])
  const greeting = useMemo(() => {
    const now = new Date()
    const hour = now.getHours()
    const candidates = [...WELCOME.greetings.always]
    if (hour >= 22 || hour < 5) candidates.push(...WELCOME.greetings.lateNight)
    if (hour >= 5 && hour < 9) candidates.push(...WELCOME.greetings.earlyMorning)
    if (hour >= 13 && hour < 16) candidates.push(...WELCOME.greetings.afternoonSlump)
    const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(now)
    const dayLine = WELCOME.weekdays[weekday] || (["Saturday", "Sunday"].includes(weekday) ? WELCOME.weekdays.Weekend : null)
    if (dayLine) candidates.push(dayLine)
    let previous = ""
    try { previous = sessionStorage.getItem("orbit_last_welcome_greeting") || "" } catch {}
    const fresh = candidates.filter((candidate) => candidate !== previous)
    const selected = (fresh.length ? fresh : candidates)[Math.floor(Math.random() * (fresh.length || candidates.length))]
    const firstName = user?.name?.trim().split(/\s+/)[0] || ""
    const rendered = selected.replace(/,?\s*\{name\}/g, firstName ? (selected.includes(", {name}") ? ", " + firstName : " " + firstName) : "").replace(/\s+([?.!,])/g, "$1").trim()
    try { sessionStorage.setItem("orbit_last_welcome_greeting", selected) } catch {}
    return rendered
    }, [user?.name])
  const accent = MODE_THEMES[mode]?.accent || MODE_THEMES.Auto.accent

  return (
    <section className={`welcome ${mode === "Auto" ? "welcome-auto" : "welcome-agent"}`} style={{ "--welcome-accent": accent }} aria-labelledby="welcome-title">
      {mode !== "Auto" && <ModeIllustration mode={mode} />}
      {mode === "Auto" ? <><h1 id="welcome-title">{greeting}</h1><p className="welcome-subline" key={mode}>{line}</p></> : <><h1 id="welcome-title">{mode} agent</h1><p className="welcome-subline" key={mode}>{line}</p></>}
      {mode !== "Auto" && <div className="welcome-prompts" aria-label={mode + " prompt suggestions"}>
        {content.prompts.map((prompt) => <button className="welcome-chip" key={prompt} type="button" onClick={() => onPick(prompt)}><span className="welcome-chip-dot" aria-hidden="true" /><span>{prompt}</span></button>)}
      </div>}
    </section>
  )
}

