import { MAX_BYTES_IMAGEN } from "@/lib/imagenes";

// Mensajes para el parámetro ?error= de los formularios de crear y editar post
export const ERRORES_POST: Record<string, string> = {
  limite: "Publicaste demasiados posts en poco tiempo. Intenta de nuevo más tarde.",
  campos: "El título (máx. 120 caracteres) y el contenido (máx. 10 000) son obligatorios.",
  "imagen-tipo": "La imagen no es válida. Usa PNG, JPG, GIF o WebP.",
  "imagen-tamano": `La imagen pesa más de ${MAX_BYTES_IMAGEN / 1024 / 1024} MB.`,
};
