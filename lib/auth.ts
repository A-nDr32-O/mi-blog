import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import prisma from "@/lib/prisma";
import { enviarCorreo } from "@/lib/email";

// Misma regla que en actualizarPerfil (app/actions.ts)
function validarNombre(name: unknown) {
  if (name === undefined) return;
  const limpio = String(name).trim();
  if (limpio.length < 2 || limpio.length > 50) {
    throw new APIError("BAD_REQUEST", {
      message: "El nombre debe tener entre 2 y 50 caracteres.",
      code: "INVALID_NAME",
    });
  }
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  databaseHooks: {
    user: {
      create: {
        before: async (user) => validarNombre(user.name),
      },
      update: {
        before: async (user) => validarNombre(user.name),
      },
    },
    session: {
      create: {
        // Un usuario bloqueado no puede abrir sesión (login, verificación de correo, etc.)
        before: async (session) => {
          const usuario = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { banned: true },
          });
          if (usuario?.banned) {
            throw new APIError("FORBIDDEN", {
              message: "Tu cuenta está bloqueada.",
              code: "USER_BANNED",
            });
          }
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await enviarCorreo({
        to: user.email,
        subject: "Restablece tu contraseña",
        text: `Hola ${user.name},\n\nAbre este enlace para elegir una nueva contraseña:\n${url}\n\nSi no lo pediste tú, ignora este correo.`,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await enviarCorreo({
        to: user.email,
        subject: "Confirma tu correo en Mi Blog",
        text: `Hola ${user.name},\n\nAbre este enlace para activar tu cuenta:\n${url}\n\nSi no creaste una cuenta, ignora este correo.`,
      });
    },
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 3600, max: 5 },
      "/request-password-reset": { window: 3600, max: 3 },
      "/forget-password": { window: 3600, max: 3 },
    },
  },
});