import { Router, type IRouter } from "express";
import { db, campaignChatsTable, campaignChatMessagesTable, usersTable, campaignSubmissionsTable, campaignsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

function parseMentions(content: string, allUsers: Array<{ id: number; login: string }>) {
  const mentionRegex = /@(\w+)/g;
  const mentions: Array<{ userId: number; login: string }> = [];
  let match;
  while ((match = mentionRegex.exec(content)) !== null) {
    const login = match[1];
    const user = allUsers.find(u => u.login.toLowerCase() === login.toLowerCase());
    if (user && !mentions.find(m => m.userId === user.id)) {
      mentions.push({ userId: user.id, login: user.login });
    }
  }
  return mentions;
}

function formatChat(c: typeof campaignChatsTable.$inferSelect) {
  return {
    id: c.id,
    campaignId: c.campaignId,
    submissionId: c.submissionId,
    userId: c.userId,
    title: c.title,
    status: c.status,
    createdAt: c.createdAt.toISOString(),
  };
}

function formatMsg(m: typeof campaignChatMessagesTable.$inferSelect) {
  return {
    id: m.id,
    chatId: m.chatId,
    senderType: m.senderType,
    senderId: m.senderId ?? null,
    senderLogin: m.senderLogin ?? null,
    content: m.content,
    mentions: m.mentions ?? [],
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  };
}

router.get("/campaign-chats", async (_req, res) => {
  const chats = await db.select().from(campaignChatsTable).orderBy(desc(campaignChatsTable.createdAt));
  res.json(chats.map(formatChat));
});

router.get("/campaign-chats/user/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);
  const chats = await db.select().from(campaignChatsTable)
    .where(eq(campaignChatsTable.userId, userId))
    .orderBy(desc(campaignChatsTable.createdAt));
  res.json(chats.map(formatChat));
});

router.post("/campaign-chats", async (req, res) => {
  const { campaignId, submissionId, userId, title } = req.body;
  if (!campaignId || !submissionId || !userId || !title) {
    res.status(400).json({ error: "campaignId, submissionId, userId, title required" });
    return;
  }

  const existing = await db.select({ id: campaignChatsTable.id })
    .from(campaignChatsTable)
    .where(eq(campaignChatsTable.submissionId, submissionId))
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "Chat already exists for this submission", chatId: existing[0].id });
    return;
  }

  const [chat] = await db.insert(campaignChatsTable).values({
    campaignId, submissionId, userId, title, status: "active",
  }).returning();

  res.status(201).json(formatChat(chat));
});

router.patch("/campaign-chats/:id/status", async (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  if (!["active", "closed", "archived"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  const [chat] = await db.update(campaignChatsTable)
    .set({ status })
    .where(eq(campaignChatsTable.id, id))
    .returning();
  if (!chat) { res.status(404).json({ error: "Chat not found" }); return; }
  res.json(formatChat(chat));
});

router.get("/campaign-chats/:id/messages", async (req, res) => {
  const chatId = parseInt(req.params.id);
  const messages = await db.select().from(campaignChatMessagesTable)
    .where(eq(campaignChatMessagesTable.chatId, chatId))
    .orderBy(campaignChatMessagesTable.createdAt);
  res.json(messages.map(formatMsg));
});

router.post("/campaign-chats/:id/messages", async (req, res) => {
  const chatId = parseInt(req.params.id);
  const { senderType, senderId, senderLogin, content } = req.body;

  if (!senderType || !content?.trim()) {
    res.status(400).json({ error: "senderType and content required" });
    return;
  }
  if (!["user", "admin"].includes(senderType)) {
    res.status(400).json({ error: "senderType must be 'user' or 'admin'" });
    return;
  }

  const [chatExists] = await db.select({ id: campaignChatsTable.id })
    .from(campaignChatsTable)
    .where(eq(campaignChatsTable.id, chatId))
    .limit(1);

  if (!chatExists) { res.status(404).json({ error: "Chat not found" }); return; }

  const allUsers = await db.select({ id: usersTable.id, login: usersTable.login }).from(usersTable);
  const mentions = parseMentions(content.trim(), allUsers);

  const [msg] = await db.insert(campaignChatMessagesTable).values({
    chatId,
    senderType,
    senderId: senderId ?? null,
    senderLogin: senderLogin ?? null,
    content: content.trim(),
    mentions,
    isRead: false,
  }).returning();

  res.status(201).json(formatMsg(msg));
});

router.patch("/campaign-chats/:id/messages/read", async (req, res) => {
  const chatId = parseInt(req.params.id);
  await db.update(campaignChatMessagesTable)
    .set({ isRead: true })
    .where(eq(campaignChatMessagesTable.chatId, chatId));
  res.json({ success: true });
});

router.get("/campaign-chats/unread/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);
  const chats = await db.select({ id: campaignChatsTable.id })
    .from(campaignChatsTable)
    .where(eq(campaignChatsTable.userId, userId));

  let unreadCount = 0;
  for (const chat of chats) {
    const msgs = await db.select({ isRead: campaignChatMessagesTable.isRead, senderType: campaignChatMessagesTable.senderType })
      .from(campaignChatMessagesTable)
      .where(eq(campaignChatMessagesTable.chatId, chat.id));
    unreadCount += msgs.filter(m => !m.isRead && m.senderType === "admin").length;
  }
  res.json({ unreadCount });
});

export default router;
