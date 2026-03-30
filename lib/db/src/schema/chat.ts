import { pgTable, serial, integer, text, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export interface MentionedUser {
  userId: number;
  login: string;
}

export const chatMessagesTable = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  projectRequestId: integer("project_request_id").notNull(),
  senderType: text("sender_type").notNull(),
  senderId: integer("sender_id"),
  senderLogin: text("sender_login"),
  content: text("content").notNull(),
  mentions: json("mentions").$type<MentionedUser[]>().default([]),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessagesTable).omit({ id: true, createdAt: true });
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
