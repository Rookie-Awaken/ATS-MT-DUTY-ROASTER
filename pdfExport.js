// pdfExport.js
// Renders a DOM node (the duty card) to canvas via html2canvas, then
// drops that image into a single-page A5-ish jsPDF document sized to
// match, so the exported PDF looks identical to the on-screen card.

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * @param {HTMLElement} node   element to render (e.g. the duty card ref)
 * @param {string} filename    e.g. 'MT-Duty-16-Jul-2026.pdf'
 */
export async function exportNodeToPdf(node, filename) {
  const canvas = await html2canvas(node, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true
  });

  const imgData = canvas.toDataURL('image/png');

  // Convert canvas pixel size to mm at 96dpi so the PDF page matches
  // the card's aspect ratio instead of stretching/cropping it.
  const pxToMm = (px) => (px * 25.4) / 96 / 2; // /2 to undo the scale:2 above
  const widthMm = pxToMm(canvas.width);
  const heightMm = pxToMm(canvas.height);

  const pdf = new jsPDF({
    orientation: heightMm > widthMm ? 'portrait' : 'landscape',
    unit: 'mm',
    format: [widthMm, heightMm]
  });

  pdf.addImage(imgData, 'PNG', 0, 0, widthMm, heightMm);
  pdf.save(filename);
}
