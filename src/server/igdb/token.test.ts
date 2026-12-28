import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockTwitchToken = () => {
  const fetchMock = vi.fn().mockImplementation(async () => {
    return Response.json({ access_token: "token-1", expires_in: 3600 });
  });
  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
};

describe("getToken", () => {
  beforeEach(() => {
    // token.ts keeps state in module variables, so each test needs a fresh copy
    vi.resetModules();
    vi.stubEnv("TWITCH_CLIENT_ID", "test-id");
    vi.stubEnv("TWITCH_CLIENT_SECRET", "test-secret");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("caches the token between calls", async () => {
    const fetchMock = mockTwitchToken();

    const { getToken } = await import("./token");

    const first = await getToken();
    const second = await getToken();

    expect(first).toBe("token-1");
    expect(second).toBe("token-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("requests a new token after invalidateToken", async () => {
    const fetchMock = mockTwitchToken();

    const { getToken, invalidateToken } = await import("./token");

    await getToken();
    invalidateToken();
    await getToken();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shares one request between concurrent calls", async () => {
    const fetchMock = mockTwitchToken();

    const { getToken } = await import("./token");

    const [first, second] = await Promise.all([getToken(), getToken()]);

    expect(first).toBe("token-1");
    expect(second).toBe("token-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries after a failed request", async () => {
    const fetchMock = mockTwitchToken();

    fetchMock.mockImplementationOnce(async () => {
      return new Response(null, { status: 500 });
    });

    const { getToken } = await import("./token");

    await expect(getToken()).rejects.toThrow(
      "Twitch token request failed: 500",
    );

    expect(await getToken()).toBe("token-1");

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("requests a new token 5 minutes before expiry", async () => {
    const fetchMock = mockTwitchToken();

    const { getToken } = await import("./token");

    const minute = 60 * 1000;

    vi.useFakeTimers();
    vi.setSystemTime(0);

    await getToken();

    vi.setSystemTime(55 * minute - 1000);

    await getToken();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(55 * minute + 1000);

    await getToken();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
