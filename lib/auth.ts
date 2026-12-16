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
});