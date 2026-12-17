const categoryLabels = new Map([
  ["impresion", "Impresión"],
  ["conectividad", "Conectividad"],
  ["acceso", "Acceso"],
  ["correo", "Correo y Microsoft 365"],
  ["correo_m365", "Correo y Microsoft 365"],
  ["aplicaciones", "Aplicaciones"],
  ["seguridad", "Seguridad"],
]);

export function categoryLabel(id: string | null, fallback = "Sin categoría"): string {
  return id ? categoryLabels.get(id) ?? id : fallback;
}
