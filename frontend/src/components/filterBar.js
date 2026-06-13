export function renderInsurersFilter(insurers, visible) {
  const allChecked = insurers.every(a => visible[a] !== false);

  const checkboxes = insurers.map(a => `
    <label>
      <input type="checkbox" class="filtro-check" data-aseg="${a}" ${visible[a] !== false ? 'checked' : ''}>
      ${a}
    </label>
  `).join('');

  return `
    <div class="filtro-aseguradoras">
      <span class="filtro-label">
        <i data-lucide="building-2" width="12" height="12"></i>
        Aseguradoras
      </span>
      <button id="btnToggleAll" class="btn-toggle-all">
        ${allChecked ? 'Deseleccionar todo' : 'Seleccionar todo'}
      </button>
      ${checkboxes}
    </div>
  `;
}

export function renderProductsFilter(insurers, selected, products, selectedProducts) {
  const allChecked = products.every(p => selectedProducts[p.nombre] === true);

  const insOptions = insurers
    .map(a => `<option value="${a}" ${a === selected ? 'selected' : ''}>${a}</option>`)
    .join('');

  const checkboxes = products.map(p => `
    <label>
      <input type="checkbox" class="producto-check" data-producto="${p.nombre}" ${selectedProducts[p.nombre] === true ? 'checked' : ''}>
      ${p.nombre}
    </label>
  `).join('');

  return `
    <div class="compania-selector">
      <span class="filtro-label">
        <i data-lucide="building-2" width="12" height="12"></i>
        Aseguradora
      </span>
      <select id="companiaUnicaSelect">${insOptions}</select>
    </div>
    <div class="productos-check-list">
      <span class="filtro-label">
        <i data-lucide="package" width="12" height="12"></i>
        Productos
      </span>
      <button id="btnToggleProductosAll" class="btn-productos-all">
        ${allChecked ? 'Deseleccionar todos' : 'Seleccionar todos'}
      </button>
      ${checkboxes}
    </div>
  `;
}
