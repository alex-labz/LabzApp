import { useMutation, useQuery } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";

export interface AdminAnalytics {
  totalUsers: number;
  activeSessions: number;
  platformCounts: Record<string, number>;
  recentUsers: Array<{
    login: string;
    rank: string | null;
    createdAt: string;
    lastSeen: string | null;
    ipAddress: string | null;
    bio: string | null;
  }>;
  totalRequests: number;
  approvedRequests: number;
  totalApps: number;
  verifiedApps: number;
}

export const useGetAdminAnalytics = () =>
  useQuery<AdminAnalytics>({
    queryKey: ["/api/analytics/admin"],
    queryFn: () => customFetch("/api/analytics/admin"),
    refetchInterval: 30000,
  });

export const useStartSession = () =>
  useMutation<{ id: number; sessionId: string } | { resumed: boolean }, unknown, {
    userId: number;
    sessionId: string;
    userAgent?: string;
    platform?: string;
    language?: string;
    screenWidth?: number;
    screenHeight?: number;
    referrer?: string;
  }>({
    mutationFn: (data) =>
      customFetch("/api/analytics/session/start", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });

export const useTrackEvent = () =>
  useMutation<{ success: boolean }, unknown, { sessionId: string; type: string; page?: string }>({
    mutationFn: (data) =>
      customFetch("/api/analytics/session/event", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });

export const useEndSession = () =>
  useMutation<{ success: boolean }, unknown, { sessionId: string }>({
    mutationFn: (data) =>
      customFetch("/api/analytics/session/end", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });
