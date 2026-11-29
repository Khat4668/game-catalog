import "server-only";

type TwitchTokenResponse = {
  access_token: string;
  expires_in: number;
};

let token: string | null = null;
let expiresAt = 0;
let pendingRequest: Promise<string> | null = null;
const TOKEN_EXPIRY_MARGIN_MS: number = 5 * 60 * 1000;

async function requestNewToken(): Promise<TwitchTokenResponse> {
  const clientId = process.env.TWITCH_CLIENT_ID;

  if (!clientId) {
    throw new Error("TWITCH_CLIENT_ID is not set");
  }

  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  if (!clientSecret) {
    throw new Error("TWITCH_CLIENT_SECRET is not set");
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials",
  });

  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error(`Twitch token request failed: ${response.status}`);
  }

  return await response.json();
}

async function fetchAndStoreToken(): Promise<string> {
  const response = await requestNewToken();
  token = response.access_token;
  expiresAt = Date.now() + response.expires_in * 1000;

  return response.access_token;
}

export async function getToken(): Promise<string> {
  if (token && Date.now() < expiresAt - TOKEN_EXPIRY_MARGIN_MS) {
    return token;
  }

  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = fetchAndStoreToken().finally(() => (pendingRequest = null));

  return pendingRequest;
}

export function invalidateToken(): void {
  token = null;
  expiresAt = 0;
}
