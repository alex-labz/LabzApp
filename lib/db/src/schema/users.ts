import { pgTable, serial, text, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface UserLink {
  title: string;
  url: string;
}

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  login: text("login").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rank: text("rank").default("beginner"),
  evmWallet: text("evm_wallet"),
  bio: text("bio"),
  links: json("links").$type<UserLink[]>().default([]),
  ipAddress: text("ip_address"),
  lastSeen: timestamp("last_seen"),
  chatStatus: text("chat_status"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
