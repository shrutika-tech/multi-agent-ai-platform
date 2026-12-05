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
    return JSON.parse(start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned)
}
