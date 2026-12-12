import React, { useEffect, useState } from "react"

export const MODE_THEMES = {
  Auto: { accent: "#9a6b91", accent2: "#76556f", glow: "rgba(154,107,145,.14)", pattern: "orbit" },
  Chat: { accent: "#526ea8", accent2: "#3d567f", glow: "rgba(82,110,168,.14)", pattern: "bubbles" },
  Coding: { accent: "#2f6f66", accent2: "#244f4b", glow: "rgba(47,111,102,.11)", pattern: "grid" },
  PDF: { accent: "#8a6a3f", accent2: "#634c32", glow: "rgba(138,106,63,.11)", pattern: "diagonal" },
  PPT: { accent: "#7a4468", accent2: "#58344f", glow: "rgba(122,68,104,.11)", pattern: "slides" },
  Vision: { accent: "#5f7340", accent2: "#485732", glow: "rgba(95,115,64,.11)", pattern: "iris" },
  Search: { accent: "#2f7060", accent2: "#255347", glow: "rgba(47,112,96,.11)", pattern: "scanlines" }
}

function ModeBackground({ mode = "Auto" }) {
  const theme = MODE_THEMES[mode] || MODE_THEMES.Auto
  const [spotlight, setSpotlight] = useState({ x: "50%", y: "20%" })

  useEffect(() => {
    let frame = 0
    const move = (event) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setSpotlight({ x: `${event.clientX}px`, y: `${event.clientY}px` }))
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move) }
  }, [])

  return <div aria-hidden="true" className={`mode-atmosphere pattern-${theme.pattern}`} style={{ "--accent": theme.accent, "--accent-2": theme.accent2, "--glow": theme.glow, "--spot-x": spotlight.x, "--spot-y": spotlight.y }}>
    <div className="mode-noise" />
    <div className="mode-blob mode-blob-one" />
    <div className="mode-blob mode-blob-two" />
    <div className="mode-spotlight" />
  </div>
}

export default ModeBackground
