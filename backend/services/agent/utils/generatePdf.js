import PDFDocument from "pdfkit"

export const generatePdf = async (data) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ size: "A4", margin: 54, info: { Author: "CortexAI", Title: data.title, Creator: "CortexAI" } })
  const chunks = []
  const pageWidth = 595.28
  const pageHeight = 841.89
  const left = 54
  const right = pageWidth - 54
  const width = right - left
  const navy = "#111827"
  const accent = "#4F46E5"
  const body = "#374151"
  const muted = "#6B7280"

  doc.on("data", chunk => chunks.push(chunk))
  doc.on("end", () => resolve(Buffer.concat(chunks)))
  doc.on("error", reject)

  const footer = () => {
    doc.save()
    doc.strokeColor("#E5E7EB").lineWidth(0.7).moveTo(left, pageHeight - 48).lineTo(right, pageHeight - 48).stroke()
    doc.font("Helvetica").fontSize(8).fillColor(muted).text("CortexAI", left, pageHeight - 36, { width: 180 })
    doc.restore()
  }


  const ensureSpace = (height) => {
    if (doc.y + height > pageHeight - 72) {
      doc.addPage()
      doc.y = 62
    }
  }

  doc.rect(0, 0, pageWidth, 12).fill(accent)
  doc.moveDown(2)
  doc.font("Helvetica-Bold").fontSize(27).fillColor(navy).text(data.title || "CortexAI Report", left, doc.y, { width })
  if (data.subtitle) {
    doc.moveDown(0.65)
    doc.font("Helvetica").fontSize(12).fillColor(muted).text(data.subtitle, { width, lineGap: 3 })
  }
  doc.moveDown(1.4)
  doc.strokeColor("#E5E7EB").lineWidth(1).moveTo(left, doc.y).lineTo(right, doc.y).stroke()
  doc.moveDown(1.2)

  const sections = Array.isArray(data.sections) ? data.sections : []
  sections.forEach((section, index) => {
    const points = Array.isArray(section.points) ? section.points.filter(Boolean) : []
    ensureSpace(70)
    doc.rect(left, doc.y + 2, 4, 20).fill(accent)
    doc.font("Helvetica-Bold").fontSize(17).fillColor(navy).text(section.heading || `Section ${index + 1}`, left + 14, doc.y, { width: width - 14 })
    doc.moveDown(0.45)
    points.forEach(point => {
      const y = doc.y + 2
      doc.circle(left + 7, y + 6, 2.2).fill(accent)
      doc.font("Helvetica").fontSize(11.5).fillColor(body).text(String(point), left + 19, y, { width: width - 19, lineGap: 4, paragraphGap: 5 })
    })
    doc.moveDown(0.7)
    if (data.pdfPageCount && index < data.pdfPageCount - 1) {
      doc.addPage()
      doc.y = 62
    }
  })

  doc.end()
})
