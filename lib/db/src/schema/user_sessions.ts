import { pgTable, serial, integer, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const userSessionsTable = pgTable("user_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  sessionId: text("session_id").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  endedAt: timestamp("ended_at"),
  pageViews: integer("page_views").notNull().default(0),
  userAgent: text("user_agent"),
  platform: text("platform"),
  language: text("language"),
  screenWidth: integer("screen_width"),
  screenHeight: integer("screen_height"),
  referrer: text("referrer"),
  ipAddress: text("ip_address"),
  events: jsonb("events").$type<Array<{ type: string; page: string; ts: number }>>().notNull().default([]),
});

export const insertUserSessionSchema = createInsertSchema(userSessionsTable).omit({ id: true, startedAt: true, lastActiveAt: true });
export type InsertUserSession = z.infer<typeof insertUserSessionSchema>;
export type UserSession = typeof userSessionsTable.$inferSelect;
