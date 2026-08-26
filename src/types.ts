export interface UserProfile {
  id: string;
  name: string;
  age: number;
  country: string;
  countryCode: string;
  flagEmoji: string;
  city: string;
  avatarUrl: string;
  photos: string[];
  bio: string;
  completionPercentage: number;
  verified: boolean;
  intent: string;
  interests: string[];
  languages: string[];
  job: string;
  height: string;
  zodiac: string;
  likesCount: number;
  boostsCount: number;
  isGold: boolean;
  mapVisible: boolean;
  lat: number;
  lng: number;
}

export interface MatchCandidate {
  id: string;
  name: string;
  age: number;
  country: string;
  countryCode: string;
  flagEmoji: string;
  city: string;
  distanceKm: number;
  verified: boolean;
  intent: string;
  intentIcon?: string;
  photos: string[];
  bio: string;
  interests: string[];
  languages: string[];
  job: string;
  height: string;
  zodiac: string;
  online: boolean;
  lastSeen?: string;
  hasLikedYou?: boolean;
  isLikedByYou?: boolean;
  isPassed?: boolean;
  isSuperMatch?: boolean;
  waveReceived?: boolean;
  waveSent?: boolean;
  blurColor?: string;
  lat: number;
  lng: number;
  mapRegion?: 'north_america' | 'south_america' | 'europe' | 'asia' | 'caribbean';
}

export interface ChatMessage {
  id: string;
  chatId?: string;
  senderId: string;
  senderName?: string;
  text: string;
  timestamp: string;
  isMine: boolean;
  isVoiceNote?: boolean;
  voiceDurationSec?: number;
  photoUrl?: string;
  translation?: string;
  showTranslation?: boolean;
  status: 'sent' | 'delivered' | 'read';
}

export interface ChatConversation {
  id: string;
  partner: MatchCandidate;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isFavorite?: boolean;
  messages: ChatMessage[];
  isTyping?: boolean;
}

export type TabType = 'perfil' | 'mapa' | 'personas' | 'likes' | 'chats';

export interface FilterSettings {
  maxDistanceKm: number;
  ageRange: [number, number];
  verifiedOnly: boolean;
  globalMode: boolean;
  intent: string;
}

export interface FilterOptions {
  minAge: number;
  maxAge: number;
  maxDistanceKm: number;
  verifiedOnly: boolean;
  intent: string;
  country: string;
}
