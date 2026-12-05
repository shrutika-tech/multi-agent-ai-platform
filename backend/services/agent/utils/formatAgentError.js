export const formatAgentError = (error, feature) => {
    if (error?.name === "AccessDenied" || error?.Code === "AccessDenied") {
        return `AWS blocked ${feature} file storage. Give the backend IAM user s3:PutObject and s3:GetObject access to the configured bucket, then try again.`
    }

    const providerMessage=error?.response?.data?.error?.message || error?.response?.data?.message || error?.data?.message
    const quotaText=String(providerMessage || error?.message || "").toLowerCase()
    if ((quotaText.includes("quota exceeded") || quotaText.includes("free_tier") || quotaText.includes("limit: 0") || quotaText.includes("no quota")) && feature.toLowerCase().includes("image")) {
        return "Image generation is unavailable because this Google API key has no image quota. Enable billing for the Google AI Studio project linked to GOOGLE_API_KEY, or configure a different image provider."
    }
    return `${feature} failed: ${providerMessage || error?.message || "unknown error"}`
}
