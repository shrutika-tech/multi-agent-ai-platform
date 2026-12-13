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
  let pageNumber = 1

  doc.on("data", chunk => chunks.push(chunk))
  doc.on("end", () => resolve(Buffer.concat(chunks)))
  doc.on("error", reject)

  const footer = () => {
  const savedX = doc.x
  const savedY = doc.y
  doc.save()
  doc.strokeColor("#E5E7EB").lineWidth(0.7).moveTo(left, pageHeight - 88).lineTo(right, pageHeight - 88).stroke()
  doc.font("Helvetica").fontSize(8).fillColor(muted).text("CortexAI", left, pageHeight - 80, { width: 180, lineBreak: false })
  doc.text(`Page ${pageNumber}`, right - 55, pageHeight - 80, { width: 55, align: "right", lineBreak: false })
  doc.restore()
  doc.x = savedX
  doc.y = savedY
}

  doc.on("pageAdded", () => {
  pageNumber += 1
  footer()
  doc.x = left
  doc.y = 62
})

  const ensureSpace = (height) => {
    if (doc.y + height > pageHeight - 72) {
      doc.addPage()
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
    const sectionStartPage = pageNumber
    ensureSpace(70)
    doc.roundedRect(left, doc.y, width, 28, 6).fill("#F3F4F6")
    doc.rect(left, doc.y, 4, 28).fill(accent)
    doc.font("Helvetica-Bold").fontSize(17).fillColor(navy).text(section.heading || `Section ${index + 1}`, left + 14, doc.y, { width: width - 14 })
    doc.moveDown(0.8)
    points.forEach(point => {
      ensureSpace(34)
      const y = doc.y + 2
      doc.circle(left + 8, y + 7, 2.2).fill(accent)
      doc.font("Helvetica").fontSize(11.5).fillColor(body).text(String(point), left + 21, y, { width: width - 21, lineGap: 4, paragraphGap: 6 })
    })
    doc.moveDown(0.9)
    if (data.pdfPageCount && index < data.pdfPageCount - 1 && pageNumber === sectionStartPage) {
      doc.addPage()
    }
  })

  doc.end()
})
