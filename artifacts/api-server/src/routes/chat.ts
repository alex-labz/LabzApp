import { Router, type IRouter } from "express";
import { db, chatMessagesTable, projectRequestsTable, usersTable } from "@workspace/db";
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

router.get("/chat/:requestId", async (req, res) => {
  const requestId = parseInt(req.params.requestId);
  if (isNaN(requestId)) { res.status(400).json({ error: "Invalid requestId" }); return; }

  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.projectRequestId, requestId))
    .orderBy(chatMessagesTable.createdAt);

  res.json(messages.map(m => ({
    id: m.id,
    projectRequestId: m.projectRequestId,
    senderType: m.senderType,
    senderId: m.senderId ?? null,
    senderLogin: m.senderLogin ?? null,
    content: m.content,
    mentions: m.mentions ?? [],
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/chat/:requestId", async (req, res) => {
  const requestId = parseInt(req.params.requestId);
  if (isNaN(requestId)) { res.status(400).json({ error: "Invalid requestId" }); return; }

  const { senderType, senderId, senderLogin, content } = req.body;
  if (!senderType || !content?.trim()) {
    res.status(400).json({ error: "senderType and content are required" });
    return;
  }
  if (!["user", "admin"].includes(senderType)) {
    res.status(400).json({ error: "senderType must be 'user' or 'admin'" });
    return;
  }

  const request = await db.select({ id: projectRequestsTable.id, status: projectRequestsTable.status })
    .from(projectRequestsTable)
    .where(eq(projectRequestsTable.id, requestId))
    .limit(1);

  if (!request.length) { res.status(404).json({ error: "Project request not found" }); return; }

  const allUsers = await db.select({ id: usersTable.id, login: usersTable.login }).from(usersTable);
  const mentions = parseMentions(content.trim(), allUsers);

  const [msg] = await db.insert(chatMessagesTable).values({
    projectRequestId: requestId,
    senderType,
    senderId: senderId ?? null,
    senderLogin: senderLogin ?? null,
    content: content.trim(),
    mentions,
    isRead: false,
  }).returning();

  res.status(201).json({
    id: msg.id,
    projectRequestId: msg.projectRequestId,
    senderType: msg.senderType,
    senderId: msg.senderId ?? null,
    senderLogin: msg.senderLogin ?? null,
    content: msg.content,
    mentions: msg.mentions ?? [],
    isRead: msg.isRead,
    createdAt: msg.createdAt.toISOString(),
  });
});

router.patch("/chat/:requestId/read", async (req, res) => {
  const requestId = parseInt(req.params.requestId);
  if (isNaN(requestId)) { res.status(400).json({ error: "Invalid requestId" }); return; }

  await db.update(chatMessagesTable)
    .set({ isRead: true })
    .where(eq(chatMessagesTable.projectRequestId, requestId));

  res.json({ success: true });
});

router.get("/chat/unread/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);
  const requests = await db.select({ id: projectRequestsTable.id })
    .from(projectRequestsTable)
    .where(eq(projectRequestsTable.userId, userId));

  const requestIds = requests.map(r => r.id);
  let unreadCount = 0;
  for (const rid of requestIds) {
    const msgs = await db.select({ id: chatMessagesTable.id, isRead: chatMessagesTable.isRead, senderType: chatMessagesTable.senderType })
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.projectRequestId, rid));
    unreadCount += msgs.filter(m => !m.isRead && m.senderType === "admin").length;
  }
  res.json({ unreadCount });
});

export default router;
