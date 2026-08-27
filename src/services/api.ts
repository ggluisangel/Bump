// Lovvi API Client Layer with Direct Backend & Proxy Support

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
  country?: string;
  countryCode?: string;
  flagEmoji?: string;
}

export interface AdminStats {
  totalUsers?: number;
  activeMatches?: number;
  pendingReports?: number;
  activeConversations?: number;
  boostActive?: boolean;
  backendStatus?: string;
  remoteBackendUrl?: string;
  users_count?: number;
  matches_count?: number;
  messages_count?: number;
  reports_count?: number;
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
const BACKEND_URL_KEY = 'lovvi_backend_url';
const DIRECT_MODE_KEY = 'lovvi_direct_backend_mode';

const metaEnv = typeof import.meta !== 'undefined' ? (import.meta as Record<string, any>).env || {} : {};
const ENV_BACKEND = (
  metaEnv.VITE_REMOTE_BACKEND ||
  metaEnv.REMOTE_BACKEND ||
  'http://18.188.208.45:9000'
).replace(/\/+$/, '');

export const DEFAULT_BACKEND_URL = ENV_BACKEND;

export function getApiBaseUrl(): string {
  try {
    const saved = localStorage.getItem(BACKEND_URL_KEY);
    if (saved !== null) return saved;
  } catch {}
  return DEFAULT_BACKEND_URL;
}

export function setApiBaseUrl(url: string) {
  try {
    localStorage.setItem(BACKEND_URL_KEY, url.trim());
  } catch (err) {
    console.error(err);
  }
}

export function isDirectBackendMode(): boolean {
  try {
    const val = localStorage.getItem(DIRECT_MODE_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setDirectBackendMode(direct: boolean) {
  try {
    localStorage.setItem(DIRECT_MODE_KEY, String(direct));
  } catch (err) {
    console.error(err);
  }
}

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

// Build target URL based on direct vs proxy mode
function buildTargetUrl(endpoint: string, forceDirect = false): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const baseUrl = getApiBaseUrl().replace(/\/+$/, '');
  const isDirect = forceDirect || isDirectBackendMode();

  if (isDirect && baseUrl) {
    return `${baseUrl}${cleanEndpoint}`;
  }
  return cleanEndpoint;
}

// Robust request handler with direct client call and automatic fallback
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

  // 1. Try target URL (Direct or configured)
  const primaryUrl = buildTargetUrl(endpoint);
  
  try {
    const res = await fetch(primaryUrl, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `Error ${res.status}: ${res.statusText}`);
    }
    return data;
  } catch (err: any) {
    // If direct fetch failed (e.g. Mixed Content, CORS, or connection refused), attempt local proxy fallback if direct was used
    if (primaryUrl.startsWith('http://') || primaryUrl.startsWith('https://')) {
      const fallbackUrl = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      try {
        const fallbackRes = await fetch(fallbackUrl, {
          ...options,
          headers,
        });
        const fallbackData = await fallbackRes.json().catch(() => ({}));
        if (!fallbackRes.ok) {
          throw new Error(fallbackData.message || fallbackData.error || `Error ${fallbackRes.status}`);
        }
        return fallbackData;
      } catch (fallbackErr: any) {
        throw new Error(err.message || 'Error de conexión con el backend.');
      }
    }
    throw err;
  }
}

export const api = {
  // Connection tester
  async testConnection(customUrl?: string): Promise<{ success: boolean; latencyMs: number; message: string; details?: any }> {
    const targetBase = (customUrl || getApiBaseUrl()).replace(/\/+$/, '');
    const startTime = Date.now();
    
    // Try pinging endpoint
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      
      const testUrl = `${targetBase}/api/discover`;
      const res = await fetch(testUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const latencyMs = Date.now() - startTime;
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        return {
          success: true,
          latencyMs,
          message: `Conectado exitosamente (${latencyMs}ms)`,
          details: data,
        };
      }
      return {
        success: false,
        latencyMs,
        message: `Servidor respondió con código ${res.status}: ${res.statusText}`,
      };
    } catch (err: any) {
      const latencyMs = Date.now() - startTime;
      return {
        success: false,
        latencyMs,
        message: err.name === 'AbortError' ? 'Tiempo de espera agotado (Timeout)' : (err.message || 'No se pudo conectar al servidor.'),
      };
    }
  },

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
      body: JSON.stringify({ email: email.trim(), password }),
    });
    if (res.token) setStoredToken(res.token);
    if (res.user) setStoredUser(res.user);
    return res;
  },

  async getMe() {
    return request<{ success: boolean; user: AuthUser }>('/api/users/me').catch(() =>
      request<{ success: boolean; user: AuthUser }>('/api/auth/me')
    );
  },

  async updateProfile(updates: Partial<AuthUser>) {
    const res = await request<{ success: boolean; user: AuthUser }>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }).catch(() =>
      request<{ success: boolean; user: AuthUser }>('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      })
    );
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
    return request<{ success: boolean; isMatch: boolean; message: string }>('/api/swipes', {
      method: 'POST',
      body: JSON.stringify({ targetId, direction }),
    }).catch(() =>
      request<{ success: boolean; isMatch: boolean; message: string }>('/api/features/swipe', {
        method: 'POST',
        body: JSON.stringify({ targetId, direction }),
      })
    );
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
    return request<{ conversations?: any[]; matches?: any[] }>('/api/matches').catch(() =>
      request<{ conversations: any[] }>('/api/conversations')
    );
  },

  async getMessages(matchId: string) {
    return request<{ messages: any[] }>(`/api/messages/${matchId}`).catch(() =>
      request<{ messages: any[] }>(`/api/conversations/${matchId}/messages`)
    );
  },

  async sendMessage(conversationId: string, text: string, type?: string, extra?: any) {
    return request<{ success: boolean; message: any; conversation: any }>(`/api/messages/${conversationId}`, {
      method: 'POST',
      body: JSON.stringify({ text, type, ...extra }),
    }).catch(() =>
      request<{ success: boolean; message: any; conversation: any }>(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text, type, ...extra }),
      })
    );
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
    return request<{ reply: string; source: string }>('/api/chat/ai-reply', {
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
