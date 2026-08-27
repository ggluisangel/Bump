import { UserProfile, MatchCandidate, ChatConversation } from '../types';

export const initialUserProfile: UserProfile = {
  id: '',
  name: '',
  age: 18,
  country: '',
  countryCode: '',
  flagEmoji: '🌐',
  city: '',
  avatarUrl: '',
  photos: [],
  bio: '',
  completionPercentage: 0,
  verified: false,
  intent: 'Conocer personas',
  interests: [],
  languages: ['Español'],
  job: '',
  height: '',
  zodiac: '',
  likesCount: 0,
  boostsCount: 0,
  isGold: false,
  mapVisible: true,
  lat: 23.1136,
  lng: -82.3666,
};

export const initialCandidates: MatchCandidate[] = [];
export const initialConversations: ChatConversation[] = [];
export const initialLikesList: Array<{
  id: string;
  candidate: MatchCandidate;
  interestTag?: string;
  blurred: boolean;
  timestamp: string;
}> = [];
