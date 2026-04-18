import type { ApiResult } from "./auth-api";
import type {
  HelpRequest,
  PlatformUser,
  MessageRecord,
  NotificationRecord,
  UserRole,
  RequestStatus,
} from "./types";
import { getStoredToken } from "./auth-api";
import { getApiBaseUrl } from "./env";

const API_BASE_URL = getApiBaseUrl();

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const token = getStoredToken();
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const payload = await response.json();

    if (!response.ok || payload.success === false) {
      return {
        ok: false,
        message: payload.message || "API request failed",
      };
    }

    return {
      ok: true,
      message: payload.message || "Success",
      data: payload as T,
    };
  } catch (error) {
    return {
      ok: false,
      message: "Backend connection failed. Check server.",
    };
  }
}

// Requests
export async function getRequests() {
  return apiRequest<HelpRequest[]>("/requests");
}

export async function createRequest(input: {
  title: string;
  description: string;
  category?: string;
  tags?: string[];
  urgency?: "low" | "medium" | "high";
  location?: string;
}) {
  return apiRequest<{ request: HelpRequest }>("/requests", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function joinRequest(requestId: string) {
  return apiRequest(`/requests/${requestId}/join`, { method: "PATCH" });
}

export async function solveRequest(requestId: string) {
  return apiRequest(`/requests/${requestId}/solve`, { method: "PATCH" });
}

export interface RequestDetail {
  id: string;
  // full request fields from backend
}

// Users / Profile
export async function updateProfile(input: {
  name?: string;
  location?: string;
  skills?: string[];
  interests?: string[];
  bio?: string;
}) {
  return apiRequest("/users/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function getLeaderboard(): Promise<ApiResult<PlatformUser[]>> {
  const result = await apiRequest<PlatformUser[]>("/leaderboard");
  // map backend users to PlatformUser if needed
  return result;
}

// Messages
export async function getMessagesByRequest(requestId: string) {
  return apiRequest<MessageRecord[]>(`/messages/${requestId}`);
}

export async function sendMessage(input: {
  receiverId: string;
  requestId: string;
  message: string;
}) {
  return apiRequest("/messages", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// Notifications
export async function getNotifications() {
  return apiRequest<NotificationRecord[]>("/notifications");
}

export async function markNotificationRead(notificationId: string) {
  return apiRequest(`/notifications/${notificationId}/read`, { method: "PATCH" });
}

// AI
export async function analyzeRequest(input: { title: string; description: string }) {
  return apiRequest("/ai/analyze", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

