import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 120 * 60, // 120 minutes, matching Laravel SESSION_LIFETIME=120
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.trim().toLowerCase() },
        });

        if (!user) {
          return null;
        }

        // Normalize Laravel $2y$ bcrypt prefix to $2a$ for bcryptjs compatibility
        const normalizedHash = user.password.startsWith('$2y$')
          ? '$2a$' + user.password.slice(4)
          : user.password;

        const isValid = await bcrypt.compare(credentials.password, normalizedHash);
        if (!isValid) {
          return null;
        }

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
          photo: user.photo,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.photo = user.photo;
      }
      if (trigger === 'update' && session) {
        if (session.name) token.name = session.name;
        if (session.photo !== undefined) token.photo = session.photo;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.photo = token.photo;
      }
      return session;
    },
  },
};
