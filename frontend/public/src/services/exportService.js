import { sanitizeFilename } from '../utils/formatters.js';

const EXPORT_CLASS = 'export-print-mode';

async function prepareExport(targetEl, toolbarEl, filterEl) {
  toolbarEl.classList.add('hidden');
  filterEl.classList.add('hidden');
  targetEl.classList.add(EXPORT_CLASS);
  document.body.classList.add(EXPORT_CLASS);
  await new Promise(r => setTimeout(r, 400));
}

function cleanupExport(targetEl, toolbarEl, filterEl) {
  targetEl.classList.remove(EXPORT_CLASS);
  document.body.classList.remove(EXPORT_CLASS);
  toolbarEl.classList.remove('hidden');
  filterEl.classList.remove('hidden');
}

/**
 * Exporta el elemento `targetEl` como PDF o imagen PNG.
 * @param {'pdf'|'image'} format
 * @param {HTMLElement} targetEl
 * @param {HTMLElement} toolbarEl
 * @param {HTMLElement} filterEl
 * @param {string} cliente
 * @param {string} regional
 * @param {'completa'|'resumida'} type
 */
export async function exportDocument(format, targetEl, toolbarEl, filterEl, cliente, regional, type = 'completa') {
  await prepareExport(targetEl, toolbarEl, filterEl);
  try {
    const filename = `cotizacion_${type}_${sanitizeFilename(cliente)}_${regional}`;

    if (format === 'pdf') {
      await html2pdf().set({
        margin: [0.4, 0.4, 0.4, 0.4],
        filename: `${filename}.pdf`,
        image: { type: 'jpeg', quality: 1.0 },
        html2canvas: { scale: 2.5, logging: false, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' },
      }).from(targetEl).save();
    } else {
      const canvas = await html2canvas(targetEl, {
        scale: 2.5,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
      });
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  } catch (err) {
    alert('Error durante la exportación: ' + err.message);
  } finally {
    cleanupExport(targetEl, toolbarEl, filterEl);
  }
}
