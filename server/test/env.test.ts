import { describe, expect, it } from "vitest";
import { envSchema } from "../src/config/env.js";

const base = {
  NODE_ENV: "production",
  CLIENT_URL: "https://marketplace.example",
  DATABASE_URL: "postgresql://user:pass@localhost:5432/marketplace",
  REDIS_URL: "redis://localhost:6379",
  JWT_ACCESS_SECRET: "a".repeat(48),
  EMAIL_PROVIDER: "brevo",
  BREVO_API_KEY: "a-real-brevo-key",
  STORAGE_PROVIDER: "memory",
};

function paths(result: ReturnType<typeof envSchema.safeParse>): string[] {
  if (result.success) return [];

  return result.error.issues.map((issue) => issue.path.join("."));
}

describe("production environment validation", () => {
  it("rejects the built-in webhook and cron secrets", () => {
    const result = envSchema.safeParse(base);

    expect(result.success).toBe(false);
    expect(paths(result)).toEqual(
      expect.arrayContaining(["WEBHOOK_SECRET", "CRON_SECRET"]),
    );
  });

  it("rejects placeholder secrets from .env.example", () => {
    const result = envSchema.safeParse({
      ...base,
      WEBHOOK_SECRET: "replace-with-a-long-random-webhook-secret",
      CRON_SECRET: "replace-with-a-long-random-cron-secret",
    });

    expect(result.success).toBe(false);
    expect(paths(result)).toEqual(
      expect.arrayContaining(["WEBHOOK_SECRET", "CRON_SECRET"]),
    );
  });

  it("accepts real secrets", () => {
    const result = envSchema.safeParse({
      ...base,
      WEBHOOK_SECRET: "a-unique-webhook-secret-9f8e7d6c5b4a",
      CRON_SECRET: "a-unique-cron-secret-1a2b3c4d5e6f",
    });

    expect(result.success).toBe(true);
  });
});
