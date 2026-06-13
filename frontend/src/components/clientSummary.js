import { formatDateShort } from '../utils/formatters.js';

/**
 * Renderiza el resumen del cliente en el elemento dado.
 * @param {HTMLElement} el
 * @param {object} state
 */
export function renderClientSummary(el, state) {
  el.innerHTML = `
    <div class="resumen-item">
      <span class="resumen-label">Cliente</span>
      <span class="resumen-value">${state.cliente}</span>
    </div>
    <div class="resumen-item">
      <span class="resumen-label">Regional</span>
      <span class="resumen-value">${state.regional}</span>
    </div>
    <div class="resumen-item">
      <span class="resumen-label">Vehículo</span>
      <span class="resumen-value">${state.marca} ${state.modelo} (${state.anio})</span>
    </div>
    <div class="resumen-item">
      <span class="resumen-label">Valor comercial</span>
      <span class="resumen-value">${state.valor.toLocaleString('es-BO')} Bs</span>
    </div>
    <div class="resumen-item">
      <span class="resumen-label">Oficial</span>
      <span class="resumen-value">${state.oficial}</span>
    </div>
    <div class="resumen-item">
      <span class="resumen-label">Fecha</span>
      <span class="resumen-value">${formatDateShort()}</span>
    </div>
  `;
}
