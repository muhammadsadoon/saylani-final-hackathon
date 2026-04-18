import type {
  HelpRequest,
  MessageRecord,
  NotificationRecord,
  PlatformUser,
} from "./types";

type MaybeRecord = Record<string, unknown> | null | undefined;

export type BackendUser = {
  _id?: string;
  id?: string;
  name?: string | null;
  userName?: string | null;
  email?: string | null;
  role?: string | null;
  location?: string | null;
  address?: string | null;
  bio?: string | null;
  trustScore?: number | null;
  badges?: string[] | null;
  skills?: string[] | null;
  interests?: string[] | null;
  contributions?: number | null;
  createdAt?: string | null;
};

function extractId(value: unknown) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record._id === "string") return record._id;
    if (typeof record.id === "string") return record.id;
  }

  return "";
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => String(entry)).filter(Boolean);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function mapRole(role?: string | null) {
  if (role === "need_help" || role === "can_help" || role === "both" || role === "admin") {
    return role;
  }

  return "both";
}

export function mapBackendUser(user: BackendUser): PlatformUser {
  return {
    id: user._id || user.id || "",
    name: user.name || user.userName || "Community Member",
    email: user.email || "",
    password: "",
    role: mapRole(user.role || undefined),
    location: user.location || user.address || "Remote",
    bio: user.bio || "",
    trustScore: user.trustScore ?? 0,
    badges: user.badges || [],
    skills: user.skills || [],
    interests: user.interests || [],
    contributions: user.contributions ?? 0,
    createdAt: user.createdAt || new Date().toISOString(),
  };
}

export function mergeUsers(...collections: PlatformUser[][]) {
  const userMap = new Map<string, PlatformUser>();

  collections.flat().forEach((user) => {
    if (!user.id) return;
    userMap.set(user.id, {
      ...(userMap.get(user.id) || {}),
      ...user,
    });
  });

  return Array.from(userMap.values());
}

export function collectUsersFromRequests(requests: MaybeRecord[]) {
  const users: PlatformUser[] = [];

  requests.forEach((request) => {
    if (!request) return;

    if (isRecord(request.createdBy)) {
      users.push(mapBackendUser(request.createdBy as BackendUser));
    }

    const helpers = Array.isArray(request.helpers) ? request.helpers : [];
    helpers.forEach((helper) => {
      if (isRecord(helper)) {
        users.push(mapBackendUser(helper as BackendUser));
      }
    });
  });

  return users;
}

export function collectUsersFromMessages(messages: MaybeRecord[]) {
  const users: PlatformUser[] = [];

  messages.forEach((message) => {
    if (!message) return;

    if (isRecord(message.senderId)) {
      users.push(mapBackendUser(message.senderId as BackendUser));
    }

    if (isRecord(message.receiverId)) {
      users.push(mapBackendUser(message.receiverId as BackendUser));
    }
  });

  return users;
}

export function mapBackendRequest(request: MaybeRecord): HelpRequest {
  const createdBy = extractId(request?.createdBy);
  const helpers = Array.isArray(request?.helpers)
    ? request.helpers.map((helper) => extractId(helper)).filter(Boolean)
    : [];

  return {
    id: extractId(request) || "",
    title: String(request?.title || ""),
    description: String(request?.description || ""),
    category: String(request?.category || "Community"),
    tags: asStringArray(request?.tags),
    urgency:
      request?.urgency === "low" || request?.urgency === "medium" || request?.urgency === "high"
        ? request.urgency
        : "medium",
    createdBy,
    location: String(request?.location || "Remote"),
    helpers,
    status: request?.status === "completed" ? "completed" : "open",
    aiSummary: String(request?.aiSummary || ""),
    createdAt: String(request?.createdAt || new Date().toISOString()),
  };
}

export function mapBackendMessage(message: MaybeRecord): MessageRecord {
  return {
    id: extractId(message),
    senderId: extractId(message?.senderId),
    receiverId: extractId(message?.receiverId),
    requestId: extractId(message?.requestId),
    message: String(message?.message || ""),
    createdAt: String(message?.createdAt || new Date().toISOString()),
  };
}

export function mapBackendNotification(notification: MaybeRecord): NotificationRecord {
  return {
    id: extractId(notification),
    userId: extractId(notification?.userId),
    type: String(notification?.type || "info"),
    message: String(notification?.message || ""),
    isRead: Boolean(notification?.isRead),
    createdAt: String(notification?.createdAt || new Date().toISOString()),
  };
}
