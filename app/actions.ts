"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession, getUsuario } from "@/lib/session";

function leerCampos(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const valido =
    title.length > 0 && title.length <= 120 &&
    content.length > 0 && content.length <= 10000;
  return { title, content, valido };
}

export async function crearPost(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { title, content, valido } = leerCampos(formData);
  if (!valido) return;

  const post = await prisma.post.create({
    data: { title, content, authorId: session.user.id },
  });

  revalidatePath("/");
  redirect(`/posts/${post.id}`);
}

export async function editarPost(id: string, formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { title, content, valido } = leerCampos(formData);
  if (!valido) return;

  // "authorId" en el where: solo se edita si el post es del usuario
  await prisma.post.updateMany({
    where: { id, authorId: session.user.id },
    data: { title, content },
  });

  revalidatePath("/");
  revalidatePath(`/posts/${id}`);
  redirect(`/posts/${id}`);
}

export async function borrarPost(id: string) {
  const usuario = await getUsuario();
  if (!usuario) redirect("/login");

  await prisma.post.deleteMany({
    where: usuario.esAdmin ? { id } : { id, authorId: usuario.id },
  });

  revalidatePath("/");
  redirect("/");
}