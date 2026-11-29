import "server-only";
import { getToken, invalidateToken } from "./token";

const IGDB_API_URL = "https://api.igdb.com/v4";

async function sendRequest(
  endpoint: string,
  query: string,
  token: string,
): Promise<Response> {
  const clientId = process.env.TWITCH_CLIENT_ID;

  if (!clientId) {
    throw new Error("TWITCH_CLIENT_ID is not set");
  }

  return await fetch(`${IGDB_API_URL}/${endpoint}`, {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      Authorization: `Bearer ${token}`,
    },
    body: query,
  });
}

export async function igdbRequest(
  endpoint: string,
  query: string,
): Promise<unknown> {
  const token = await getToken();

  let response = await sendRequest(endpoint, query, token);

  if (response.status === 401) {
    invalidateToken();

    const newToken = await getToken();

    response = await sendRequest(endpoint, query, newToken);
  }

  if (response.status === 429) {
    throw new Error(`IGDB rate limit exceeded (429) on /${endpoint}`);
  }

  if (!response.ok) {
    const details = await response.text();
    throw new Error(
      `IGDB request failed: ${response.status} on /${endpoint}: ${details}`,
    );
  }

  return await response.json();
}
