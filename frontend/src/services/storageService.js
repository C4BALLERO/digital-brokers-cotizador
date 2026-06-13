const STORAGE_KEY = 'cotizadorData_v3';
const DARK_KEY = 'dark_pref';

export function saveQuoterData(data, regionales) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, regionales }));
  } catch {
    // localStorage puede estar bloqueado en algunos contextos
  }
}

export function loadQuoterData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // JSON inválido o localStorage no disponible
  }
  return null;
}

export function saveDarkMode(enabled) {
  localStorage.setItem(DARK_KEY, enabled ? 'y' : 'n');
}

export function loadDarkMode() {
  return localStorage.getItem(DARK_KEY) === 'y';
}
