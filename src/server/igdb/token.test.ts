import { beforeEach, describe, expect, it, vi } from "vitest";

describe("getToken", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("TWITCH_CLIENT_ID", "test-id");
    vi.stubEnv("TWITCH_CLIENT_SECRET", "test-secret");
  });

  it("caches the token between calls", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => {
      return Response.json({ access_token: "token-1", expires_in: 3600 });
    });
    vi.stubGlobal("fetch", fetchMock);

    // token.ts keeps state in module variables, so import a fresh copy per test
    const { getToken } = await import("./token");

    const first = await getToken();
    const second = await getToken();

    expect(first).toBe("token-1");
    expect(second).toBe("token-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
