// Validación de imágenes subidas en los posts.
// El tipo se decide por los primeros bytes del archivo, no por lo que diga el
// navegador, para que nadie suba un HTML o un SVG disfrazado de imagen.

export const MAX_BYTES_IMAGEN = 4 * 1024 * 1024; // 4 MB
export const TIPOS_IMAGEN = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;

export type ResultadoImagen =
  | { tipo: "ninguna" }
  | { tipo: "error"; codigo: "imagen-tipo" | "imagen-tamano" }
  | { tipo: "ok"; data: Uint8Array<ArrayBuffer>; mimeType: string; size: number };

function empiezaCon(bytes: Uint8Array, firma: number[], desde = 0) {
  return firma.every((b, i) => bytes[desde + i] === b);
}

export function detectarTipo(bytes: Uint8Array): string | null {
  if (empiezaCon(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (empiezaCon(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  // "GIF87a" o "GIF89a"
  if (empiezaCon(bytes, [0x47, 0x49, 0x46, 0x38]) && (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61) {
    return "image/gif";
  }
  // "RIFF" .... "WEBP"
  if (empiezaCon(bytes, [0x52, 0x49, 0x46, 0x46]) && empiezaCon(bytes, [0x57, 0x45, 0x42, 0x50], 8)) {
    return "image/webp";
  }
  return null;
}

export async function leerImagen(formData: FormData, campo = "imagen"): Promise<ResultadoImagen> {
  const archivo = formData.get(campo);
  if (!(archivo instanceof File) || archivo.size === 0) return { tipo: "ninguna" };
  if (archivo.size > MAX_BYTES_IMAGEN) return { tipo: "error", codigo: "imagen-tamano" };

  const data = new Uint8Array(await archivo.arrayBuffer());
  const mimeType = detectarTipo(data);
  if (!mimeType) return { tipo: "error", codigo: "imagen-tipo" };

  return { tipo: "ok", data, mimeType, size: data.byteLength };
}

export function urlImagen(id: string) {
  return `/imagenes/${id}`;
}
