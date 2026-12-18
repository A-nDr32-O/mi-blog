"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getSession, getUsuario } from "@/lib/session";
import { leerImagen } from "@/lib/imagenes";

function leerCampos(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const valido =
    title.length > 0 && title.length <= 120 &&
    content.length > 0 && content.length <= 10000;
  return { title, content, valido };
}

const MAX_POSTS_POR_HORA = 5;
const MAX_POSTS_POR_DIA = 20;
const MAX_COMENTARIOS_POR_HORA = 10;

export async function crearPost(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { title, content, valido } = leerCampos(formData);
  if (!valido) redirect("/posts/nuevo?error=campos");

  const imagen = await leerImagen(formData);
  if (imagen.tipo === "error") redirect(`/posts/nuevo?error=${imagen.codigo}`);

  const ahora = Date.now();
  const [ultimaHora, ultimoDia] = await Promise.all([
    prisma.post.count({
      where: {
        authorId: session.user.id,
        createdAt: { gte: new Date(ahora - 60 * 60 * 1000) },
      },
    }),
    prisma.post.count({
      where: {
        authorId: session.user.id,
        createdAt: { gte: new Date(ahora - 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  if (ultimaHora >= MAX_POSTS_POR_HORA || ultimoDia >= MAX_POSTS_POR_DIA) {
    redirect("/posts/nuevo?error=limite");
  }

  const post = await prisma.post.create({
    data: {
      title,
      content,
      authorId: session.user.id,
      ...(imagen.tipo === "ok" && {
        image: {
          create: { data: imagen.data, mimeType: imagen.mimeType, size: imagen.size },
        },
      }),
    },
  });

  revalidatePath("/");
  redirect(`/posts/${post.id}`);
}

export async function editarPost(id: string, formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { title, content, valido } = leerCampos(formData);
  if (!valido) redirect(`/posts/${id}/editar?error=campos`);

  const imagen = await leerImagen(formData);
  if (imagen.tipo === "error") redirect(`/posts/${id}/editar?error=${imagen.codigo}`);
  const quitarImagen = formData.get("quitarImagen") === "1";

  // "authorId" en el where: solo se edita si el post es del usuario
  const { count } = await prisma.post.updateMany({
    where: { id, authorId: session.user.id },
    data: { title, content },
  });
  if (count === 0) redirect(`/posts/${id}`);

  if (imagen.tipo === "ok") {
    // Borrar y crear (en vez de actualizar) para que cambie el id y la URL,
    // y así el navegador no muestre la imagen vieja de su caché
    await prisma.$transaction([
      prisma.postImage.deleteMany({ where: { postId: id } }),
      prisma.postImage.create({
        data: { postId: id, data: imagen.data, mimeType: imagen.mimeType, size: imagen.size },
      }),
    ]);
  } else if (quitarImagen) {
    await prisma.postImage.deleteMany({ where: { postId: id } });
  }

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

export async function denunciarPost(postId: string, formData: FormData) {
  const usuario = await getUsuario();
  if (!usuario) redirect("/login");

  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 3 || reason.length > 300) {
    redirect(`/posts/${postId}?denuncia=invalida`);
  }

  const hoy = await prisma.report.count({
    where: {
      reporterId: usuario.id,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  if (hoy >= 10) redirect(`/posts/${postId}?denuncia=limite`);

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });
  if (!post) redirect("/");
  if (post.authorId === usuario.id) redirect(`/posts/${postId}`);

  await prisma.report.upsert({
    where: { postId_reporterId: { postId, reporterId: usuario.id } },
    create: { postId, reporterId: usuario.id, reason },
    update: {},
  });

  redirect(`/posts/${postId}?denuncia=ok`);
}

export async function crearComentario(postId: string, formData: FormData) {
  const usuario = await getUsuario();
  if (!usuario) redirect("/login");

  const content = String(formData.get("content") ?? "").trim();
  if (content.length < 1 || content.length > 1000) {
    redirect(`/posts/${postId}?comentario=invalido#comentarios`);
  }

  const ultimaHora = await prisma.comment.count({
    where: {
      authorId: usuario.id,
      createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
    },
  });
  if (ultimaHora >= MAX_COMENTARIOS_POR_HORA) {
    redirect(`/posts/${postId}?comentario=limite#comentarios`);
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) redirect("/");

  await prisma.comment.create({
    data: { content, postId, authorId: usuario.id },
  });

  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}#comentarios`);
}

export async function borrarComentario(comentarioId: string) {
  const usuario = await getUsuario();
  if (!usuario) redirect("/login");

  const comentario = await prisma.comment.findUnique({
    where: { id: comentarioId },
    select: {
      postId: true,
      authorId: true,
      post: { select: { authorId: true } },
    },
  });
  if (!comentario) redirect("/");

  // Puede borrarlo: su autor, el dueño del post o un admin
  const puede =
    usuario.esAdmin ||
    comentario.authorId === usuario.id ||
    comentario.post.authorId === usuario.id;
  if (!puede) redirect(`/posts/${comentario.postId}`);

  await prisma.comment.deleteMany({ where: { id: comentarioId } });

  revalidatePath(`/posts/${comentario.postId}`);
  redirect(`/posts/${comentario.postId}#comentarios`);
}

export async function actualizarPerfil(formData: FormData) {
  const usuario = await getUsuario();
  if (!usuario) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  if (name.length < 2 || name.length > 50 || bio.length > 300) {
    redirect("/perfil?error=invalido");
  }

  await prisma.user.update({
    where: { id: usuario.id },
    data: { name, bio: bio || null },
  });

  revalidatePath("/");
  redirect(`/usuarios/${usuario.id}`);
}