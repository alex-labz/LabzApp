import { Router, type IRouter, type Request } from "express";
import { db, userSessionsTable, usersTable, projectRequestsTable, applicationsTable } from "@workspace/db";
import { eq, desc, gte, sql } from "drizzle-orm";

const router: IRouter = Router();

function getClientIp(req: Request): string | null {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) {
    const ip = Array.isArray(forwarded) ? forwarded[0] : forwarded.split(",")[0];
    return ip.trim();
  }
  return req.socket?.remoteAddress ?? null;
}

router.post("/analytics/session/start", async (req, res) => {
  const { userId, sessionId, userAgent, platform, language, screenWidth, screenHeight, referrer } = req.body;
  if (!userId || !sessionId) { res.status(400).json({ error: "userId and sessionId required" }); return; }

  const ip = getClientIp(req);

  const existing = await db.select({ id: userSessionsTable.id })
    .from(userSessionsTable)
    .where(eq(userSessionsTable.sessionId, sessionId))
    .limit(1);

  if (existing.length > 0) {
    await db.update(userSessionsTable)
      .set({ lastActiveAt: new Date() })
      .where(eq(userSessionsTable.sessionId, sessionId));
    res.json({ resumed: true });
    return;
  }

  await db.update(usersTable)
    .set({ lastSeen: new Date(), ipAddress: ip || undefined })
    .where(eq(usersTable.id, userId));

  const [session] = await db.insert(userSessionsTable).values({
    userId,
    sessionId,
    userAgent: userAgent || null,
    platform: platform || null,
    language: language || null,
    screenWidth: screenWidth || null,
    screenHeight: screenHeight || null,
    referrer: referrer || null,
    ipAddress: ip || null,
    pageViews: 0,
    events: [],
  }).returning();

  res.status(201).json({ id: session.id, sessionId: session.sessionId });
});

router.post("/analytics/session/event", async (req, res) => {
  const { sessionId, type, page } = req.body;
  if (!sessionId || !type) { res.status(400).json({ error: "sessionId and type required" }); return; }

  const [session] = await db.select()
    .from(userSessionsTable)
    .where(eq(userSessionsTable.sessionId, sessionId))
    .limit(1);

  if (!session) { res.status(404).json({ error: "Session not found" }); return; }

  const newEvent = { type, page: page || "", ts: Date.now() };
  const updatedEvents = [...(session.events || []), newEvent];
  const newPageViews = type === "pageview" ? (session.pageViews + 1) : session.pageViews;

  await db.update(userSessionsTable)
    .set({ events: updatedEvents, pageViews: newPageViews, lastActiveAt: new Date() })
    .where(eq(userSessionsTable.sessionId, sessionId));

  res.json({ success: true });
});

router.post("/analytics/session/end", async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) { res.status(400).json({ error: "sessionId required" }); return; }

  await db.update(userSessionsTable)
    .set({ endedAt: new Date(), lastActiveAt: new Date() })
    .where(eq(userSessionsTable.sessionId, sessionId));

  res.json({ success: true });
});

router.get("/analytics/admin", async (_req, res) => {
  const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
  const totalRequests = await db.select({ count: sql<number>`count(*)` }).from(projectRequestsTable);
  const approvedRequests = await db.select({ count: sql<number>`count(*)` }).from(projectRequestsTable).where(eq(projectRequestsTable.status, "approved"));
  const totalApps = await db.select({ count: sql<number>`count(*)` }).from(applicationsTable);
  const verifiedApps = await db.select({ count: sql<number>`count(*)` }).from(applicationsTable).where(eq(applicationsTable.status, "verified"));

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const activeSessions = await db.select({ count: sql<number>`count(*)` })
    .from(userSessionsTable)
    .where(gte(userSessionsTable.lastActiveAt, sevenDaysAgo));

  const platformCountsRaw = await db.select({ platform: userSessionsTable.platform })
    .from(userSessionsTable)
    .where(gte(userSessionsTable.lastActiveAt, sevenDaysAgo));

  const platformCounts: Record<string, number> = {};
  for (const s of platformCountsRaw) {
    const p = s.platform ?? "Unknown";
    platformCounts[p] = (platformCounts[p] ?? 0) + 1;
  }

  const recentUsers = await db.select({
    login: usersTable.login,
    rank: usersTable.rank,
    createdAt: usersTable.createdAt,
    lastSeen: usersTable.lastSeen,
    ipAddress: usersTable.ipAddress,
    bio: usersTable.bio,
  })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(10);

  res.json({
    totalUsers: Number(totalUsers[0]?.count ?? 0),
    activeSessions: Number(activeSessions[0]?.count ?? 0),
    platformCounts,
    recentUsers: recentUsers.map(u => ({
      login: u.login,
      rank: u.rank,
      createdAt: u.createdAt.toISOString(),
      lastSeen: u.lastSeen ? u.lastSeen.toISOString() : null,
      ipAddress: u.ipAddress,
      bio: u.bio,
    })),
    totalRequests: Number(totalRequests[0]?.count ?? 0),
    approvedRequests: Number(approvedRequests[0]?.count ?? 0),
    totalApps: Number(totalApps[0]?.count ?? 0),
    verifiedApps: Number(verifiedApps[0]?.count ?? 0),
  });
});

export default router;
