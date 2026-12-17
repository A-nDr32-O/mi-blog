import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function getUsuario() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const usuario = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, role: true, banned: true },
  });
  if (!usuario || usuario.banned) return null;

  return { ...usuario, esAdmin: usuario.role === "ADMIN" };
}

// Se mantiene por compatibilidad con el resto del código
export async function getSession() {
  const usuario = await getUsuario();
  return usuario ? { user: usuario } : null;
}