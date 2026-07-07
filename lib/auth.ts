const COOKIE_NAME = "t1_admin_session";

async function hmacKey() {
  const secret = process.env.SESSION_SECRET ?? "dev-secret";
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function toHex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sign(value: string) {
  const key = await hmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return toHex(sig);
}

export async function createSessionToken(email: string) {
  const payload = `${email}|${Date.now()}`;
  const sig = await sign(payload);
  return Buffer.from(`${payload}|${sig}`).toString("base64url");
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split("|");
    if (parts.length !== 3) return false;
    const [email, ts, sig] = parts;
    const expected = await sign(`${email}|${ts}`);
    return sig === expected;
  } catch {
    return false;
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
