export const parseJsonResponse = (content) => {
    const text = typeof content === "string"
        ? content
        : Array.isArray(content)
            ? content.map((part) => part?.text || "").join("")
            : ""
    const cleaned = text
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
    const start = cleaned.indexOf("{")
    const end = cleaned.lastIndexOf("}")
    const candidate = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned
    try {
        return JSON.parse(candidate)
    } catch (error) {
        // Some coding models put literal newlines or tabs inside JSON strings.
        // Escape only control characters that occur while inside a quoted value.
        let repaired = ""
        let insideString = false
        let escaped = false
        for (const character of candidate) {
            if (escaped) {
                repaired += character
                escaped = false
                continue
            }
            if (character === "\\") {
                repaired += character
                escaped = true
                continue
            }
            if (character === '"') {
                insideString = !insideString
                repaired += character
                continue
            }
            if (insideString && character === "\n") repaired += "\\n"
            else if (insideString && character === "\r") repaired += "\\r"
            else if (insideString && character === "\t") repaired += "\\t"
            else repaired += character
        }
        return JSON.parse(repaired)
    }
}
