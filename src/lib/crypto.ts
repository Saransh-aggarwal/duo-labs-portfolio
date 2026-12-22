import crypto from "node:crypto";

const PREFIX = "v1";

function getRawSecret(): string | null {
  return (
    process.env.ENCRYPTION_KEY ||
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    null
  );
}

export function hasCustomEncryptionKey(): boolean {
  return getRawSecret() !== null;
}

function deriveKey(): Buffer {
  const secret =
    getRawSecret() || "duo-labs-local-dev-secret-change-in-production";
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptSecret(plaintext: string): string {
  const key = deriveKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSecret(payload: string | undefined | null): string | null {
  if (!payload) return null;
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== PREFIX) return null;
  try {
    const [, ivB64, tagB64, cipherB64] = parts;
    const key = deriveKey();
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivB64, "base64")
    );
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(cipherB64, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}
