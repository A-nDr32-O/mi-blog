import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { enviarCorreo } from "@/lib/email";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      await enviarCorreo({
        to: user.email,
        subject: "Restablece tu contraseña",
        text: `Hola ${user.name},\n\nAbre este enlace para elegir una nueva contraseña:\n${url}\n\nSi no lo pediste tú, ignora este correo.`,
      });
    },
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60, // segundos
    max: 100, // peticiones por ventana, para todo lo demás
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 3600, max: 5 },
      "/request-password-reset": { window: 3600, max: 3 },
      "/forget-password": { window: 3600, max: 3 },
    },
  },
});