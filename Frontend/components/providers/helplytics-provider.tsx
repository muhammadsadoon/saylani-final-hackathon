"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  bootstrapSessionAction,
  createRequestAction,
  getRequestMessagesAction,
  joinRequestAction,
  loginAction,
  markNotificationReadAction,
  sendMessageAction,
  signupAction,
  solveRequestAction,
  updateProfileAction,
  updateRequestAction,
} from "@/app/actions/platform-actions";
import { getAiCenterInsights } from "@/lib/ai";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import {
  clearSession,
  hydrateSession,
  markNotificationRead as markNotificationReadLocal,
} from "@/lib/store/platform-slice";
import { mergeUsers } from "@/lib/backend-mappers";
import type {
  HelpRequest,
  MessageRecord,
  NotificationRecord,
  PlatformUser,
  UserRole,
} from "@/lib/types";

type ProfileInput = {
  name: string;
  location: string;
  skills: string[];
  interests: string[];
  bio?: string;
  role?: UserRole;
};

type RequestInput = {
  title: string;
  description: string;
  tags: string[];
  category?: string;
  urgency?: "low" | "medium" | "high";
};

type MessageInput = {
  receiverId: string;
  requestId: string;
  message: string;
};

type AuthInput = {
  name?: string;
  email: string;
  password: string;
  role: UserRole;
};

type HelplyticsContextValue = {
  booted: boolean;
  currentUser: PlatformUser | null;
  users: PlatformUser[];
  requests: HelpRequest[];
  messages: MessageRecord[];
  notifications: NotificationRecord[];
  insights: ReturnType<typeof getAiCenterInsights>;
  login: (input: AuthInput) => Promise<{ ok: boolean; message: string }>;
  signup: (input: AuthInput) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  updateProfile: (input: ProfileInput) => Promise<void>;
  createRequest: (input: RequestInput) => Promise<HelpRequest>;
  updateRequest: (requestId: string, input: Partial<RequestInput>) => Promise<HelpRequest>;
  joinRequest: (requestId: string) => Promise<void>;
  solveRequest: (requestId: string) => Promise<void>;
  sendMessage: (input: MessageInput) => Promise<void>;
  loadRequestMessages: (requestId: string) => Promise<MessageRecord[]>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  getMessagesByRequest: (requestId: string) => MessageRecord[];
  getRequestById: (requestId: string) => HelpRequest | undefined;
  getUserById: (userId: string) => PlatformUser | undefined;
};

const SESSION_COOKIE = "helplytics_session";
const HelplyticsContext = createContext<HelplyticsContextValue | null>(null);

function setSessionCookie(isActive: boolean) {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE}=${isActive ? "1" : ""}; path=/; max-age=${isActive ? 60 * 60 * 24 * 7 : 0}`;
}

export function HelplyticsProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { authToken, currentUserId, messages, notifications, requests, users } = useAppSelector(
    (state) => state.platform,
  );
  const [booted, setBooted] = useState(false);

  const currentUser = users.find((user) => user.id === currentUserId) ?? null;

  useEffect(() => {
    let cancelled = false;

    async function hydrateFromServer() {
      if (!authToken) {
        setSessionCookie(false);
        setBooted(true);
        return;
      }

      const result = await bootstrapSessionAction(authToken);

      if (cancelled) return;

      if (result.ok && result.session) {
        dispatch(hydrateSession(result.session));
        setSessionCookie(true);
      } else {
        dispatch(clearSession());
        setSessionCookie(false);
      }

      setBooted(true);
    }

    void hydrateFromServer();

    return () => {
      cancelled = true;
    };
  }, [authToken, dispatch]);

  const value = useMemo<HelplyticsContextValue>(() => {
    const getUserById = (userId: string) => users.find((user) => user.id === userId);
    const getRequestById = (requestId: string) => requests.find((request) => request.id === requestId);
    const getMessagesByRequest = (requestId: string) =>
      messages.filter((entry) => entry.requestId === requestId);

    return {
      booted,
      currentUser,
      users,
      requests,
      messages,
      notifications: notifications.filter((notification) => notification.userId === currentUserId),
      insights: getAiCenterInsights(requests, users),
      login: async ({ email, password, role }) => {
        const result = await loginAction({
          email,
          password,
          role,
        });

        if (!result.ok || !result.session) {
          return { ok: false, message: result.message };
        }

        dispatch(hydrateSession(result.session));
        setSessionCookie(true);

        return { ok: true, message: result.message };
      },
      signup: async ({ name, email, password, role }) => {
        const result = await signupAction({
          name,
          email,
          password,
          role,
        });

        return {
          ok: result.ok,
          message: result.message,
        };
      },
      logout: () => {
        dispatch(clearSession());
        setSessionCookie(false);
      },
      updateProfile: async (input) => {
        if (!authToken) return;
        const result = await updateProfileAction(authToken, input);
        if (result.ok && result.session) {
          dispatch(hydrateSession(result.session));
        }
      },
      createRequest: async (input) => {
        if (!authToken) {
          throw new Error("Please login first.");
        }

        const result = await createRequestAction(authToken, {
          title: input.title,
          description: input.description,
          category: input.category,
          tags: input.tags,
          urgency: input.urgency,
        });

        if (!result.ok || !result.request) {
          throw new Error(result.message);
        }

        const refreshResult = await bootstrapSessionAction(authToken);
        if (refreshResult.ok && refreshResult.session) {
          dispatch(hydrateSession(refreshResult.session));
        }

        return result.request;
      },
      updateRequest: async (requestId, input) => {
        if (!authToken) {
          throw new Error("Please login first.");
        }

        const result = await updateRequestAction(authToken, requestId, {
          title: input.title,
          description: input.description,
          category: input.category,
          tags: input.tags,
          urgency: input.urgency,
        });

        if (!result.ok || !result.request) {
          throw new Error(result.message);
        }

        const refreshResult = await bootstrapSessionAction(authToken);
        if (refreshResult.ok && refreshResult.session) {
          dispatch(hydrateSession(refreshResult.session));
        }

        return result.request;
      },
      joinRequest: async (requestId) => {
        if (!authToken) return;
        const result = await joinRequestAction(authToken, requestId);
        if (result.ok && result.session) {
          dispatch(hydrateSession(result.session));
        }
      },
      solveRequest: async (requestId) => {
        if (!authToken) return;
        const result = await solveRequestAction(authToken, requestId);
        if (result.ok && result.session) {
          dispatch(hydrateSession(result.session));
        }
      },
      sendMessage: async (input) => {
        if (!authToken) return;
        const result = await sendMessageAction(authToken, input);
        if (result.ok && result.session) {
          dispatch(hydrateSession(result.session));
        }
      },
      loadRequestMessages: async (requestId) => {
        if (!authToken) return [];

        const result = await getRequestMessagesAction(authToken, requestId);
        if (!result.ok) return [];
        if (!currentUser) return result.messages;

        if (result.users.length || result.messages.length) {
          const knownMessages = messages.filter((entry) => entry.requestId !== requestId);
          const mergedUsers = mergeUsers(users, result.users, [currentUser]);

          dispatch(
            hydrateSession({
              currentUser,
              users: mergedUsers,
              requests,
              messages: [...knownMessages, ...result.messages],
              notifications,
              token: authToken,
            }),
          );
        }

        return result.messages;
      },
      markNotificationRead: async (notificationId) => {
        dispatch(markNotificationReadLocal(notificationId));

        if (!authToken) return;
        const result = await markNotificationReadAction(authToken, notificationId);
        if (result.ok && result.session) {
          dispatch(hydrateSession(result.session));
        }
      },
      getMessagesByRequest,
      getRequestById,
      getUserById,
    };
  }, [authToken, booted, currentUser, currentUserId, dispatch, messages, notifications, requests, users]);

  return <HelplyticsContext.Provider value={value}>{children}</HelplyticsContext.Provider>;
}

export function useHelplytics() {
  const context = useContext(HelplyticsContext);
  if (!context) {
    throw new Error("useHelplytics must be used within HelplyticsProvider");
  }
  return context;
}
