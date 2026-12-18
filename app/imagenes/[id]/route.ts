import prisma from "@/lib/prisma";

// Sirve las imágenes de los posts guardadas en la base de datos.
// El id cambia cada vez que se reemplaza una imagen, así que se puede cachear para siempre.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const imagen = await prisma.postImage.findUnique({
    where: { id },
    select: { data: true, mimeType: true },
  });
  if (!imagen) return new Response("No encontrada", { status: 404 });

  return new Response(Buffer.from(imagen.data), {
    headers: {
      "Content-Type": imagen.mimeType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
