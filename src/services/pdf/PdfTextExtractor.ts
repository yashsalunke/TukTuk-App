import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
}
export interface ExtractedPdf {
  filename: string;
  pages: ExtractedPdfPage[];
}
export async function extractPdfText(file: File): Promise<ExtractedPdf> {
  if (file.type !== "application/pdf")
    throw new Error("Please select a PDF file.");
  const bytes = await file.arrayBuffer();
  const document = await pdfjsLib.getDocument({ data: bytes }).promise;
  const pages: ExtractedPdfPage[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push({
      pageNumber,
      text: content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" "),
    });
  }
  return { filename: file.name, pages };
}
