/**
 * Formatea un número como moneda boliviana.
 * @param {number} amount
 * @returns {string}
 */
export function formatBs(amount) {
  return `${Math.round(amount).toLocaleString('es-BO')} Bs`;
}

/**
 * Calcula la prima al contado respetando la prima mínima.
 * @param {number} commercialValue
 * @param {object} product - { tasa, primaMinima }
 * @returns {number}
 */
export function calcPrimaContado(commercialValue, product) {
  return Math.max(product.primaMinima || 0, commercialValue * product.tasa);
}

/**
 * Calcula la prima a crédito.
 * @param {number} commercialValue
 * @param {object} product - { tasa, primaMinima, interes }
 * @returns {number}
 */
export function calcPrimaCredito(commercialValue, product) {
  return calcPrimaContado(commercialValue, product) * (1 + (product.interes || 0.1));
}

/**
 * Retorna la fecha actual formateada en español.
 * @returns {string}
 */
export function formatDate() {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Retorna la fecha actual (sin día de semana) para el resumen.
 * @returns {string}
 */
export function formatDateShort() {
  return new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Sanitiza un string para usarlo como nombre de archivo.
 * @param {string} name
 * @returns {string}
 */
export function sanitizeFilename(name) {
  return name.replace(/[^a-z0-9]/gi, '_');
}
