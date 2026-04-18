"use server";

import {
  collectUsersFromMessages,
  collectUsersFromRequests,
  mapBackendMessage,
  mapBackendNotification,
  mapBackendRequest,
  mapBackendUser,
  mergeUsers,
  type BackendUser,
} from "@/lib/backend-mappers";
import { getServerApiBaseUrl } from "@/lib/env";
import type {
  HelpRequest,
  MessageRecord,
  NotificationRecord,
  PlatformUser,
  UserRole,
} from "@/lib/types";

type AuthPayload = {
  name?: string;
  email: string;
  password: string;
  role: UserRole;
};

type ApiResult<T> = {
  ok: boolean;
  message: string;
  data?: T;
};

type SessionPayload = {
  currentUser: PlatformUser;
  users: PlatformUser[];
  requests: HelpRequest[];
  messages: MessageRecord[];
  notifications: NotificationRecord[];
  token: string;
};

type SessionActionResult = {
  ok: boolean;
  message: string;
  session?: SessionPayload;
};

type BackendResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  user?: BackendUser;
  users?: Record<string, unknown>[];
  request?: Record<string, unknown>;
  requests?: Record<string, unknown>[];
  messages?: Record<string, unknown>[];
  notifications?: Record<string, unknown>[];
  [key: string]: unknown;
};

async function backendRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${getServerApiBaseUrl()}${path}`, {
      ...options,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const payload = (await response.json()) as BackendResponse;

    if (!response.ok || payload.success === false) {
      return {
        ok: false,
        message: String(payload.message || "Request failed."),
      };
    }

    return {
      ok: true,
      message: String(payload.message || "Success"),
      data: payload as T,
    };
  } catch {
    return {
      ok: false,
      message: "Backend se connect nahi ho raha. Check API URL and server status.",
    };
  }
}

async function loadSessionData(token: string): Promise<ApiResult<SessionPayload>> {
  const meResult = await backendRequest<{ user?: BackendUser }>("/auth/me", { method: "GET" }, token);

  if (!meResult.ok || !meResult.data?.user) {
    return {
      ok: false,
      message: meResult.message,
    };
  }

  const currentUser = mapBackendUser(meResult.data.user);

  const [requestsResult, leaderboardResult, notificationsResult] = await Promise.all([
    backendRequest<{ requests?: Record<string, unknown>[] }>("/requests"),
    backendRequest<{ users?: Record<string, unknown>[] }>("/leaderboard"),
    backendRequest<{ notifications?: Record<string, unknown>[] }>("/notifications", { method: "GET" }, token),
  ]);

  const requestsRaw = requestsResult.data?.requests || [];
  const requests = requestsRaw.map((request) => mapBackendRequest(request));
  const leaderboardUsers = (leaderboardResult.data?.users || []).map((user) =>
    mapBackendUser(user as BackendUser),
  );
  const notifications = (notificationsResult.data?.notifications || []).map((notification) =>
    mapBackendNotification(notification),
  );

  const relatedRequestIds = requests
    .filter(
      (request) =>
        request.createdBy === currentUser.id || request.helpers.includes(currentUser.id),
    )
    .map((request) => request.id);

  const messageResults = await Promise.all(
    Array.from(new Set(relatedRequestIds)).map((requestId) =>
      backendRequest<{ messages?: Record<string, unknown>[] }>(
        `/messages/request/${requestId}`,
        { method: "GET" },
        token,
      ),
    ),
  );

  const messagesRaw = messageResults
    .filter((result) => result.ok)
    .flatMap((result) => result.data?.messages || []);
  const messages = messagesRaw.map((message) => mapBackendMessage(message));

  const users = mergeUsers(
    [currentUser],
    leaderboardUsers,
    collectUsersFromRequests(requestsRaw),
    collectUsersFromMessages(messagesRaw),
  );

  return {
    ok: true,
    message: "Session loaded",
    data: {
      currentUser,
      users,
      requests,
      messages,
      notifications,
      token,
    },
  };
}

export async function loginAction(payload: AuthPayload) {
  const result = await backendRequest<{ token?: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
    }),
  });

  const token = result.data?.token || "";

  if (!result.ok || !token) {
    return {
      ok: false,
      message: result.message,
    };
  }

  const sessionResult = await loadSessionData(token);

  return {
    ok: sessionResult.ok,
    message: sessionResult.ok ? result.message : sessionResult.message,
    session: sessionResult.data,
  };
}

export async function bootstrapSessionAction(token: string) {
  const result = await loadSessionData(token);

  return {
    ok: result.ok,
    message: result.message,
    session: result.data,
  };
}

export async function signupAction(payload: AuthPayload) {
  return backendRequest<{ userId?: string; role?: string }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateProfileAction(
  token: string,
  input: {
    name?: string;
    location?: string;
    skills?: string[];
    interests?: string[];
    bio?: string;
    role?: UserRole;
  },
): Promise<SessionActionResult> {
  const result = await backendRequest("/users/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  }, token);

  if (!result.ok) {
    return { ok: false, message: result.message, session: undefined };
  }

  return bootstrapSessionAction(token);
}

export async function createRequestAction(
  token: string,
  input: {
    title: string;
    description: string;
    category?: string;
    tags?: string[];
    urgency?: "low" | "medium" | "high";
    location?: string;
  },
) {
  const result = await backendRequest<{ request?: Record<string, unknown> }>("/requests", {
    method: "POST",
    body: JSON.stringify(input),
  }, token);

  return {
    ok: result.ok,
    message: result.message,
    request: result.data?.request ? mapBackendRequest(result.data.request) : undefined,
  };
}

export async function updateRequestAction(
  token: string,
  requestId: string,
  input: {
    title?: string;
    description?: string;
    category?: string;
    tags?: string[];
    urgency?: "low" | "medium" | "high";
    location?: string;
    status?: "open" | "completed";
  },
) {
  const result = await backendRequest<{ request?: Record<string, unknown> }>(`/requests/${requestId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  }, token);

  return {
    ok: result.ok,
    message: result.message,
    request: result.data?.request ? mapBackendRequest(result.data.request) : undefined,
  };
}

export async function joinRequestAction(token: string, requestId: string) {
  const result = await backendRequest(`/requests/${requestId}/join`, {
    method: "POST",
  }, token);

  if (!result.ok) {
    return { ok: false, message: result.message, session: undefined };
  }

  return bootstrapSessionAction(token);
}

export async function solveRequestAction(token: string, requestId: string) {
  const result = await backendRequest(`/requests/${requestId}/solve`, {
    method: "PATCH",
  }, token);

  if (!result.ok) {
    return { ok: false, message: result.message, session: undefined };
  }

  return bootstrapSessionAction(token);
}

export async function sendMessageAction(
  token: string,
  input: {
    receiverId: string;
    requestId: string;
    message: string;
  },
) {
  const result = await backendRequest("/messages", {
    method: "POST",
    body: JSON.stringify(input),
  }, token);

  if (!result.ok) {
    return { ok: false, message: result.message, session: undefined };
  }

  return bootstrapSessionAction(token);
}

export async function getRequestMessagesAction(token: string, requestId: string) {
  const result = await backendRequest<{ messages?: Record<string, unknown>[] }>(
    `/messages/request/${requestId}`,
    { method: "GET" },
    token,
  );

  return {
    ok: result.ok,
    message: result.message,
    messages: (result.data?.messages || []).map((message) => mapBackendMessage(message)),
    users: collectUsersFromMessages(result.data?.messages || []),
  };
}

export async function markNotificationReadAction(token: string, notificationId: string) {
  const result = await backendRequest(`/notifications/${notificationId}/read`, {
    method: "PATCH",
  }, token);

  if (!result.ok) {
    return { ok: false, message: result.message, session: undefined };
  }

  return bootstrapSessionAction(token);
}
