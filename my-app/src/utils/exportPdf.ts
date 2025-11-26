// utils/exportPdf.ts (client)
import htmlToImage from 'html-to-image';
import jsPDF from 'jspdf';

export async function exportResumeAsPdf(domNode: HTMLElement) {
  const dataUrl = await htmlToImage.toPng(domNode, { quality: 0.98, pixelRatio: 2 });
  const pdf = new jsPDF({ unit: 'px', format: 'a4' });
  const imgProps = pdf.getImageProperties(dataUrl);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
  pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
  return pdf;
}
