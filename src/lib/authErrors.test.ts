import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { isServiceDown } from "./authErrors";

async function signInAgainst(respond: () => Promise<Response>) {
  const client = createClient("http://auth.invalid", "key", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: respond },
  });
  return (await client.auth.signInWithPassword({ email: "a@example.com", password: "x" })).error;
}
const reply = (status: number, body: string) => async () => new Response(body, { status });

describe("isServiceDown", () => {
  it("is true when the server can't be reached", async () => {
    expect(isServiceDown(await signInAgainst(async () => { throw new TypeError("fetch failed"); }))).toBe(true);
  });
  it("is true for a paused project, whether it answers in JSON or HTML", async () => {
    expect(isServiceDown(await signInAgainst(reply(540, '{"message":"Project paused"}')))).toBe(true);
    expect(isServiceDown(await signInAgainst(reply(540, "<html></html>")))).toBe(true);
  });
  it("is false for a wrong password, a rate limit or no error", async () => {
    expect(isServiceDown(await signInAgainst(reply(400, '{"code":"invalid_credentials","message":"Invalid login credentials"}')))).toBe(false);
    expect(isServiceDown(await signInAgainst(reply(429, '{"message":"rate limit"}')))).toBe(false);
    expect(isServiceDown(await signInAgainst(reply(500, '{"message":"Error sending recovery email"}')))).toBe(false);
    expect(isServiceDown(null)).toBe(false);
  });
});
