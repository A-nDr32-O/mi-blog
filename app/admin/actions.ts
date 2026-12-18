"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getUsuario } from "@/lib/session";

async function exigirAdmin() {
  const usuario = await getUsuario();
  if (!usuario || !usuario.esAdmin) throw new Error("No autorizado");
  return usuario;
}

export async function resolverDenuncia(id: string) {
  await exigirAdmin();
  await prisma.report.updateMany({
    where: { id },
    data: { status: "RESOLVED" },
  });
  revalidatePath("/admin");
}

export async function borrarPostAdmin(postId: string) {
  await exigirAdmin();
  await prisma.post.deleteMany({ where: { id: postId } });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function bloquearUsuario(userId: string) {
  const admin = await exigirAdmin();
  if (userId === admin.id) return;

  // Los administradores no se pueden bloquear
  const { count } = await prisma.user.updateMany({
    where: { id: userId, role: { not: "ADMIN" } },
    data: { banned: true },
  });
  if (count === 0) return;

  // Cerrar sus sesiones abiertas (solo si de verdad se bloqueó)
  await prisma.session.deleteMany({ where: { userId } });
  revalidatePath("/admin");
}

export async function desbloquearUsuario(userId: string) {
  await exigirAdmin();
  await prisma.user.updateMany({
    where: { id: userId },
    data: { banned: false },
  });
  revalidatePath("/admin");
}