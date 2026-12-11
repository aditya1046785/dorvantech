import "server-only";
import { randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { Secret, TOTP } from "otpauth";
import { decrypt, digest } from "@/lib/auth";
import { db } from "@/lib/db";
import { consumeRateLimit } from "./throttle";

async function verifySecondFactor(
  owner: { totpSecret: string; recoveryCodes: string[] },
  code: string,
): Promise<{ ok: true } | { error: string }> {
  const otp = new TOTP({ secret: Secret.fromBase32(decrypt(owner.totpSecret)) });
  const recovery = digest(code);
  const isRecovery = owner.recoveryCodes.includes(recovery);
  const delta = isRecovery ? 0 : otp.validate({ token: code, window: 1 });
  if (delta === null) {
    return { error: "Unable to sign in. Check your credentials." };
  }
  const step = BigInt(Math.floor(Date.now() / 30000) + delta);
  const used = isRecovery
    ? await db.adminUser.updateMany({
        where: { id: "owner", recoveryCodes: { equals: owner.recoveryCodes } },
        data: { recoveryCodes: owner.recoveryCodes.filter((c) => c !== recovery) },
      })
    : await db.adminUser.updateMany({
        where: { id: "owner", lastTotpStep: { lt: step } },
        data: { lastTotpStep: step },
      });
  if (!used.count) {
    return { error: "Code already used. Wait for the next code." };
  }
  return { ok: true };
}

export async function authenticateOwner(
  email: string,
  password: string,
  code: string,
): Promise<{ token: string } | { error: string }> {
  if (!(await consumeRateLimit("owner-login", 5, 900_000))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  const owner = await db.adminUser.findUnique({ where: { id: "owner" } });
  if (
    password.length > 256 ||
    !owner ||
    owner.email !== email.toLowerCase() ||
    !(await verify(owner.passwordHash, password))
  ) {
    return { error: "Unable to sign in. Check your credentials." };
  }
  const secondFactor = await verifySecondFactor(owner, code);
  if ("error" in secondFactor) return secondFactor;

  const token = randomBytes(32).toString("hex");
  await db.session.create({
    data: {
      id: digest(token),
      userId: owner.id,
      expiresAt: new Date(Date.now() + 43200000),
    },
  });
  return { token };
}

export async function deleteOwnerSession(sessionId: string): Promise<void> {
  await db.session.delete({ where: { id: sessionId } });
}

export async function updateOwnerPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ error?: string }> {
  const owner = await db.adminUser.findUniqueOrThrow({ where: { id: "owner" } });
  if (!(await verify(owner.passwordHash, currentPassword))) {
    return { error: "Current password is incorrect." };
  }
  if (newPassword.length < 16 || newPassword.length > 256) {
    return { error: "Use 16–256 characters." };
  }
  await db.$transaction([
    db.adminUser.update({
      where: { id: "owner" },
      data: { passwordHash: await hash(newPassword) },
    }),
    db.session.deleteMany(),
    db.auditLog.create({ data: { action: "password-changed" } }),
  ]);
  return {};
}

export async function revokeAllOwnerSessions(): Promise<void> {
  await db.session.deleteMany();
}

export async function countActiveOwnerSessions(): Promise<number> {
  return db.session.count({
    where: {
      expiresAt: { gt: new Date() },
      lastSeen: { gt: new Date(Date.now() - 1800000) },
    },
  });
}
