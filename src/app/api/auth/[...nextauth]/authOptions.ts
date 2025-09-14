import prisma from "@/lib/prisma";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// Typage pour l'objet user de session côté client
export type UserSession = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

// Extraction de la logique d'authentification
async function authorizeUser(credentials: Record<string, unknown> | undefined) {
  const { email, password } = credentials as {
    email: string;
    password: string;
  };
  if (!email || !password) return null;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.password) return null;
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;
  return user;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Connexion par email",
      credentials: {
        email: {
          label: "Adresse mail",
          type: "email",
          placeholder: "Votre adresse mail",
        },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        // Vérification des credentials
        return await authorizeUser(credentials);
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    // Ajoute l'id utilisateur dans la session côté client
    async session({ session, token }) {
      if (token?.sub && session.user) {
        // On étend le type de session.user pour inclure l'id
        (session.user as UserSession).id = token.sub;
      }
      return session;
    },
  },
};
