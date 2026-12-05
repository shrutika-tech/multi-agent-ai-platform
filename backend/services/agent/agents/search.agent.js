import { checkAgentLimit } from "../config/agentLimit.js"
import { searchTool } from "../config/tavily.js"
import { deductCredits } from "../utils/deductCredits.js"

const stopWords = new Set(["latest", "top", "with", "from", "that", "this", "have", "into", "about", "their", "they", "what", "when", "where", "which", "the", "and", "for", "are", "was", "were", "has", "its", "india", "indian", "sources"])

const getResults = (response) => Array.isArray(response?.results) ? response.results : []

const filterRelevantResults = (results, query) => {
    const terms = [...new Set(String(query).toLowerCase().match(/[a-z0-9]{4,}/g) || [])].filter((term) => !stopWords.has(term))
    if (terms.length === 0) return results
    const minimumHits = Math.min(2, terms.length)
    return results.filter((item) => {
        const text = `${item.title || ""} ${item.content || item.rawContent || item.raw_content || ""}`.toLowerCase()
        return terms.filter((term) => text.includes(term)).length >= minimumHits
    })
}

export const searchAgent = async (state) => {
    try {
        await checkAgentLimit(state.userId, "search")
        const originalQuery = String(state.prompt || "").trim()
        let results = await searchTool.invoke({ query: originalQuery })
        let matches = filterRelevantResults(getResults(results), originalQuery)
        if (matches.length === 0) {
            const isIndiaEvSearch = /\b(india|indian)\b/i.test(originalQuery) && /\b(electric vehicle|electric car|evs?)\b/i.test(originalQuery)
            const refinedQuery = isIndiaEvSearch
                ? `${originalQuery} electric car sales registrations top-selling models reliable sources`
                : `${originalQuery} authoritative sources recent data`
            results = await searchTool.invoke({ query: refinedQuery })
            matches = filterRelevantResults(getResults(results), originalQuery)
        }
        if (matches.length === 0) {
            throw new Error("Search returned pages that do not match the requested topic. Try a more specific search.")
        }
        await deductCredits(state.userId, "search")
        return {
            ...state,
            searchResults: { ...results, results: matches },
            images: results?.images || []
        }
    } catch (error) {
        console.log(error)
        return {
            ...state,
            searchResults: [],
            images: [],
            aiResponse: error?.data?.message || `Search failed: ${error?.message || "unknown error"}`
        }
    }
}
