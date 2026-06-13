import { saveQuoterData } from './storageService.js';

/**
 * Sube el archivo Excel al backend y retorna los datos parseados.
 * @param {File} file
 * @returns {Promise<{ data: object, regionales: string[] }>}
 */
export async function uploadExcel(file) {
  const formData = new FormData();
  formData.append('excel', file);

  const res = await fetch('/api/excel/upload', { method: 'POST', body: formData });
  const json = await res.json();

  if (!json.ok) throw new Error(json.error || 'Error procesando el archivo.');

  saveQuoterData(json.data, json.regionales);
  return { data: json.data, regionales: json.regionales };
}

/**
 * Abre el selector de archivo y sube el Excel seleccionado.
 * @returns {Promise<{ data, regionales }>}
 */
export function openAndUploadExcel() {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return reject(new Error('No se seleccionó archivo.'));
      try {
        const result = await uploadExcel(file);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    input.click();
  });
}
