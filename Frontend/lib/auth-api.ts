import type { PlatformUser, UserRole } from "./types";
import { getApiBaseUrl } from "./env";

const API_BASE_URL = getApiBaseUrl();

type AuthPayload = {
  name?: string;
  email: string;
  password: string;
  role: UserRole;
};

export type ApiResult<T> = {
  ok: boolean;
  message: string;
  data?: T;
};

type BackendUser = {
  _id: string;
  name?: string | null;
  userName?: string | null;
  email: string;
  role?: string;
  location?: string;
  address?: string;
  bio?: string;
  trustScore?: number;
  badges?: string[];
  skills?: string[];
  interests?: string[];
  contributions?: number;
  createdAt?: string;
};

function mapRole(role?: string): UserRole {
  if (role === "need_help" || role === "can_help" || role === "both") {
    return role;
  }

  return "both";
}

export function getStoredToken() {
  return "";
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });

    const payload = (await response.json()) as {
      success?: boolean;
      message?: string;
      token?: string;
      user?: BackendUser;
      [key: string]: unknown;
    };

    if (!response.ok || payload.success === false) {
      return {
        ok: false,
        message: payload.message || "Request failed.",
      };
    }

    return {
      ok: true,
      message: payload.message || "Success",
      data: payload as T,
    };
  } catch {
    return {
      ok: false,
      message: "Backend se connect nahi ho raha. Check API URL and server status.",
    };
  }
}

export function mapBackendUser(user: BackendUser): PlatformUser {
  return {
    id: user._id,
    name: user.name || user.userName || "Community Member",
    email: user.email,
    password: "",
    role: mapRole(user.role),
    location: user.location || user.address || "Remote",
    bio: user.bio || "",
    trustScore: user.trustScore ?? 30,
    badges: user.badges || [],
    skills: user.skills || [],
    interests: user.interests || [],
    contributions: user.contributions ?? 0,
    createdAt: user.createdAt || new Date().toISOString(),
  };
}

export async function signupRequest(payload: AuthPayload) {
  return request<{ userId?: string; role?: string }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginRequest(payload: AuthPayload) {
  const result = await request<{ token?: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
    }),
  });

  const token = (result.data as { token?: string } | undefined)?.token || "";

  return {
    ...result,
    token,
  };
}

export async function getMeRequest(token: string) {
  const result = await request<{ user?: BackendUser }>("/auth/me", {
    method: "GET",
  }, token);

  const backendUser = (result.data as { user?: BackendUser } | undefined)?.user;
  return {
    ...result,
    user: backendUser ? mapBackendUser(backendUser) : undefined,
  };
}
