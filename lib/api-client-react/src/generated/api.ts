/**
 * Labz8 Platform - Generated API hooks
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import { customFetch } from "../custom-fetch";
import type {
  HealthStatus,
  Kol, KolInput,
  Campaign, CampaignInput,
  Case, CaseInput,
  AuthInput, AuthUser, ErrorResponse,
  Application, ApplicationInput, ApplicationStatusUpdate,
  Section, SectionInput,
  Tag, TagInput,
  UserProfile, UserProfileUpdate, UserRankUpdate,
  Post, PostInput,
} from "./api.schemas";

// ─── Health ───────────────────────────────────────────────────────────────────

export const useHealthCheck = (options?: Partial<UseQueryOptions<HealthStatus>>) =>
  useQuery<HealthStatus>({
    queryKey: ["/api/healthz"],
    queryFn: () => customFetch("/api/healthz"),
    ...options,
  });

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const useRegister = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<AuthUser, ErrorResponse, { data: AuthInput }, TContext>;
}) =>
  useMutation<AuthUser, ErrorResponse, { data: AuthInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
    ...options?.mutation,
  });

export const useLogin = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<AuthUser, ErrorResponse, { data: AuthInput }, TContext>;
}) =>
  useMutation<AuthUser, ErrorResponse, { data: AuthInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
    ...options?.mutation,
  });

// ─── KOLs ─────────────────────────────────────────────────────────────────────

export const useListKols = (options?: Partial<UseQueryOptions<Kol[]>>) =>
  useQuery<Kol[]>({
    queryKey: ["/api/kols"],
    queryFn: () => customFetch("/api/kols"),
    ...options,
  });

export const useCreateKol = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Kol, unknown, { data: KolInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Kol, unknown, { data: KolInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/kols", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/kols"] }),
    ...options?.mutation,
  });
};

export const useUpdateKol = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Kol, unknown, { id: number; data: KolInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Kol, unknown, { id: number; data: KolInput }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/kols/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/kols"] }),
    ...options?.mutation,
  });
};

export const useDeleteKol = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/kols/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/kols"] }),
    ...options?.mutation,
  });
};

// ─── Campaigns ────────────────────────────────────────────────────────────────

export const useListCampaigns = (options?: Partial<UseQueryOptions<Campaign[]>>) =>
  useQuery<Campaign[]>({
    queryKey: ["/api/campaigns"],
    queryFn: () => customFetch("/api/campaigns"),
    ...options,
  });

export const useCreateCampaign = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Campaign, unknown, { data: CampaignInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Campaign, unknown, { data: CampaignInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/campaigns", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/campaigns"] }),
    ...options?.mutation,
  });
};

export const useUpdateCampaign = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Campaign, unknown, { id: number; data: CampaignInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Campaign, unknown, { id: number; data: CampaignInput }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/campaigns/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/campaigns"] }),
    ...options?.mutation,
  });
};

export const useDeleteCampaign = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/campaigns/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/campaigns"] }),
    ...options?.mutation,
  });
};

// ─── Cases ────────────────────────────────────────────────────────────────────

export const useListCases = (options?: Partial<UseQueryOptions<Case[]>>) =>
  useQuery<Case[]>({
    queryKey: ["/api/cases"],
    queryFn: () => customFetch("/api/cases"),
    ...options,
  });

export const useCreateCase = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Case, unknown, { data: CaseInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Case, unknown, { data: CaseInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/cases", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/cases"] }),
    ...options?.mutation,
  });
};

export const useUpdateCase = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Case, unknown, { id: number; data: CaseInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Case, unknown, { id: number; data: CaseInput }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/cases/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/cases"] }),
    ...options?.mutation,
  });
};

export const useDeleteCase = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/cases/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/cases"] }),
    ...options?.mutation,
  });
};

// ─── Applications ─────────────────────────────────────────────────────────────

export const useListApplications = (options?: Partial<UseQueryOptions<Application[]>>) =>
  useQuery<Application[]>({
    queryKey: ["/api/applications"],
    queryFn: () => customFetch("/api/applications"),
    ...options,
  });

export const useCreateApplication = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Application, unknown, { data: ApplicationInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Application, unknown, { data: ApplicationInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/applications", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/applications"] }),
    ...options?.mutation,
  });
};

export const useUpdateApplicationStatus = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Application, unknown, { id: number; data: ApplicationStatusUpdate }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Application, unknown, { id: number; data: ApplicationStatusUpdate }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/applications/${id}/status`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/applications"] }),
    ...options?.mutation,
  });
};

export const useListUserApplications = (userId: number | null | undefined, options?: Partial<UseQueryOptions<Application[]>>) =>
  useQuery<Application[]>({
    queryKey: ["/api/applications/user", userId],
    queryFn: () => customFetch(`/api/applications/user/${userId}`),
    enabled: !!userId,
    ...options,
  });

// ─── Sections ─────────────────────────────────────────────────────────────────

export const useListSections = (options?: Partial<UseQueryOptions<Section[]>>) =>
  useQuery<Section[]>({
    queryKey: ["/api/sections"],
    queryFn: () => customFetch("/api/sections"),
    ...options,
  });

export const useCreateSection = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Section, unknown, { data: SectionInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Section, unknown, { data: SectionInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/sections", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/sections"] }),
    ...options?.mutation,
  });
};

export const useUpdateSection = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Section, unknown, { id: number; data: SectionInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Section, unknown, { id: number; data: SectionInput }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/sections/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/sections"] }),
    ...options?.mutation,
  });
};

export const useDeleteSection = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/sections/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/sections"] }),
    ...options?.mutation,
  });
};

// ─── Tags ─────────────────────────────────────────────────────────────────────

export const useListTags = (options?: Partial<UseQueryOptions<Tag[]>>) =>
  useQuery<Tag[]>({
    queryKey: ["/api/tags"],
    queryFn: () => customFetch("/api/tags"),
    ...options,
  });

export const useCreateTag = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Tag, unknown, { data: TagInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Tag, unknown, { data: TagInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/tags", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/tags"] }),
    ...options?.mutation,
  });
};

export const useUpdateTag = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Tag, unknown, { id: number; data: TagInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Tag, unknown, { id: number; data: TagInput }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/tags/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/tags"] }),
    ...options?.mutation,
  });
};

export const useDeleteTag = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/tags/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/tags"] }),
    ...options?.mutation,
  });
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const useListUsers = (options?: Partial<UseQueryOptions<UserProfile[]>>) =>
  useQuery<UserProfile[]>({
    queryKey: ["/api/users"],
    queryFn: () => customFetch("/api/users"),
    ...options,
  });

export const useGetUser = (id: number | null | undefined, options?: Partial<UseQueryOptions<UserProfile>>) =>
  useQuery<UserProfile>({
    queryKey: ["/api/users", id],
    queryFn: () => customFetch(`/api/users/${id}`),
    enabled: !!id,
    ...options,
  });

export const useUpdateUserProfile = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<UserProfile, unknown, { id: number; data: UserProfileUpdate }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<UserProfile, unknown, { id: number; data: UserProfileUpdate }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/users/${id}/profile`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/users"] });
      qc.invalidateQueries({ queryKey: ["/api/users", vars.id] });
    },
    ...options?.mutation,
  });
};

export const useUpdateUserRank = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<UserProfile, unknown, { id: number; data: UserRankUpdate }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<UserProfile, unknown, { id: number; data: UserRankUpdate }, TContext>({
    mutationFn: ({ id, data }) => customFetch(`/api/users/${id}/rank`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/users"] }),
    ...options?.mutation,
  });
};

export const useUpdateUserChatStatus = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<UserProfile, unknown, { id: number; chatStatus: string }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<UserProfile, unknown, { id: number; chatStatus: string }, TContext>({
    mutationFn: ({ id, chatStatus }) => customFetch(`/api/users/${id}/chat-status`, { method: "PATCH", body: JSON.stringify({ chatStatus }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/users"] }),
    ...options?.mutation,
  });
};

export const usePingUser = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) =>
  useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/users/${id}/ping`, { method: "POST" }),
    ...options?.mutation,
  });

// ─── Posts ────────────────────────────────────────────────────────────────────

export const useListPosts = (options?: Partial<UseQueryOptions<Post[]>>) =>
  useQuery<Post[]>({
    queryKey: ["/api/posts"],
    queryFn: () => customFetch("/api/posts"),
    ...options,
  });

export const useCreatePost = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<Post, unknown, { data: PostInput }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<Post, unknown, { data: PostInput }, TContext>({
    mutationFn: ({ data }) => customFetch("/api/posts", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/posts"] }),
    ...options?.mutation,
  });
};

export const useDeletePost = <TContext = unknown>(options?: {
  mutation?: UseMutationOptions<unknown, unknown, { id: number }, TContext>;
}) => {
  const qc = useQueryClient();
  return useMutation<unknown, unknown, { id: number }, TContext>({
    mutationFn: ({ id }) => customFetch(`/api/posts/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/posts"] }),
    ...options?.mutation,
  });
};
