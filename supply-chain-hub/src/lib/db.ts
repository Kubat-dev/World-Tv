import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const store = globalThis as unknown as { prisma?: PrismaClient };

function connect(): PrismaClient {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
}

/** One client per process; kept on globalThis so dev reloads don't open new pools. */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_, key) {
    const client = (store.prisma ??= connect());
    const value = Reflect.get(client, key);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
export type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];
