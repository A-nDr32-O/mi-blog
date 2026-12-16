import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function getUsuario() {
  const session = await getSession();
  if (!session) return null;

  const usuario = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, role: true },
  });
  if (!usuario) return null;

  return { ...usuario, esAdmin: usuario.role === "ADMIN" };
}