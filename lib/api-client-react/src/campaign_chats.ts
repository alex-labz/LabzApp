import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";
import type { CampaignChat, CampaignChatMessage } from "./generated/api.schemas";

export const useListCampaignChats = () =>
  useQuery<CampaignChat[]>({
    queryKey: ["/api/campaign-chats"],
    queryFn: () => customFetch("/api/campaign-chats"),
  });

export const useListUserCampaignChats = (userId: number | null | undefined) =>
  useQuery<CampaignChat[]>({
    queryKey: ["/api/campaign-chats/user", userId],
    queryFn: () => customFetch(`/api/campaign-chats/user/${userId}`),
    enabled: !!userId,
    refetchInterval: 15000,
  });

export const useCreateCampaignChat = () => {
  const qc = useQueryClient();
  return useMutation<CampaignChat, { error: string; chatId?: number }, { campaignId: number; submissionId: number; userId: number; title: string }>({
    mutationFn: (data) =>
      customFetch("/api/campaign-chats", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/campaign-chats"] });
      qc.invalidateQueries({ queryKey: ["/api/campaign-chats/user", vars.userId] });
    },
  });
};

export const useUpdateCampaignChatStatus = () => {
  const qc = useQueryClient();
  return useMutation<CampaignChat, unknown, { id: number; status: string }>({
    mutationFn: ({ id, status }) =>
      customFetch(`/api/campaign-chats/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/campaign-chats"] });
    },
  });
};

export const useGetCampaignChatMessages = (chatId: number | null | undefined) =>
  useQuery<CampaignChatMessage[]>({
    queryKey: ["/api/campaign-chats/messages", chatId],
    queryFn: () => customFetch(`/api/campaign-chats/${chatId}/messages`),
    enabled: !!chatId,
    refetchInterval: 5000,
  });

export const useSendCampaignChatMessage = () => {
  const qc = useQueryClient();
  return useMutation<CampaignChatMessage, unknown, { chatId: number; senderType: string; senderId?: number; senderLogin?: string; content: string }>({
    mutationFn: ({ chatId, senderType, senderId, senderLogin, content }) =>
      customFetch(`/api/campaign-chats/${chatId}/messages`, {
        method: "POST",
        body: JSON.stringify({ senderType, senderId, senderLogin, content }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/campaign-chats/messages", vars.chatId] });
    },
  });
};

export const useMarkCampaignChatRead = () => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { chatId: number }>({
    mutationFn: ({ chatId }) =>
      customFetch(`/api/campaign-chats/${chatId}/messages/read`, { method: "PATCH" }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/campaign-chats/messages", vars.chatId] });
    },
  });
};

export const useGetCampaignChatUnreadCount = (userId: number | null | undefined) =>
  useQuery<{ unreadCount: number }>({
    queryKey: ["/api/campaign-chats/unread", userId],
    queryFn: () => customFetch(`/api/campaign-chats/unread/${userId}`),
    enabled: !!userId,
    refetchInterval: 10000,
  });

export const useGetUnreadCount = (userId: number | null | undefined) =>
  useQuery<{ unreadCount: number }>({
    queryKey: ["/api/campaign-chats/unread", userId],
    queryFn: () => customFetch(`/api/campaign-chats/unread/${userId}`),
    enabled: !!userId,
    refetchInterval: 10000,
  });
