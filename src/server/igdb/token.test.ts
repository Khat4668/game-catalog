import { beforeEach, describe, expect, it, vi } from "vitest";

describe("getToken", () => {
  // выполняется перед каждым тестом: чистый модуль и фейковые ключи
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("TWITCH_CLIENT_ID", "test-id");
    vi.stubEnv("TWITCH_CLIENT_SECRET", "test-secret");
  });

  it("caches the token between calls", async () => {
    // подделка вместо Twitch
    const fetchMock = vi.fn().mockImplementation(async () => {
      return Response.json({ access_token: "token-1", expires_in: 3600 });
    });
    vi.stubGlobal("fetch", fetchMock);

    // берем свежий модуль
    const { getToken } = await import("./token");

    const first = await getToken();
    const second = await getToken();

    expect(first).toBe("token-1");
    expect(second).toBe("token-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
