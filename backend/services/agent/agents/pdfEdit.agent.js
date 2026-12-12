import fs from "fs"
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

export const pdfEdit = async (state) => {
  try {
    await checkAgentLimit(state.userId, "pdf")
    const source = await PDFDocument.load(fs.readFileSync(state.file.path))
    const output = await PDFDocument.create()
    const font = await output.embedFont(StandardFonts.Helvetica)
    const prompt = String(state.prompt || "")
    const marginMatch = prompt.match(/(\d+(?:\.\d+)?)\s*(?:inch|inches|in|cm|mm)\b/i)
    const value = marginMatch ? Number(marginMatch[1]) : 1
    const unit = marginMatch?.[0].toLowerCase() || "inch"
    const margin = unit.includes("mm") ? value * 2.83465 : unit.includes("cm") ? value * 28.3465 : value * 72
    const addPageNumbers = /page\s*number|numbered\s*pages|page\s*count/i.test(prompt)
    const addHeader = /header/i.test(prompt)
    const addFooter = /footer/i.test(prompt)
    const addBorder = /border|outline|frame/i.test(prompt)
    const sourcePages = source.getPages()

    for (let index = 0; index < sourcePages.length; index++) {
      const oldPage = sourcePages[index]
      const { width, height } = oldPage.getSize()
      const page = output.addPage([width + margin * 2, height + margin * 2])
      const embedded = await output.embedPage(oldPage)
      page.drawPage(embedded, { x: margin, y: margin, width, height })
      if (addBorder) {
        page.drawRectangle({
          x: margin / 2,
          y: margin / 2,
          width: width + margin,
          height: height + margin,
          borderColor: rgb(0.18, 0.20, 0.25),
          borderWidth: 1.2,
        })
      }
      if (addHeader) page.drawText("CortexAI Document", { x: margin, y: height + margin - 24, size: 9, font, color: rgb(0.35, 0.38, 0.45) })
      if (addFooter) page.drawText("Edited with CortexAI", { x: margin, y: 18, size: 8, font, color: rgb(0.45, 0.48, 0.55) })
      if (addPageNumbers) page.drawText(`Page ${index + 1} of ${sourcePages.length}`, { x: width + margin - 90, y: 18, size: 8, font, color: rgb(0.45, 0.48, 0.55) })
    }

    const buffer = await output.save()
    const filename = `edited-pdf-${Date.now()}.pdf`
    await uploadToS3(filename, Buffer.from(buffer), "application/pdf")
    const downloadUrl = await getFromS3(filename, 60 * 60)
    await deductCredits(state.userId, "pdf")
    return { ...state, aiResponse: `# PDF Edited Successfully\n\n📥 [Download edited PDF](${downloadUrl})\n\n_This download link expires in 1 hour._` }
  } catch (error) {
    return { ...state, aiResponse: `PDF editing failed: ${error?.message || "unknown error"}` }
  } finally {
    if (state.file?.path) { try { fs.unlinkSync(state.file.path) } catch {} }
  }
}
