import { COVERAGE_ORDER, SECTION_KEYS } from '../data/coverageOrder.js';
import { normalize } from '../utils/normalizer.js';
import { calcPrimaContado, calcPrimaCredito, formatBs } from '../utils/formatters.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

function checkmark(val) {
  if (val === '✔️' || val === '✔') {
    return `<span class="check-yes"><i data-lucide="check" width="12" height="12"></i></span>`;
  }
  return val;
}

function primaCell(value) {
  return `<span class="prima-value">${formatBs(value)}</span>`;
}

/**
 * Clasifica coberturas extra (no en el orden predefinido) en su sección correcta.
 */
function classifyExtraCoverages(allCoverages) {
  const extras = {
    'COBERTURAS:': new Set(),
    'COBERTURAS Y CLAUSULAS ADICIONALES:': new Set(),
    'BENEFICIOS ADICIONALES:': new Set(),
  };

  allCoverages.forEach(cov => {
    const inOrder = SECTION_KEYS.some(section =>
      COVERAGE_ORDER[section].some(item => normalize(item) === normalize(cov))
    );
    if (inOrder) return;

    const n = normalize(cov);
    if (/auxilio|grua|llanta|combustible|cerrajero|diagnostico|conductor|estadia|bateria|renta/.test(n)) {
      extras['BENEFICIOS ADICIONALES:'].add(cov);
    } else if (/responsabilidad|perdida|danos|robo|muerte|invalidez|gastos|sepelio/.test(n)) {
      extras['COBERTURAS:'].add(cov);
    } else {
      extras['COBERTURAS Y CLAUSULAS ADICIONALES:'].add(cov);
    }
  });

  return extras;
}

function buildFinancialRows(columns, getValue, colCount) {
  const rows = [
    { label: 'Tasa', render: p => `${(p.tasa * 100).toFixed(2)}%` },
    { label: 'Prima al contado', render: (p, val) => primaCell(calcPrimaContado(val, p)) },
    { label: 'Prima a crédito', render: (p, val) => primaCell(calcPrimaCredito(val, p)) },
    { label: 'Franquicia deducible', render: p => p.franquicia || 'No especificada' },
  ];

  return rows.map(row => {
    const cells = columns.map(col => `<td>${row.render(getValue(col), col._value)}</td>`).join('');
    return `<tr><td style="text-align:left;font-weight:600">${row.label}</td>${cells}</tr>`;
  }).join('');
}

function buildCoverageRows(columns, getValue, extras, colCount) {
  return SECTION_KEYS.map(section => {
    const header = `<tr class="section-title"><td colspan="${colCount}" style="text-align:left">${section}</td></tr>`;

    const predefined = COVERAGE_ORDER[section].map(covName => {
      const cells = columns.map(col => {
        let val = '—';
        const product = getValue(col);
        for (const [k, v] of Object.entries(product.coberturas || {})) {
          if (normalize(k) === normalize(covName)) { val = v; break; }
        }
        return `<td>${checkmark(val)}</td>`;
      }).join('');
      return `<tr><td style="text-align:left;font-weight:500">${covName}</td>${cells}</tr>`;
    }).join('');

    const extraRows = extras[section]?.size
      ? Array.from(extras[section]).sort().map(covExtra => {
          const cells = columns.map(col => {
            const product = getValue(col);
            const val = product.coberturas?.[covExtra] || '—';
            return `<td>${checkmark(val)}</td>`;
          }).join('');
          return `<tr><td style="text-align:left;font-weight:500">${covExtra}</td>${cells}</tr>`;
        }).join('')
      : '';

    return header + predefined + extraRows;
  }).join('');
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Genera la tabla comparativa por compañías.
 * @param {object[]} items - [{ aseguradora, selectedProduct, productos }]
 * @param {number} commercialValue
 * @param {boolean} includeSelects - Mostrar dropdowns de producto o solo nombre
 */
export function buildCompaniesTable(items, commercialValue, includeSelects = true) {
  if (!items.length) return '<div class="error-tabla">⚠️ No hay aseguradoras seleccionadas</div>';

  const allCoverages = new Set();
  items.forEach(item => Object.keys(item.selectedProduct.coberturas || {}).forEach(c => allCoverages.add(c)));
  const extras = classifyExtraCoverages(allCoverages);

  const colCount = items.length + 1;

  const thead = items.map(item => {
    const options = item.productos
      .map(p => `<option value="${p.nombre}" ${item.selectedProduct.nombre === p.nombre ? 'selected' : ''}>${p.nombre}</option>`)
      .join('');
    const selector = includeSelects
      ? `<br><select class="producto-select" data-aseg="${item.aseguradora}">${options}</select>`
      : `<br><span style="font-size:10px;font-weight:bold;display:block;margin-top:2px">(${item.selectedProduct.nombre})</span>`;
    return `<th>${item.aseguradora}${selector}</th>`;
  }).join('');

  const getValue = (item) => ({ ...item.selectedProduct, _value: commercialValue });

  const financialSection = `<tr class="section-title"><td colspan="${colCount}">DATOS:</td></tr>`;
  const financial = buildFinancialRows(
    items,
    item => ({ ...item.selectedProduct }),
    commercialValue
  );

  // Reescribir para pasar commercialValue correctamente
  const finRows = [
    { label: 'Tasa', render: p => `${(p.tasa * 100).toFixed(2)}%` },
    { label: 'Prima al contado', render: p => primaCell(calcPrimaContado(commercialValue, p)) },
    { label: 'Prima a crédito', render: p => primaCell(calcPrimaCredito(commercialValue, p)) },
    { label: 'Franquicia deducible', render: p => p.franquicia || 'No especificada' },
  ].map(row => {
    const cells = items.map(item => `<td>${row.render(item.selectedProduct)}</td>`).join('');
    return `<tr><td style="text-align:left;font-weight:600">${row.label}</td>${cells}</tr>`;
  }).join('');

  const covRows = SECTION_KEYS.map(section => {
    const header = `<tr class="section-title"><td colspan="${colCount}" style="text-align:left">${section}</td></tr>`;
    const predefined = COVERAGE_ORDER[section].map(covName => {
      const cells = items.map(item => {
        let val = '—';
        for (const [k, v] of Object.entries(item.selectedProduct.coberturas || {})) {
          if (normalize(k) === normalize(covName)) { val = v; break; }
        }
        return `<td>${checkmark(val)}</td>`;
      }).join('');
      return `<tr><td style="text-align:left;font-weight:500">${covName}</td>${cells}</tr>`;
    }).join('');
    const extraRows = extras[section]?.size
      ? Array.from(extras[section]).sort().map(cov => {
          const cells = items.map(item => {
            const val = item.selectedProduct.coberturas?.[cov] || '—';
            return `<td>${checkmark(val)}</td>`;
          }).join('');
          return `<tr><td style="text-align:left;font-weight:500">${cov}</td>${cells}</tr>`;
        }).join('')
      : '';
    return header + predefined + extraRows;
  }).join('');

  return `
    <table>
      <thead><tr><th>Coberturas / Compañía</th>${thead}</tr></thead>
      <tbody>
        ${financialSection}${finRows}
        ${covRows}
      </tbody>
    </table>
  `;
}

/**
 * Genera la tabla comparativa de productos de una misma compañía.
 * @param {object[]} products - Productos seleccionados
 * @param {number} commercialValue
 */
export function buildProductsTable(products, commercialValue) {
  if (!products.length) {
    return '<div class="error-tabla">⚠️ No hay productos seleccionados. Marque al menos uno para comparar.</div>';
  }

  const allCoverages = new Set();
  products.forEach(p => Object.keys(p.coberturas || {}).forEach(c => allCoverages.add(c)));
  const extras = classifyExtraCoverages(allCoverages);

  const colCount = products.length + 1;
  const thead = products.map(p => `<th>${p.nombre}</th>`).join('');

  const finRows = [
    { label: 'Tasa', render: p => `${(p.tasa * 100).toFixed(2)}%` },
    { label: 'Prima al contado', render: p => primaCell(calcPrimaContado(commercialValue, p)) },
    { label: 'Prima a crédito', render: p => primaCell(calcPrimaCredito(commercialValue, p)) },
    { label: 'Franquicia deducible', render: p => p.franquicia || 'No especificada' },
  ].map(row => {
    const cells = products.map(p => `<td>${row.render(p)}</td>`).join('');
    return `<tr><td style="text-align:left;font-weight:600">${row.label}</td>${cells}</tr>`;
  }).join('');

  const covRows = SECTION_KEYS.map(section => {
    const header = `<tr class="section-title"><td colspan="${colCount}" style="text-align:left">${section}</td></tr>`;
    const predefined = COVERAGE_ORDER[section].map(covName => {
      const cells = products.map(prod => {
        let val = '—';
        for (const [k, v] of Object.entries(prod.coberturas || {})) {
          if (normalize(k) === normalize(covName)) { val = v; break; }
        }
        return `<td>${checkmark(val)}</td>`;
      }).join('');
      return `<tr><td style="text-align:left;font-weight:500">${covName}</td>${cells}</tr>`;
    }).join('');
    const extraRows = extras[section]?.size
      ? Array.from(extras[section]).sort().map(cov => {
          const cells = products.map(prod => {
            const val = prod.coberturas?.[cov] || '—';
            return `<td>${checkmark(val)}</td>`;
          }).join('');
          return `<tr><td style="text-align:left;font-weight:500">${cov}</td>${cells}</tr>`;
        }).join('')
      : '';
    return header + predefined + extraRows;
  }).join('');

  return `
    <table>
      <thead><tr><th>Coberturas / Producto</th>${thead}</tr></thead>
      <tbody>
        <tr class="section-title"><td colspan="${colCount}">DATOS:</td></tr>
        ${finRows}
        ${covRows}
      </tbody>
    </table>
  `;
}

/**
 * Genera tabla solo con datos financieros (para exportación resumida).
 */
export function buildFinancialOnlyTable(columns, commercialValue, isCompanies) {
  if (!columns.length) return '<div class="error-tabla">⚠️ Sin datos</div>';

  const thead = isCompanies
    ? columns.map(c => `<th>${c.aseguradora}<br><span style="font-size:11px">(${c.selectedProduct.nombre})</span></th>`).join('')
    : columns.map(p => `<th>${p.nombre}</th>`).join('');

  const getProduct = isCompanies ? col => col.selectedProduct : col => col;

  const rows = [
    { label: 'Tasa', render: p => `${(p.tasa * 100).toFixed(2)}%` },
    { label: 'Prima al contado', render: p => primaCell(calcPrimaContado(commercialValue, p)) },
    { label: 'Prima a crédito', render: p => primaCell(calcPrimaCredito(commercialValue, p)) },
    { label: 'Franquicia deducible', render: p => p.franquicia || 'No especificada' },
  ].map(row => {
    const cells = columns.map(col => `<td>${row.render(getProduct(col))}</td>`).join('');
    return `<tr><td style="text-align:left;font-weight:600">${row.label}</td>${cells}</tr>`;
  }).join('');

  return `
    <table>
      <thead><tr><th>Concepto</th>${thead}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}
