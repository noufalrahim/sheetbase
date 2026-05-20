import { google } from "googleapis";
import { prisma } from "@/lib/prisma";

export async function getGoogleAuthClient(userId: string) {
  const account = await prisma.account.findFirst({
    where: {
      userId,
      provider: "google",
    },
  });

  if (!account) {
    throw new Error("google_account_not_connected");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token || undefined,
    expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
  });

  // If we have a refresh token, check if access token is expired or expires in the next 60 seconds
  const isExpired = account.expires_at 
    ? (Date.now() >= (account.expires_at * 1000 - 60000)) 
    : true;

  if (isExpired && account.refresh_token) {
    try {
      console.log("Refreshing Google OAuth access token for user:", userId);
      const { credentials } = await oauth2Client.refreshAccessToken();
      
      // Update database with the new tokens
      await prisma.account.update({
        where: { id: account.id },
        data: {
          access_token: credentials.access_token,
          refresh_token: credentials.refresh_token || account.refresh_token, // Google may not send a new refresh token if it is still valid
          expires_at: credentials.expiry_date ? Math.floor(credentials.expiry_date / 1000) : undefined,
        },
      });
      
      oauth2Client.setCredentials(credentials);
    } catch (refreshErr) {
      console.error("Failed to refresh Google access token:", refreshErr);
    }
  }

  return oauth2Client;
}
