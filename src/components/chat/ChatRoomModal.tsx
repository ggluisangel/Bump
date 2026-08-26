import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Mic, Image as ImageIcon, Smile, ShieldCheck, Phone, Video, MoreVertical, Sparkles, Check, CheckCheck, Languages, Play, Pause } from 'lucide-react';
import { ChatConversation, ChatMessage, UserProfile } from '../../types';

interface ChatRoomModalProps {
  conversation: ChatConversation;
  userProfile: UserProfile;
  onClose: () => void;
  onSendMessage: (chatId: string, text: string) => void;
  onSendVoiceNote: (chatId: string, durationSec: number) => void;
}

export const ChatRoomModal: React.FC<ChatRoomModalProps> = ({
  conversation,
  userProfile,
  onClose,
  onSendMessage,
  onSendVoiceNote,
}) => {
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [icebreakers, setIcebreakers] = useState<string[]>([
    `¡Hola ${conversation.partner.name}! Me encantó tu foto de perfil ✨`,
    `¿Qué planes tienes para este fin de semana? 🌴`,
    `Vi que te gusta ${conversation.partner.interests[0] || 'viajar'} ☕ ¿Cómo empezaste con eso?`,
  ]);
  const [showTranslateMap, setShowTranslateMap] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<any>(null);

  const partner = conversation.partner;

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages, conversation.isTyping]);

  // Voice note timer simulation
  useEffect(() => {
    if (isRecordingVoice) {
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecordingVoice]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText.trim();
    setInputText('');
    onSendMessage(conversation.id, text);
  };

  const handleFinishVoiceRecord = () => {
    setIsRecordingVoice(false);
    const duration = Math.max(recordingSeconds, 2);
    onSendVoiceNote(conversation.id, duration);
  };

  const toggleTranslation = (msgId: string) => {
    setShowTranslateMap(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const togglePlayVoice = (id: string) => {
    if (playingVoiceId === id) {
      setPlayingVoiceId(null);
    } else {
      setPlayingVoiceId(id);
      setTimeout(() => setPlayingVoiceId(null), 4000);
    }
  };

  return (
    <motion.div
      id="chat-room-modal"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="fixed inset-0 z-50 bg-white flex flex-col max-w-md mx-auto h-full shadow-2xl"
    >
      {/* Chat Room Top Navigation Bar */}
      <header className="px-3 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-100 flex items-center justify-between z-10 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-700 hover:bg-slate-100 active:scale-90 transition-transform"
            title="Volver"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          {/* Partner Avatar + Flag + Online Dot */}
          <div className="relative">
            <img
              src={partner.photos[0]}
              alt={partner.name}
              className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-200"
              referrerPolicy="no-referrer"
            />
            <span className="absolute -bottom-1 -left-1 text-xs rounded-full bg-white shadow-xs w-4 h-4 flex items-center justify-center">
              {partner.flagEmoji}
            </span>
            {partner.online && (
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-900 text-sm">{partner.name}, {partner.age}</span>
              {partner.verified && (
                <ShieldCheck className="w-4 h-4 text-[#00AEF0]" />
              )}
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              {partner.online ? 'En línea ahora' : partner.lastSeen || 'Desconectado'}
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 text-slate-600">
          <button
            onClick={() => alert(`Llamada de voz simulada a ${partner.name}... 📞`)}
            className="p-2 rounded-full hover:bg-slate-100 active:scale-90 transition-transform text-[#00AEF0]"
            title="Llamada"
          >
            <Phone className="w-5 h-5" />
          </button>
          <button
            onClick={() => alert(`Videollamada simulada con ${partner.name}... 📹`)}
            className="p-2 rounded-full hover:bg-slate-100 active:scale-90 transition-transform text-[#00AEF0]"
            title="Videollamada"
          >
            <Video className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages Stream Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8fafc]">
        
        {/* Match Header Badge */}
        <div className="flex flex-col items-center justify-center my-4 text-center">
          <div className="relative mb-2">
            <div className="flex items-center -space-x-3">
              <img
                src={userProfile.avatarUrl}
                alt="user"
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md z-10"
                referrerPolicy="no-referrer"
              />
              <img
                src={partner.photos[0]}
                alt={partner.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md z-0"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#FF3B6F] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              Lovvi Match ✨
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Hiciste Lovvi con {partner.name} de {partner.city}
          </p>
          <p className="text-[11px] text-slate-400">
            {partner.intent}
          </p>
        </div>

        {/* Icebreakers suggestions pills */}
        {conversation.messages.length <= 2 && (
          <div className="space-y-1.5 py-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 justify-center">
              <Sparkles className="w-3 h-3 text-[#00AEF0]" />
              Sugerencias para romper el hielo
            </span>
            <div className="flex flex-col gap-1.5">
              {icebreakers.map((icebreaker, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(conversation.id, icebreaker)}
                  className="bg-white hover:bg-sky-50 border border-sky-100 text-slate-700 text-xs font-medium px-3.5 py-2 rounded-2xl text-left shadow-xs transition-colors flex items-center justify-between group active:scale-98"
                >
                  <span>{icebreaker}</span>
                  <Send className="w-3.5 h-3.5 text-[#00AEF0] opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Bubbles */}
        {conversation.messages.map((msg) => {
          const isMine = msg.isMine;
          const showTrans = showTranslateMap[msg.id];

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[78%] px-4 py-2.5 rounded-3xl text-sm relative shadow-xs ${
                  isMine
                    ? 'bg-[#00AEF0] text-white rounded-br-xs'
                    : 'bg-white text-slate-800 border border-slate-100 rounded-bl-xs'
                }`}
              >
                {/* Voice Note Audio Player Simulation */}
                {msg.isVoiceNote ? (
                  <div className="flex items-center gap-3 py-1">
                    <button
                      onClick={() => togglePlayVoice(msg.id)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform ${
                        isMine ? 'bg-white text-[#00AEF0]' : 'bg-[#00AEF0] text-white'
                      }`}
                    >
                      {playingVoiceId === msg.id ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </button>

                    {/* Animated Sound Waves */}
                    <div className="flex items-center gap-0.5 h-6">
                      {[12, 24, 16, 28, 20, 14, 22, 10, 18, 26, 15, 8].map((height, i) => (
                        <div
                          key={i}
                          style={{ height: playingVoiceId === msg.id ? `${height}px` : '8px' }}
                          className={`w-1 rounded-full transition-all duration-200 ${
                            isMine ? 'bg-white/80' : 'bg-[#00AEF0]/80'
                          }`}
                        />
                      ))}
                    </div>

                    <span className="text-[11px] font-mono opacity-85">
                      0:0{msg.voiceDurationSec || 3}
                    </span>
                  </div>
                ) : (
                  <div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {/* Translation feature */}
                    {msg.translation && showTrans && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-200/60 text-xs italic text-slate-600">
                        🌐 {msg.translation}
                      </div>
                    )}
                  </div>
                )}

                {/* Bubble Footer info */}
                <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMine ? 'text-white/80' : 'text-slate-400'}`}>
                  <span>{msg.timestamp}</span>
                  {isMine && (
                    <span>
                      {msg.status === 'read' ? (
                        <CheckCheck className="w-3 h-3 text-sky-200" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* AI Real-time Typing Bubble */}
        {conversation.isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-slate-400 text-xs"
          >
            <div className="bg-white border border-slate-100 px-3 py-2 rounded-2xl flex items-center gap-1 shadow-xs">
              <span className="w-2 h-2 bg-[#00AEF0] rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-[#00AEF0] rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 bg-[#00AEF0] rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
            <span className="text-[11px] font-medium">{partner.name} está escribiendo...</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-white border-t border-slate-100 flex flex-col gap-2">
        {isRecordingVoice ? (
          <div className="flex items-center justify-between bg-rose-50 border border-rose-200 px-4 py-2.5 rounded-full animate-pulse">
            <div className="flex items-center gap-2 text-rose-600 text-sm font-bold">
              <span className="w-3 h-3 bg-rose-500 rounded-full animate-ping" />
              <span>Grabando nota de voz... 0:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsRecordingVoice(false)}
                className="text-xs text-slate-500 font-bold px-2 py-1"
              >
                Cancelar
              </button>
              <button
                onClick={handleFinishVoiceRecord}
                className="bg-[#00AEF0] text-white px-3.5 py-1 rounded-full text-xs font-bold shadow-sm"
              >
                Enviar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => alert('Simulador: Puedes compartir fotos de tus viajes y momentos especiales 📸')}
              className="p-2 text-slate-400 hover:text-[#00AEF0] active:scale-90 transition-transform rounded-full hover:bg-slate-100"
              title="Enviar foto"
            >
              <ImageIcon className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Escribe a ${partner.name}...`}
              className="flex-1 bg-slate-100 focus:bg-white border border-transparent focus:border-[#00AEF0] rounded-full px-4 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400"
            />

            {inputText.trim() ? (
              <button
                type="submit"
                className="w-10 h-10 bg-[#00AEF0] text-white rounded-full flex items-center justify-center shadow-md hover:bg-sky-500 active:scale-90 transition-transform"
                title="Enviar mensaje"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsRecordingVoice(true)}
                className="w-10 h-10 bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-[#00AEF0] rounded-full flex items-center justify-center active:scale-90 transition-transform"
                title="Grabar audio"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </form>
        )}
      </div>
    </motion.div>
  );
};
