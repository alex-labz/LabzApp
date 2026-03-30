import { pgTable, serial, integer, text, timestamp, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import type { MentionedUser } from "./chat";

export const campaignChatsTable = pgTable("campaign_chats", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  submissionId: integer("submission_id").notNull(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const campaignChatMessagesTable = pgTable("campaign_chat_messages", {
  id: serial("id").primaryKey(),
  chatId: integer("chat_id").notNull(),
  senderType: text("sender_type").notNull(),
  senderId: integer("sender_id"),
  senderLogin: text("sender_login"),
  content: text("content").notNull(),
  mentions: json("mentions").$type<MentionedUser[]>().default([]),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCampaignChatSchema = createInsertSchema(campaignChatsTable).omit({ id: true, createdAt: true });
export const insertCampaignChatMessageSchema = createInsertSchema(campaignChatMessagesTable).omit({ id: true, createdAt: true });

export type InsertCampaignChat = z.infer<typeof insertCampaignChatSchema>;
export type InsertCampaignChatMessage = z.infer<typeof insertCampaignChatMessageSchema>;
export type CampaignChat = typeof campaignChatsTable.$inferSelect;
export type CampaignChatMessage = typeof campaignChatMessagesTable.$inferSelect;
