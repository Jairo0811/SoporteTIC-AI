// Normalización compartida (frontend y backend). Sin dependencias.
export function clean(s) {
  return String(s ?? '').normalize('NFKC').replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '');
}
export function fold(s) {
  return clean(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
