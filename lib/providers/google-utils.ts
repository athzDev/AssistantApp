import { google } from 'googleapis';
import { prisma } from '../prisma';

export async function getAuthorizedGoogleClient(userId: string, scopes: string[]) {
  const token = await prisma.providerToken.findFirst({
    where: { userId, provider: 'google' }
  });

  if (!token) {
    return null;
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_AUTH_REDIRECT
  );

  oauth2Client.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken,
    scope: token.scope,
    expiry_date: token.expiresAt?.getTime()
  });

  if (token.expiresAt && token.expiresAt.getTime() - Date.now() < 60_000) {
    const refreshed = await oauth2Client.refreshAccessToken();
    const credentials = refreshed.credentials;
    await prisma.providerToken.update({
      where: {
        userId_provider: { userId, provider: 'google' }
      },
      data: {
        accessToken: credentials.access_token ?? token.accessToken,
        refreshToken: credentials.refresh_token ?? token.refreshToken,
        scope: credentials.scope ?? token.scope,
        expiresAt: credentials.expiry_date
          ? new Date(credentials.expiry_date)
          : token.expiresAt
      }
    });
    oauth2Client.setCredentials(credentials);
  }

  return oauth2Client;
}

export async function refreshGoogleToken(refreshToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_AUTH_REDIRECT
  );

  oauth2Client.setCredentials({ refresh_token: refreshToken });
  const { credentials } = await oauth2Client.refreshAccessToken();
  return {
    accessToken: credentials.access_token ?? '',
    refreshToken: credentials.refresh_token ?? refreshToken,
    expiresAt: credentials.expiry_date
      ? Math.floor(credentials.expiry_date / 1000)
      : Math.floor(Date.now() / 1000) + 3600
  };
}
