// Lovvi API Client Layer connected to /api/* backend and remote services

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  city: string;
  occupation: string;
  bio: string;
  photos: string[];
  interests: string[];
  relationshipGoal: string;
  latitude: number;
  longitude: number;
  verified: boolean;
  isGold?: boolean;
  likesCount?: number;
  boostsCount?: number;
  height?: string;
  zodiac?: string;
  languages?: string[];
  flagEmoji?: string;
  country?: string;
  countryCode?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  age: number;
  gender: string;
  city: string;
  occupation: string;
  bio: string;
  photos: string[];
  interests: string[];
  relationshipGoal: string;
  latitude: number;
  longitude: number;
}

export interface AdminStats {
  users_count: number;
  matches_count: number;
  messages_count: number;
  reports_count: number;
  pending_reports_count: number;
  verified_users_count: number;
  banned_users_count: number;
  active_boosts: number;
}

export interface AdminReport {
  id: string;
  reporterUserId: string;
  reportedUserId: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  createdAt: string;
}

const TOKEN_KEY = 'lovvi_auth_token';
const USER_KEY = 'lovvi_auth_user';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch (err) {
    console.error(err);
  }
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser | null) {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch (err) {
    console.error(err);
  }
}

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const user = getStoredUser();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (user?.email) {
    headers['x-user-email'] = user.email;
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Error ${res.status}: ${res.statusText}`);
  }
  return data;
}

export const api = {
  // Auth
  async register(payload: RegisterPayload) {
    const res = await request<{ success: boolean; token: string; user: AuthUser; message: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) setStoredToken(res.token);
    if (res.user) setStoredUser(res.user);
    return res;
  },

  async login(email: string, password: string) {
    const res = await request<{ success: boolean; token: string; user: AuthUser; message?: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) setStoredToken(res.token);
    if (res.user) setStoredUser(res.user);
    return res;
  },

  async getMe() {
    return request<{ success: boolean; user: AuthUser }>('/api/auth/me');
  },

  async updateProfile(updates: Partial<AuthUser>) {
    const res = await request<{ success: boolean; user: AuthUser }>('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    if (res.user) setStoredUser(res.user);
    return res;
  },

  async resetPassword(email: string) {
    return request<{ success: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async logout() {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setStoredToken(null);
    setStoredUser(null);
  },

  // Discover & Swipes
  async getDiscoverProfiles() {
    return request<{ profiles: any[]; total: number }>('/api/discover');
  },

  async swipe(targetId: string, direction: 'left' | 'right' | 'up') {
    return request<{ success: boolean; isMatch: boolean; message: string }>('/api/features/swipe', {
      method: 'POST',
      body: JSON.stringify({ targetId, direction }),
    });
  },

  async rewind() {
    return request<{ success: boolean; message?: string }>('/api/features/rewind', {
      method: 'POST',
    });
  },

  async reportUser(reportedUserId: string, reason: string) {
    return request<{ success: boolean; report: any }>('/api/users/report', {
      method: 'POST',
      body: JSON.stringify({ reportedUserId, reason }),
    });
  },

  // Likes & Visits & Boost
  async getLikesYou() {
    return request<{ total: number; likes: any[] }>('/api/features/likes-you');
  },

  async getSuperlikes() {
    return request<{ used: number; limit: number; remaining: number }>('/api/features/superlikes');
  },

  async getBoost() {
    return request<{ active: boolean; boost_until: string | null }>('/api/features/boost');
  },

  async activateBoost() {
    return request<{ success: boolean; active: boolean; boost_until: string }>('/api/features/boost', {
      method: 'POST',
    });
  },

  async getProfileViews() {
    return request<{ total_views: number; weekly_views: number; views_trend_percent: number }>('/api/features/profile-views');
  },

  async getVisits() {
    return request<{ total: number; visits: any[] }>('/api/features/visits');
  },

  async recordVisit(visitedId: string) {
    return request<{ success: boolean }>('/api/features/visit', {
      method: 'POST',
      body: JSON.stringify({ visited_id: visitedId }),
    });
  },

  async getUnreadSummary() {
    return request<{ total_unread_messages: number; unread_matches_count: number; matches: any[] }>('/api/features/matches/unread');
  },

  async searchProfiles(query: string) {
    return request<{ query: string; total: number; results: any[] }>(`/api/features/search?q=${encodeURIComponent(query)}`);
  },

  // Conversations & Messages
  async getConversations() {
    return request<{ conversations: any[] }>('/api/conversations');
  },

  async sendMessage(conversationId: string, text: string, type?: string, extra?: any) {
    return request<{ success: boolean; message: any; conversation: any }>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text, type, ...extra }),
    });
  },

  async markConversationRead(conversationId: string) {
    return request<{ success: boolean }>(`/api/conversations/${conversationId}/read`, {
      method: 'POST',
    });
  },

  // AI Chat Assistant
  async getAIReply(payload: {
    partnerName: string;
    partnerAge: number;
    partnerCountry?: string;
    partnerBio?: string;
    partnerIntent?: string;
    conversationHistory: any[];
    lastUserMessage: string;
  }) {
    return request<{ reply: string; source: string }>('/api/chat/reply', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getIcebreakers(partnerName: string, interests: string[]) {
    return request<{ icebreakers: string[] }>('/api/chat/icebreaker', {
      method: 'POST',
      body: JSON.stringify({ partnerName, interests }),
    });
  },

  // Admin
  async getAdminStats(adminEmail = 'admin@lovvi.app') {
    return request<AdminStats>('/api/admin/stats', {
      headers: {
        'x-admin-email': adminEmail,
        'x-admin-user-id': 'admin_root',
      },
    });
  },

  async getAdminReports(adminEmail = 'admin@lovvi.app') {
    return request<{ total: number; reports: AdminReport[] }>('/api/admin/reports', {
      headers: {
        'x-admin-email': adminEmail,
        'x-admin-user-id': 'admin_root',
      },
    });
  },

  async adminVerifyUser(userId: string, adminEmail = 'admin@lovvi.app') {
    return request<{ success: boolean; user: any }>(`/api/admin/users/${userId}/verify`, {
      method: 'POST',
      headers: {
        'x-admin-email': adminEmail,
        'x-admin-user-id': 'admin_root',
      },
    });
  },

  async adminBanUser(userId: string, adminEmail = 'admin@lovvi.app') {
    return request<{ success: boolean; user: any }>(`/api/admin/users/${userId}/ban`, {
      method: 'POST',
      headers: {
        'x-admin-email': adminEmail,
        'x-admin-user-id': 'admin_root',
      },
    });
  },

  async adminResolveReport(reportId: string, status: 'reviewed' | 'dismissed', adminEmail = 'admin@lovvi.app') {
    return request<{ success: boolean; report: any }>(`/api/admin/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: {
        'x-admin-email': adminEmail,
        'x-admin-user-id': 'admin_root',
      },
      body: JSON.stringify({ status }),
    });
  },
};
