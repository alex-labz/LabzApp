import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";
import type { ChatMessage } from "./generated/api.schemas";

export const useGetChatMessages = (requestId: number | null | undefined) =>
  useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", requestId],
    queryFn: () => customFetch(`/api/chat/${requestId}`),
    enabled: !!requestId,
    refetchInterval: 5000,
  });

export const useSendChatMessage = () => {
  const qc = useQueryClient();
  return useMutation<ChatMessage, unknown, { requestId: number; senderType: string; senderId?: number; senderLogin?: string; content: string }>({
    mutationFn: ({ requestId, senderType, senderId, senderLogin, content }) =>
      customFetch(`/api/chat/${requestId}`, {
        method: "POST",
        body: JSON.stringify({ senderType, senderId, senderLogin, content }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/chat", vars.requestId] });
    },
  });
};

export const useMarkChatRead = () => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { requestId: number; senderType: string }>({
    mutationFn: ({ requestId, senderType }) =>
      customFetch(`/api/chat/${requestId}/read`, { method: "PATCH", body: JSON.stringify({ senderType }) }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/chat", vars.requestId] });
    },
  });
};

export const useGetUnreadChatCount = (userId: number | null | undefined) =>
  useQuery<{ unreadCount: number }>({
    queryKey: ["/api/chat/unread", userId],
    queryFn: () => customFetch(`/api/chat/unread/${userId}`),
    enabled: !!userId,
    refetchInterval: 10000,
  });
