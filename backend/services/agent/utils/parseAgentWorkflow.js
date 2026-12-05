const HEADER = /^[\t ]*(search|chat|ppt|powerpoint|pdf|image|vision|coding|code)[\t ]+agent[\t ]*:[\t ]*/gim

const canonicalName = (name) => {
  const value = name.toLowerCase()
  if (value === "powerpoint") return "ppt"
  if (value === "vision" || value === "image") return "image"
  if (value === "code") return "coding"
  return value
}

export const parseAgentWorkflow = (prompt) => {
  const input = String(prompt || "")
  const matches = [...input.matchAll(HEADER)]
  if (matches.length < 2) return null

  const sections = {}
  const order = []
  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index]
    const name = canonicalName(match[1])
    const start = match.index + match[0].length
    const end = matches[index + 1]?.index ?? input.length
    const body = input.slice(start, end).trim().replace(/<paste here>/gi, "").trim()
    if (!body) continue
    if (!sections[name]) order.push(name)
    sections[name] = sections[name] ? `${sections[name]}\n${body}` : body
  }

  if (order.length < 2) return null

  const chatInstructions = sections.chat || "Summarise the search results into 5 key points."
  const pointCount = Number(chatInstructions.match(/\b(\d+)\s+key\s+points?\b/i)?.[1]) || 5
  const slideCount = Number(sections.ppt?.match(/\b(\d+)\s*[- ]?\s*slides?\b/i)?.[1]) || null

  return {
    order,
    sections,
    pointCount: Math.min(Math.max(pointCount, 1), 12),
    slideCount: slideCount ? Math.min(Math.max(slideCount, 3), 20) : null,
    pdfOnePage: /\bone[- ]page\b/i.test(sections.pdf || ""),
  }
}
