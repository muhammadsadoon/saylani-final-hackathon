export type UserRole = "need_help" | "can_help" | "both" | "admin" | "user";
export type Urgency = "low" | "medium" | "high";
export type RequestStatus = "open" | "completed";

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  location: string;
  bio: string;
  trustScore: number;
  badges: string[];
  skills: string[];
  interests: string[];
  contributions: number;
  createdAt: string;
}

export interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  urgency: Urgency;
  createdBy: string;
  location: string;
  helpers: string[];
  status: RequestStatus;
  aiSummary: string;
  createdAt: string;
}

export interface MessageRecord {
  id: string;
  senderId: string;
  receiverId: string;
  requestId: string;
  message: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformStore {
  currentUserId: string;
  users: PlatformUser[];
  requests: HelpRequest[];
  messages: MessageRecord[];
  notifications: NotificationRecord[];
}
