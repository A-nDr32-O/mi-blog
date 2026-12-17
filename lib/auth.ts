import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { enviarCorreo } from "@/lib/email";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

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