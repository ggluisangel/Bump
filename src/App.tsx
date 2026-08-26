import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { TabType, UserProfile, MatchCandidate, ChatConversation, FilterSettings } from './types';
import { initialUserProfile, initialCandidates, initialConversations, initialLikesList } from './data/initialData';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { PersonasTab } from './components/tabs/PersonasTab';
import { MapaTab } from './components/tabs/MapaTab';
import { LikesTab } from './components/tabs/LikesTab';
import { ChatsTab } from './components/tabs/ChatsTab';
import { PerfilTab } from './components/tabs/PerfilTab';
import { ChatRoomModal } from './components/chat/ChatRoomModal';
import { GoldUpgradeModal } from './components/modals/GoldUpgradeModal';
import { EditProfileModal } from './components/modals/EditProfileModal';
import { DirectMessageModal } from './components/modals/DirectMessageModal';
import { FiltersModal } from './components/modals/FiltersModal';
import { BoostModal } from './components/modals/BoostModal';
import { MatchCelebrationModal } from './components/modals/MatchCelebrationModal';
import { AuthModal } from './components/modals/AuthModal';
import { AdminModal } from './components/modals/AdminModal';
import { api, getStoredToken, getStoredUser, setStoredToken, setStoredUser, AuthUser } from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('personas');
  const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
  const [candidates, setCandidates] = useState<MatchCandidate[]>(initialCandidates);
  const [conversations, setConversations] = useState<ChatConversation[]>(initialConversations);
  const [likesList, setLikesList] = useState(initialLikesList);
  const [swipeHistory, setSwipeHistory] = useState<MatchCandidate[]>([]);
  
  // App Feature States
  const [isGold, setIsGold] = useState(false);
  const [boostActive, setBoostActive] = useState(false);
  const [filters, setFilters] = useState<FilterSettings>({
    maxDistanceKm: 150,
    ageRange: [22, 45],
    verifiedOnly: false,
    globalMode: true,
    intent: 'Cualquiera',
  });

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isGoldModalOpen, setIsGoldModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);
  const [isBoostModalOpen, setIsBoostModalOpen] = useState(false);
  const [directMessageCandidate, setDirectMessageCandidate] = useState<MatchCandidate | null>(null);
  const [celebrationCandidate, setCelebrationCandidate] = useState<MatchCandidate | null>(null);
  const [activeChatConversation, setActiveChatConversation] = useState<ChatConversation | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(Boolean(getStoredToken()));

  // Sync Initial State with Backend
  const syncWithBackend = async () => {
    try {
      // 1. Check current logged in user
      const storedUser = getStoredUser();
      if (storedUser) {
        mapAuthUserToProfile(storedUser);
        setIsAuthenticated(true);
      }

      // Try fetching current session from backend
      try {
        const meRes = await api.getMe();
        if (meRes.success && meRes.user) {
          mapAuthUserToProfile(meRes.user);
          setIsAuthenticated(true);
        }
      } catch {
        // Fallback to local default if no active token
      }

      // 2. Load Discover profiles from API
      try {
        const discoverRes = await api.getDiscoverProfiles();
        if (discoverRes?.profiles && discoverRes.profiles.length > 0) {
          setCandidates(discoverRes.profiles);
        }
      } catch (err) {
        console.warn('Using cached discover profiles:', err);
      }

      // 3. Load Conversations from API
      try {
        const convRes = await api.getConversations();
        if (convRes?.conversations && convRes.conversations.length > 0) {
          setConversations(convRes.conversations);
        }
      } catch (err) {
        console.warn('Using cached conversations:', err);
      }

      // 4. Check Boost status
      try {
        const boostRes = await api.getBoost();
        if (boostRes?.active) {
          setBoostActive(true);
        }
      } catch {
        // ignore
      }
    } catch (err) {
      console.error('Error syncing with backend:', err);
    }
  };

  useEffect(() => {
    syncWithBackend();
  }, []);

  const mapAuthUserToProfile = (user: AuthUser) => {
    setUserProfile(prev => ({
      ...prev,
      id: user.id,
      name: user.name,
      age: user.age,
      country: user.country || 'Cuba',
      countryCode: user.countryCode || 'CU',
      flagEmoji: user.flagEmoji || '🇨🇺',
      city: user.city,
      avatarUrl: user.photos?.[0] || prev.avatarUrl,
      photos: user.photos?.length ? user.photos : prev.photos,
      bio: user.bio,
      verified: user.verified,
      intent: user.relationshipGoal || prev.intent,
      interests: user.interests?.length ? user.interests : prev.interests,
      languages: user.languages || prev.languages,
      job: user.occupation || prev.job,
      height: user.height || prev.height,
      zodiac: user.zodiac || prev.zodiac,
      likesCount: user.likesCount ?? prev.likesCount,
      boostsCount: user.boostsCount ?? prev.boostsCount,
      isGold: Boolean(user.isGold),
      lat: user.latitude || prev.lat,
      lng: user.longitude || prev.lng,
    }));
  };

  const handleAuthSuccess = (user: AuthUser) => {
    mapAuthUserToProfile(user);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);
    // Refresh discover profiles and conversations for this user
    syncWithBackend();
  };

  const handleLogout = async () => {
    await api.logout();
    setIsAuthenticated(false);
    setUserProfile(initialUserProfile);
    setCandidates(initialCandidates);
    setConversations(initialConversations);
  };

  // Swipe / Like actions
  const handleLike = async (candidate: MatchCandidate) => {
    setSwipeHistory(prev => [...prev, candidate]);

    try {
      // Send swipe to backend API
      const res = await api.swipe(candidate.id, 'right');
      if (res.isMatch) {
        setTimeout(() => {
          setCelebrationCandidate(candidate);
        }, 350);
      }
      // Record visit / interaction
      api.recordVisit(candidate.id).catch(() => {});
    } catch {
      // Client-side fallback celebration
      if (candidate.id === 'steve_43' || candidate.id === 'michael_38' || Math.random() > 0.4) {
        setTimeout(() => {
          setCelebrationCandidate(candidate);
        }, 350);
      }
    }
  };

  const handlePass = (candidate: MatchCandidate) => {
    setSwipeHistory(prev => [...prev, candidate]);
    api.swipe(candidate.id, 'left').catch(() => {});
  };

  const handleRewind = async () => {
    if (swipeHistory.length === 0) return;
    const last = swipeHistory[swipeHistory.length - 1];
    setSwipeHistory(prev => prev.slice(0, -1));
    // Put back at front of list
    setCandidates(prev => [last, ...prev.filter(c => c.id !== last.id)]);
    
    // Call backend rewind API
    api.rewind().catch(() => {});
  };

  const handleWave = async (candidate: MatchCandidate) => {
    // Send superlike / wave swipe
    try {
      const res = await api.swipe(candidate.id, 'up');
      if (res.isMatch) {
        setCelebrationCandidate(candidate);
      }
    } catch {
      // ignore
    }

    const existingChat = conversations.find(c => c.partner.id === candidate.id);
    if (!existingChat) {
      const newChat: ChatConversation = {
        id: `chat_${candidate.id}`,
        partner: candidate,
        lastMessage: `Le enviaste un saludo 👋`,
        lastMessageTime: 'Ahora',
        unreadCount: 0,
        messages: [
          {
            id: `msg_wave_${Date.now()}`,
            senderId: 'me',
            text: '¡Hola! Te envié un saludo 👋✨',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMine: true,
            status: 'sent',
          },
        ],
      };
      setConversations(prev => [newChat, ...prev]);
      
      // Persist to backend conversation API
      api.sendMessage(newChat.id, '¡Hola! Te envié un saludo 👋✨', 'text').catch(() => {});
    }
  };

  const handleDirectMessage = (candidate: MatchCandidate) => {
    setDirectMessageCandidate(candidate);
  };

  const handleSendDirectMessageConfirm = async (candidate: MatchCandidate, messageText: string) => {
    const existingChat = conversations.find(c => c.partner.id === candidate.id);
    const newMsg = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      status: 'sent' as const,
    };

    let targetChat: ChatConversation;

    if (existingChat) {
      targetChat = {
        ...existingChat,
        lastMessage: messageText,
        lastMessageTime: 'Ahora',
        messages: [...existingChat.messages, newMsg],
      };
      setConversations(prev => [targetChat, ...prev.filter(c => c.id !== existingChat.id)]);
    } else {
      targetChat = {
        id: `chat_${candidate.id}`,
        partner: candidate,
        lastMessage: messageText,
        lastMessageTime: 'Ahora',
        unreadCount: 0,
        messages: [newMsg],
      };
      setConversations(prev => [targetChat, ...prev]);
    }

    setActiveChatConversation(targetChat);
    setActiveTab('chats');

    // Call backend API
    api.sendMessage(targetChat.id, messageText, 'text').catch(() => {});
  };

  // Start chat from match celebration or map/likes
  const handleStartChatFromCandidate = (candidate: MatchCandidate) => {
    setCelebrationCandidate(null);
    const existing = conversations.find(c => c.partner.id === candidate.id);
    if (existing) {
      setActiveChatConversation(existing);
    } else {
      const newChat: ChatConversation = {
        id: `chat_${candidate.id}`,
        partner: candidate,
        lastMessage: '¡Hicieron Lovvi Match! Di hola 👋',
        lastMessageTime: 'Ahora',
        unreadCount: 0,
        messages: [],
      };
      setConversations(prev => [newChat, ...prev]);
      setActiveChatConversation(newChat);
    }
    setActiveTab('chats');
  };

  // Send message in ChatRoom with real backend + Gemini AI response
  const handleSendMessage = async (chatId: string, text: string) => {
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    const userMsg = {
      id: `msg_me_${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      status: 'sent' as const,
    };

    const updatedMessages = [...chat.messages, userMsg];
    const updatedChat = {
      ...chat,
      lastMessage: text,
      lastMessageTime: 'Ahora',
      messages: updatedMessages,
      isTyping: true,
    };

    setConversations(prev => prev.map(c => (c.id === chatId ? updatedChat : c)));
    if (activeChatConversation?.id === chatId) {
      setActiveChatConversation(updatedChat);
    }

    // Persist user message to backend
    api.sendMessage(chatId, text, 'text').catch(() => {});

    // Call server Gemini AI for realistic in-character response
    try {
      const response = await api.getAIReply({
        partnerName: chat.partner.name,
        partnerAge: chat.partner.age,
        partnerCountry: chat.partner.country,
        partnerBio: chat.partner.bio,
        partnerIntent: chat.partner.intent,
        conversationHistory: updatedMessages,
        lastUserMessage: text,
      });

      const replyText = response.reply || '¡Qué bien! Me encanta hablar contigo 😊';

      const partnerMsg = {
        id: `msg_partner_${Date.now()}`,
        senderId: chat.partner.id,
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMine: false,
        status: 'read' as const,
      };

      const finalChat = {
        ...updatedChat,
        lastMessage: replyText,
        lastMessageTime: 'Ahora',
        messages: [...updatedMessages, partnerMsg],
        isTyping: false,
      };

      setConversations(prev => prev.map(c => (c.id === chatId ? finalChat : c)));
      if (activeChatConversation?.id === chatId) {
        setActiveChatConversation(finalChat);
      }
    } catch (err) {
      const fallbackPartnerMsg = {
        id: `msg_partner_${Date.now()}`,
        senderId: chat.partner.id,
        text: '¡Totalmente de acuerdo! Cuéntame más sobre ti 😉',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMine: false,
        status: 'read' as const,
      };

      const finalChat = {
        ...updatedChat,
        lastMessage: fallbackPartnerMsg.text,
        lastMessageTime: 'Ahora',
        messages: [...updatedMessages, fallbackPartnerMsg],
        isTyping: false,
      };

      setConversations(prev => prev.map(c => (c.id === chatId ? finalChat : c)));
      if (activeChatConversation?.id === chatId) {
        setActiveChatConversation(finalChat);
      }
    }
  };

  // Voice note sending
  const handleSendVoiceNote = (chatId: string, durationSec: number) => {
    const chat = conversations.find(c => c.id === chatId);
    if (!chat) return;

    const voiceMsg = {
      id: `msg_voice_${Date.now()}`,
      senderId: 'me',
      text: 'Nota de voz',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      isVoiceNote: true,
      voiceDurationSec: durationSec,
      status: 'sent' as const,
    };

    const updatedChat = {
      ...chat,
      lastMessage: '🎙️ Nota de voz',
      lastMessageTime: 'Ahora',
      messages: [...chat.messages, voiceMsg],
    };

    setConversations(prev => prev.map(c => (c.id === chatId ? updatedChat : c)));
    if (activeChatConversation?.id === chatId) {
      setActiveChatConversation(updatedChat);
    }

    api.sendMessage(chatId, '🎙️ Nota de voz', 'audio', { isVoiceNote: true, voiceDurationSec: durationSec }).catch(() => {});
  };

  const handleToggleFavorite = (chatId: string) => {
    setConversations(prev =>
      prev.map(c => (c.id === chatId ? { ...c, isFavorite: !c.isFavorite } : c))
    );
  };

  const handleRevealLike = (id: string) => {
    setLikesList(prev => prev.map(item => (item.id === id ? { ...item, blurred: false } : item)));
  };

  const handleActivateBoost = async () => {
    try {
      await api.activateBoost();
      setBoostActive(true);
      setUserProfile(prev => ({ ...prev, boostsCount: prev.boostsCount + 1 }));
      setTimeout(() => setBoostActive(false), 30000);
    } catch {
      setBoostActive(true);
    }
  };

  const totalUnreadChats = conversations.reduce((acc, curr) => acc + curr.unreadCount, 0);

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center selection:bg-sky-200 selection:text-sky-900 font-sans">
      {/* Mobile Shell Frame */}
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col overflow-x-hidden">
        
        {/* Dynamic Top Header */}
        <Header
          activeTab={activeTab}
          onOpenBoost={() => setIsBoostModalOpen(true)}
          onOpenFilters={() => setIsFiltersModalOpen(true)}
          onOpenSettings={() => setIsEditProfileOpen(true)}
          onOpenEditProfile={() => setIsEditProfileOpen(true)}
          onOpenGold={() => setIsGoldModalOpen(true)}
          boostActive={boostActive}
        />

        {/* Tab Body Content */}
        <main className="flex-1">
          {activeTab === 'personas' && (
            <PersonasTab
              candidates={candidates}
              onLike={handleLike}
              onPass={handlePass}
              onRewind={handleRewind}
              onWave={handleWave}
              onDirectMessage={handleDirectMessage}
              canRewind={swipeHistory.length > 0}
            />
          )}

          {activeTab === 'mapa' && (
            <MapaTab
              candidates={candidates}
              userProfile={userProfile}
              onUpdateUserProfile={(upd) => {
                setUserProfile({ ...userProfile, ...upd });
                api.updateProfile(upd).catch(() => {});
              }}
              onSelectCandidateForChat={handleStartChatFromCandidate}
              onLikeCandidate={handleLike}
              onWaveCandidate={handleWave}
            />
          )}

          {activeTab === 'likes' && (
            <LikesTab
              likesList={likesList}
              onOpenGold={() => setIsGoldModalOpen(true)}
              onSelectCandidateForChat={handleStartChatFromCandidate}
              isGold={isGold}
              onRevealLike={handleRevealLike}
            />
          )}

          {activeTab === 'chats' && (
            <ChatsTab
              conversations={conversations}
              newBumpsCandidates={candidates.slice(0, 7)}
              onOpenConversation={(chat) => {
                setActiveChatConversation(chat);
                api.markConversationRead(chat.id).catch(() => {});
              }}
              onOpenCandidateChat={handleStartChatFromCandidate}
              onOpenGold={() => setIsGoldModalOpen(true)}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {activeTab === 'perfil' && (
            <PerfilTab
              userProfile={userProfile}
              onOpenEditProfile={() => setIsEditProfileOpen(true)}
              onOpenGold={() => setIsGoldModalOpen(true)}
              onOpenBoost={() => setIsBoostModalOpen(true)}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              onOpenAdmin={() => setIsAdminModalOpen(true)}
              onLogout={handleLogout}
              isAuthenticated={isAuthenticated}
            />
          )}
        </main>

        {/* Bottom 5-Tab Navigation Bar */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          likesBadge={99}
          chatsBadge={totalUnreadChats || 3}
        />

        {/* Active Chat Conversation Fullscreen Modal */}
        <AnimatePresence>
          {activeChatConversation && (
            <ChatRoomModal
              conversation={activeChatConversation}
              userProfile={userProfile}
              onClose={() => setActiveChatConversation(null)}
              onSendMessage={handleSendMessage}
              onSendVoiceNote={handleSendVoiceNote}
            />
          )}
        </AnimatePresence>

        {/* Auth (Login & Register) Modal */}
        <AnimatePresence>
          {isAuthModalOpen && (
            <AuthModal
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              onSuccess={handleAuthSuccess}
            />
          )}
        </AnimatePresence>

        {/* Admin Moderation & Backend Modal */}
        <AnimatePresence>
          {isAdminModalOpen && (
            <AdminModal
              isOpen={isAdminModalOpen}
              onClose={() => setIsAdminModalOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Lovvi Gold VIP Modal */}
        <AnimatePresence>
          {isGoldModalOpen && (
            <GoldUpgradeModal
              onClose={() => setIsGoldModalOpen(false)}
              onUpgradeSuccess={() => {
                setIsGold(true);
                setUserProfile(prev => ({ ...prev, isGold: true }));
                setLikesList(prev => prev.map(l => ({ ...l, blurred: false })));
              }}
            />
          )}
        </AnimatePresence>

        {/* Edit Profile Modal */}
        <AnimatePresence>
          {isEditProfileOpen && (
            <EditProfileModal
              userProfile={userProfile}
              onClose={() => setIsEditProfileOpen(false)}
              onSave={(updated) => {
                setUserProfile(prev => ({ ...prev, ...updated }));
                api.updateProfile({
                  name: updated.name,
                  bio: updated.bio,
                  occupation: updated.job,
                  city: updated.city,
                  photos: updated.photos,
                  interests: updated.interests,
                  relationshipGoal: updated.intent,
                  age: updated.age,
                  height: updated.height,
                  zodiac: updated.zodiac,
                  languages: updated.languages,
                }).catch(() => {});
              }}
            />
          )}
        </AnimatePresence>

        {/* Direct Instant Message Modal */}
        <AnimatePresence>
          {directMessageCandidate && (
            <DirectMessageModal
              candidate={directMessageCandidate}
              onClose={() => setDirectMessageCandidate(null)}
              onSendDirectMessage={handleSendDirectMessageConfirm}
            />
          )}
        </AnimatePresence>

        {/* Filters Modal */}
        <AnimatePresence>
          {isFiltersModalOpen && (
            <FiltersModal
              filters={filters}
              onClose={() => setIsFiltersModalOpen(false)}
              onApplyFilters={(f) => setFilters(f)}
            />
          )}
        </AnimatePresence>

        {/* Boost Modal */}
        <AnimatePresence>
          {isBoostModalOpen && (
            <BoostModal
              onClose={() => setIsBoostModalOpen(false)}
              onActivateBoost={handleActivateBoost}
              boostActive={boostActive}
            />
          )}
        </AnimatePresence>

        {/* Match Celebration Modal */}
        <AnimatePresence>
          {celebrationCandidate && (
            <MatchCelebrationModal
              candidate={celebrationCandidate}
              userProfile={userProfile}
              onClose={() => setCelebrationCandidate(null)}
              onStartChat={handleStartChatFromCandidate}
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

export default App;
