/**
 * Normaliza texto para comparación insensible a mayúsculas y acentos.
 * @param {string} str
 * @returns {string}
 */
export function normalize(str) {
  return str
    ? str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    : '';
}
