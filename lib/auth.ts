import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import type { NextAuthOptions } from 'next-auth';
import { JWT } from 'next-auth/jwt';
import { getToken } from 'next-auth/jwt';
import { cookies, headers } from 'next/headers';
import { prisma } from './prisma';
import { refreshGoogleToken } from './providers/google-utils';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt'
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
          scope:
            process.env.GOOGLE_OAUTH_SCOPES ??
            'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar'
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user) {
        token.id = user.id;
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
      }

      if (token.expiresAt && Date.now() / 1000 > token.expiresAt - 60 && token.refreshToken) {
        const refreshed = await refreshGoogleToken(token.refreshToken);
        token.accessToken = refreshed.accessToken;
        token.refreshToken = refreshed.refreshToken ?? token.refreshToken;
        token.expiresAt = refreshed.expiresAt;
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.accessToken = token.accessToken as string | undefined;
      }
      return session;
    }
  },
  events: {
    async signIn({ user, account }) {
      if (!user?.id || !account?.provider) return;

      await prisma.providerToken.upsert({
        where: {
          userId_provider: {
            userId: user.id,
            provider: account.provider
          }
        },
        update: {
          accessToken: account.access_token ?? undefined,
          refreshToken: account.refresh_token ?? undefined,
          scope: account.scope ?? undefined,
          expiresAt: account.expires_at
            ? new Date(account.expires_at * 1000)
            : undefined
        },
        create: {
          userId: user.id,
          provider: account.provider,
          accessToken: account.access_token ?? '',
          refreshToken: account.refresh_token ?? '',
          scope: account.scope ?? '',
          expiresAt: account.expires_at
            ? new Date(account.expires_at * 1000)
            : new Date(Date.now() + 3600 * 1000)
        }
      });
    }
  }
};

export async function getCurrentUser() {
  const token = await getToken({
    req: {
      headers: headers(),
      cookies: cookies()
    } as unknown as Parameters<typeof getToken>[0]['req']
  });

  if (!token?.id) return null;

  return prisma.user.findUnique({
    where: { id: token.id as string }
  });
}

export type AppSessionToken = JWT & {
  id?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
};
