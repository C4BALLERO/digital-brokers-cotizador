/**
 * Renderiza la barra de filtros de aseguradoras (modo compañías).
 * @param {string[]} insurers - Lista de aseguradoras
 * @param {object} visible - Mapa de visibilidad { [nombre]: boolean }
 * @returns {string} HTML
 */
export function renderInsurersFilter(insurers, visible) {
  const allChecked = insurers.every(a => visible[a] !== false);
  const toggleLabel = allChecked ? '✖ Deseleccionar todo' : '✓ Seleccionar todo';

  const checkboxes = insurers.map(a => {
    const checked = visible[a] !== false ? 'checked' : '';
    return `<label><input type="checkbox" class="filtro-check" data-aseg="${a}" ${checked}> ${a}</label>`;
  }).join('');

  return `
    <div class="filtro-aseguradoras">
      <span>📌 Mostrar aseguradoras:</span>
      <button id="btnToggleAll" class="btn-toggle-all">${toggleLabel}</button>
      ${checkboxes}
    </div>
  `;
}

/**
 * Renderiza el selector de compañía + lista de productos (modo productos).
 * @param {string[]} insurers
 * @param {string} selected - Compañía actualmente seleccionada
 * @param {object[]} products - Productos de la compañía seleccionada
 * @param {object} selectedProducts - Mapa { [nombre]: boolean }
 * @returns {string} HTML
 */
export function renderProductsFilter(insurers, selected, products, selectedProducts) {
  const allChecked = products.every(p => selectedProducts[p.nombre] === true);
  const toggleLabel = allChecked ? '✖ Deseleccionar todos' : '✓ Seleccionar todos';

  const insOptions = insurers
    .map(a => `<option value="${a}" ${a === selected ? 'selected' : ''}>${a}</option>`)
    .join('');

  const checkboxes = products.map(p => {
    const checked = selectedProducts[p.nombre] === true ? 'checked' : '';
    return `<label><input type="checkbox" class="producto-check" data-producto="${p.nombre}" ${checked}> ${p.nombre}</label>`;
  }).join('');

  return `
    <div class="compania-selector">
      <span>🏢 Seleccionar aseguradora:</span>
      <select id="companiaUnicaSelect">${insOptions}</select>
    </div>
    <div class="productos-check-list">
      <span>📦 Productos a comparar:</span>
      <button id="btnToggleProductosAll" class="btn-productos-all">${toggleLabel}</button>
      ${checkboxes}
    </div>
  `;
}
