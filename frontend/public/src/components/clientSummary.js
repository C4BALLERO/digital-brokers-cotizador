import { formatDateShort } from '../utils/formatters.js';

const fields = [
  { label: 'Cliente',          key: 'cliente' },
  { label: 'Regional',         key: 'regional' },
  { label: 'Vehículo',         render: s => `${s.marca} ${s.modelo} (${s.anio})` },
  { label: 'Valor comercial',  render: s => `${s.valor.toLocaleString('es-BO')} Bs` },
  { label: 'Oficial de cuenta',key: 'oficial' },
  { label: 'Fecha de emisión', render: () => formatDateShort() },
];

export function renderClientSummary(el, state) {
  el.innerHTML = fields.map(f => `
    <div class="resumen-item">
      <span class="resumen-label">${f.label}</span>
      <span class="resumen-value">${f.render ? f.render(state) : state[f.key]}</span>
    </div>
  `).join('');
}
