import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  HelpRequest,
  MessageRecord,
  NotificationRecord,
  PlatformStore,
  PlatformUser,
} from "@/lib/types";
import { mergeUsers } from "@/lib/backend-mappers";

export type HelplyticsState = PlatformStore & {
  authToken: string;
};

export type PlatformSessionPayload = {
  currentUser: PlatformUser;
  token: string;
  users: PlatformUser[];
  requests: HelpRequest[];
  messages: MessageRecord[];
  notifications: NotificationRecord[];
};

const initialState: HelplyticsState = {
  currentUserId: "",
  authToken: "",
  users: [],
  requests: [],
  messages: [],
  notifications: [],
};

const platformSlice = createSlice({
  name: "platform",
  initialState,
  reducers: {
    hydrateSession(state, action: PayloadAction<PlatformSessionPayload>) {
      const { currentUser, messages, notifications, requests, token, users } = action.payload;

      state.authToken = token;
      state.currentUserId = currentUser.id;
      state.users = mergeUsers(state.users, users, [currentUser]);
      state.requests = requests;
      state.messages = messages;
      state.notifications = notifications;
    },
    clearSession(state) {
      state.authToken = "";
      state.currentUserId = "";
      state.messages = [];
      state.notifications = [];
      state.requests = [];
      state.users = [];
    },
    markNotificationRead(state, action: PayloadAction<string>) {
      state.notifications = state.notifications.map((notification) =>
        notification.id === action.payload ? { ...notification, isRead: true } : notification,
      );
    },
  },
});

export const { clearSession, hydrateSession, markNotificationRead } = platformSlice.actions;
export default platformSlice.reducer;
