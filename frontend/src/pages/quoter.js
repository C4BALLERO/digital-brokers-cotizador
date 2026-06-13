import { getDemoData } from '../data/demoData.js';
import { loadQuoterData, loadDarkMode, saveDarkMode } from '../services/storageService.js';
import { openAndUploadExcel } from '../services/excelService.js';
import { exportDocument } from '../services/exportService.js';
import { buildCompaniesTable, buildProductsTable, buildFinancialOnlyTable } from '../components/tableBuilder.js';
import { renderInsurersFilter, renderProductsFilter } from '../components/filterBar.js';
import { renderClientSummary } from '../components/clientSummary.js';
import { formatDate } from '../utils/formatters.js';

// ─── Estado de la aplicación ─────────────────────────────────────────────────

let quoterData = {};
let availableRegionals = [];
let selectedProductMap = {};    // { 'REGIONAL|tipo|ASEG': nombreProducto }
let insurersVisible = {};       // { [aseguradora]: boolean }
let compareMode = 'companias';  // 'companias' | 'productos'
let selectedCompany = null;
let selectedProducts = {};      // { [nombreProducto]: boolean }

const state = {
  cliente: 'Juan Perez',
  regional: '',
  tipo: 'automovil',
  marca: 'Honda',
  modelo: 'Civic',
  anio: '2022',
  valor: 120000,
  oficial: 'Rodrigo Nuñez',
};

// ─── Helpers de datos ────────────────────────────────────────────────────────

function getTypeData() {
  return quoterData[state.regional]?.[state.tipo];
}

function getInsurers() {
  return getTypeData()?.aseguradoras || [];
}

function resolveSelectedProduct(aseguradora, products) {
  const key = `${state.regional}|${state.tipo}|${aseguradora}`;
  const name = selectedProductMap[key];
  return products.find(p => p.nombre === name) || products[0];
}

// ─── Renderizado de la vista ──────────────────────────────────────────────────

function updateView() {
  if (!state.regional || !state.tipo) return;

  const typeData = getTypeData();
  if (!typeData) {
    document.getElementById('tablaComparativa').innerHTML = '<div>⚠️ Módulo no cargado para esta combinación.</div>';
    return;
  }

  const insurers = typeData.aseguradoras || [];

  if (compareMode === 'companias') {
    insurers.forEach(a => { if (insurersVisible[a] === undefined) insurersVisible[a] = true; });

    document.getElementById('filtroDinamico').innerHTML = renderInsurersFilter(insurers, insurersVisible);
    attachInsurersFilterEvents(insurers);

    const visibleInsurers = insurers.filter(a => insurersVisible[a] !== false);
    const items = visibleInsurers.map(aseg => {
      const products = typeData.productos[aseg] || [];
      return { aseguradora: aseg, productos: products, selectedProduct: resolveSelectedProduct(aseg, products) };
    }).filter(i => i.selectedProduct);

    document.getElementById('tablaComparativa').innerHTML = buildCompaniesTable(items, state.valor, true);
    attachProductSelectEvents();
    if (window.renderIcons) window.renderIcons();

  } else {
    if (!insurers.length) {
      document.getElementById('filtroDinamico').innerHTML = '<div class="compania-selector"><span class="filtro-label">Sin compañías disponibles</span></div>';
      document.getElementById('tablaComparativa').innerHTML = '<div class="error-tabla">Sin aseguradoras</div>';
      return;
    }

    if (!selectedCompany || !insurers.includes(selectedCompany)) selectedCompany = insurers[0];

    const allProducts = typeData.productos[selectedCompany] || [];
    if (!allProducts.every(p => Object.hasOwn(selectedProducts, p.nombre))) {
      selectedProducts = Object.fromEntries(allProducts.map(p => [p.nombre, true]));
    }

    document.getElementById('filtroDinamico').innerHTML = renderProductsFilter(insurers, selectedCompany, allProducts, selectedProducts);
    attachProductsFilterEvents(allProducts, typeData);

    const shown = allProducts.filter(p => selectedProducts[p.nombre] === true);
    document.getElementById('tablaComparativa').innerHTML = buildProductsTable(shown, state.valor);
    if (window.renderIcons) window.renderIcons();
  }
}

// ─── Eventos de filtros ───────────────────────────────────────────────────────

function attachInsurersFilterEvents(insurers) {
  document.querySelectorAll('.filtro-check').forEach(chk => {
    chk.addEventListener('change', e => {
      insurersVisible[e.target.dataset.aseg] = e.target.checked;
      updateView();
    });
  });

  const btnAll = document.getElementById('btnToggleAll');
  if (btnAll) {
    btnAll.onclick = e => {
      e.preventDefault();
      const anyFalse = insurers.some(a => insurersVisible[a] === false);
      insurers.forEach(a => insurersVisible[a] = anyFalse);
      updateView();
    };
  }
}

function attachProductsFilterEvents(allProducts, typeData) {
  const selectCompany = document.getElementById('companiaUnicaSelect');
  if (selectCompany) {
    selectCompany.addEventListener('change', e => {
      selectedCompany = e.target.value;
      const newProducts = typeData.productos[selectedCompany] || [];
      selectedProducts = Object.fromEntries(newProducts.map(p => [p.nombre, true]));
      updateView();
    });
  }

  document.querySelectorAll('.producto-check').forEach(chk => {
    chk.addEventListener('change', e => {
      selectedProducts[e.target.dataset.producto] = e.target.checked;
      updateView();
    });
  });

  const btnAll = document.getElementById('btnToggleProductosAll');
  if (btnAll) {
    btnAll.onclick = e => {
      e.preventDefault();
      const anyFalse = allProducts.some(p => selectedProducts[p.nombre] === false);
      allProducts.forEach(p => selectedProducts[p.nombre] = anyFalse);
      updateView();
    };
  }
}

function attachProductSelectEvents() {
  document.querySelectorAll('.producto-select').forEach(sel => {
    sel.addEventListener('change', e => {
      selectedProductMap[`${state.regional}|${state.tipo}|${e.target.dataset.aseg}`] = e.target.value;
      updateView();
    });
  });
}

// ─── Helpers para exportación ─────────────────────────────────────────────────

function buildExportTable(includeSelects) {
  const typeData = getTypeData();
  if (!typeData) return '';

  if (compareMode === 'companias') {
    const insurers = typeData.aseguradoras.filter(a => insurersVisible[a] !== false);
    const items = insurers.map(aseg => {
      const products = typeData.productos[aseg] || [];
      return { aseguradora: aseg, productos: products, selectedProduct: resolveSelectedProduct(aseg, products) };
    }).filter(i => i.selectedProduct);
    return buildCompaniesTable(items, state.valor, includeSelects);
  } else {
    const products = (typeData.productos[selectedCompany] || []).filter(p => selectedProducts[p.nombre]);
    return buildProductsTable(products, state.valor);
  }
}

function buildFinancialTable() {
  const typeData = getTypeData();
  if (!typeData) return '';

  if (compareMode === 'companias') {
    const insurers = typeData.aseguradoras.filter(a => insurersVisible[a] !== false);
    const items = insurers.map(aseg => {
      const products = typeData.productos[aseg] || [];
      return { aseguradora: aseg, selectedProduct: resolveSelectedProduct(aseg, products) };
    }).filter(i => i.selectedProduct);
    return buildFinancialOnlyTable(items, state.valor, true);
  } else {
    const products = (typeData.productos[selectedCompany] || []).filter(p => selectedProducts[p.nombre]);
    return buildFinancialOnlyTable(products, state.valor, false);
  }
}

// ─── Inicialización ───────────────────────────────────────────────────────────

function populateRegionalSelects() {
  ['regionalSelect', 'cambioRegionalSelect'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = availableRegionals.map(r => `<option value="${r}">${r}</option>`).join('');
    if (id === 'cambioRegionalSelect') el.value = state.regional;
  });
}

function showResults() {
  document.getElementById('formCard').classList.add('hidden');
  document.getElementById('resultPanel').classList.remove('hidden');
  document.getElementById('floatingHomeBtn').style.display = 'flex';
  document.getElementById('cambioTipoVehiculo').value = state.tipo;
  compareMode = 'companias';
  document.getElementById('toggleModoBtn').querySelector('span').textContent = 'Comparar Productos';

  populateRegionalSelects();
  renderClientSummary(document.getElementById('resumenCliente'), state);
  updateView();
}

export function init() {
  // Fecha (el span está dentro del div .fecha junto al icono)
  document.getElementById('fechaDisplay').querySelector('span').textContent = formatDate();

  // Cargar datos (cache → demo)
  const cached = loadQuoterData();
  if (cached) {
    quoterData = cached.data;
    availableRegionals = cached.regionales;
  } else {
    const demo = getDemoData();
    quoterData = demo.data;
    availableRegionals = demo.regionales;
  }

  populateRegionalSelects();

  // Dark mode
  if (loadDarkMode()) {
    document.body.classList.add('dark-mode');
    document.getElementById('darkModeBtn').innerHTML = '<i data-lucide="sun" width="16" height="16"></i>';
  }

  // ── Eventos del formulario ──────────────────────────────────────────────────

  document.getElementById('cotizarBtn').addEventListener('click', () => {
    state.cliente = document.getElementById('clienteNombre').value.trim() || 'Cliente';
    state.regional = document.getElementById('regionalSelect').value;
    state.tipo = document.getElementById('tipoVehiculo').value;
    state.marca = document.getElementById('marca').value.trim() || 'N/E';
    state.modelo = document.getElementById('modelo').value.trim() || 'N/E';
    state.anio = document.getElementById('anio').value || '----';
    state.oficial = document.getElementById('oficialNombre').value.trim() || 'Asesor';
    const val = parseFloat(document.getElementById('valorComercial').value);
    state.valor = isNaN(val) || val <= 0 ? 10000 : val;

    if (!state.regional) return alert('Por favor seleccione una regional.');

    insurersVisible = {};
    selectedProductMap = {};
    selectedProducts = {};
    showResults();
  });

  document.getElementById('cargarExcelBtn').addEventListener('click', async () => {
    try {
      const result = await openAndUploadExcel();
      quoterData = result.data;
      availableRegionals = result.regionales;
      populateRegionalSelects();
      alert('¡Datos sincronizados correctamente desde Excel!');
    } catch (err) {
      alert('Error: ' + err.message);
    }
  });

  // ── Eventos del panel de resultados ────────────────────────────────────────

  document.getElementById('cambioRegionalSelect').addEventListener('change', e => {
    state.regional = e.target.value;
    insurersVisible = {};
    selectedProductMap = {};
    selectedProducts = {};
    renderClientSummary(document.getElementById('resumenCliente'), state);
    updateView();
  });

  document.getElementById('refrescarCotizacionBtn').addEventListener('click', () => {
    state.tipo = document.getElementById('cambioTipoVehiculo').value;
    updateView();
  });

  document.getElementById('floatingHomeBtn').addEventListener('click', () => {
    document.getElementById('resultPanel').classList.add('hidden');
    document.getElementById('formCard').classList.remove('hidden');
    document.getElementById('floatingHomeBtn').style.display = 'none';
  });

  document.getElementById('toggleModoBtn').addEventListener('click', () => {
    compareMode = compareMode === 'companias' ? 'productos' : 'companias';
    document.getElementById('toggleModoBtn').querySelector('span').textContent =
      compareMode === 'companias' ? 'Comparar Productos' : 'Comparar Compañías';
    updateView();
  });

  // ── Exportación ────────────────────────────────────────────────────────────

  const captureEl = document.getElementById('captureTarget');
  const toolbarEl = document.getElementById('interactiveToolbar');
  const filterEl = document.getElementById('filtroDinamico');
  const tableEl = document.getElementById('tablaComparativa');

  async function doExport(format, type) {
    const original = tableEl.innerHTML;
    tableEl.innerHTML = type === 'resumida'
      ? `<div class="tabla-wrapper">${buildFinancialTable()}</div>`
      : buildExportTable(false);

    await exportDocument(format, captureEl, toolbarEl, filterEl, state.cliente, state.regional, type);
    tableEl.innerHTML = original;
    updateView();
  }

  document.getElementById('exportPdfBtn').addEventListener('click', () => doExport('pdf', 'completa'));
  document.getElementById('exportImgBtn').addEventListener('click', () => doExport('image', 'completa'));
  document.getElementById('exportPdfClaveBtn').addEventListener('click', () => doExport('pdf', 'resumida'));
  document.getElementById('exportImgClaveBtn').addEventListener('click', () => doExport('image', 'resumida'));

  // ── UI global ──────────────────────────────────────────────────────────────

  document.getElementById('darkModeBtn').addEventListener('click', () => {
    const active = document.body.classList.toggle('dark-mode');
    document.getElementById('darkModeBtn').innerHTML = active
      ? '<i data-lucide="sun" width="16" height="16"></i>'
      : '<i data-lucide="moon" width="16" height="16"></i>';
    if (window.renderIcons) window.renderIcons();
    saveDarkMode(active);
  });

  const fsBtn = document.getElementById('fullscreenBtn');
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      fsBtn.innerHTML = '<i data-lucide="minimize-2" width="16" height="16"></i>';
    } else {
      document.exitFullscreen();
      fsBtn.innerHTML = '<i data-lucide="maximize-2" width="16" height="16"></i>';
    }
    if (window.renderIcons) window.renderIcons();
  });
}
