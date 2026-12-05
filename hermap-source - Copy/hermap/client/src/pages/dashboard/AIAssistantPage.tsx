import {
  AlertTriangle,
  Bot,
  Eraser,
  History,
  MessageSquareHeart,
  Send,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { AIConversation, AssistantLanguage } from '../../types';

interface ChatMessageUI {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  isEmergencyFlagged?: boolean;
  suggestedLinks?: { label: string; to: string }[];
}

const SUGGESTED_QUESTIONS: Record<AssistantLanguage, string[]> = {
  en: [
    'How can I create a personal safety plan?',
    'What legal support options exist without rushing to court?',
    'How does anonymous reporting protect my privacy?',
    'Where can I find confidential medical or counseling care?',
  ],
  am: [
    'የግል ደህንነት እቅድ እንዴት ማዘጋጀት እችላለሁ?',
    'ስለ ህግ ድጋፍ እና የሴቶች መብቶች መረጃ እፈልጋለሁ',
    'ስም-አልባ ሪፖርት ግላዊነቴን እንዴት ይጠብቃል?',
    'የስነ-ልቦና እና የህክምና ድጋፍ የት ማግኘት እችላለሁ?',
  ],
};

export function AIAssistantPage() {
  const { showToast } = useToast();
  const [language, setLanguage] = useState<AssistantLanguage>('en');
  const [saveHistory, setSaveHistory] = useState(true);
  const [isMockMode, setIsMockMode] = useState(true);
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessageUI[]>([
    {
      id: 'welcome',
      role: 'ASSISTANT',
      content:
        'Hello, I am the የእሷMAP AI Support Assistant. You are in a respectful, judgment-free space. I can provide general information on safety planning, women’s rights, medical/legal/psychological care navigation, and how confidential requests work.\n\nPlease remember: I provide general information only—not professional counseling, medical diagnosis, or legal advice.',
      suggestedLinks: [
        { label: 'Explore Safety Map', to: '/dashboard/map' },
        { label: 'Awareness Center', to: '/dashboard/awareness' },
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const [statusRes, convRes] = await Promise.all([
        apiRequest<{ isMockMode: boolean }>('/api/ai/status'),
        apiRequest<{ conversations: AIConversation[] }>('/api/ai/conversations'),
      ]);
      setIsMockMode(statusRes.isMockMode);
      setConversations(convRes.conversations);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || typing) return;

    const userBubble: ChatMessageUI = {
      id: `user-${Date.now()}`,
      role: 'USER',
      content,
    };
    setMessages((prev) => [...prev, userBubble]);
    if (!textToSend) setInput('');
    setTyping(true);

    try {
      const res = await apiRequest<{
        conversationId: string | null;
        reply: {
          content: string;
          isEmergencyFlagged: boolean;
          isMockMode: boolean;
          suggestedLinks: { label: string; to: string }[];
        };
      }>('/api/ai/chat', {
        method: 'POST',
        body: {
          conversationId: saveHistory ? activeConversationId : undefined,
          message: content,
          language,
          saveHistory,
        },
      });

      setIsMockMode(res.reply.isMockMode);
      if (res.conversationId) {
        setActiveConversationId(res.conversationId);
        loadConversations();
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'ASSISTANT',
          content: res.reply.content,
          isEmergencyFlagged: res.reply.isEmergencyFlagged,
          suggestedLinks: res.reply.suggestedLinks,
        },
      ]);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to send message.', 'error');
    } finally {
      setTyping(false);
    }
  };

  const handleClearCurrent = () => {
    setActiveConversationId(undefined);
    setMessages([
      {
        id: 'reset',
        role: 'ASSISTANT',
        content:
          language === 'am'
            ? 'አዲስ ውይይት ተጀምሯል። በሰላም እና ያለ ፍርድ ጥያቄዎን መጠየቅ ይችላሉ።'
            : 'Started a fresh session. Ask any question at your own pace.',
      },
    ]);
  };

  const handleDeleteAllHistory = async () => {
    try {
      await apiRequest('/api/ai/conversations', { method: 'DELETE' });
      setConversations([]);
      handleClearCurrent();
      showToast('All saved AI conversation history deleted.', 'success');
    } catch {
      showToast('Failed to clear saved history.', 'error');
    }
  };

  const handleSelectConversation = (conv: AIConversation) => {
    setActiveConversationId(conv.id);
    setLanguage(conv.language);
    setMessages(
      conv.messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        isEmergencyFlagged: m.isEmergencyFlagged,
      })),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#24202B] flex items-center gap-2">
            <MessageSquareHeart className="w-6 h-6 text-[#7546A5]" />
            AI Support & Guidance Assistant
          </h1>
          <p className="text-sm text-gray-600">
            Nonjudgmental information in English & Amharic • Not a substitute for professional medical, legal, or counseling care.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F2ECF8] text-[#542C78] border border-purple-200 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {isMockMode ? 'Mock AI Mode (Demo)' : 'Connected AI Provider'}
          </span>
          <select
            aria-label="Assistant language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as AssistantLanguage)}
            className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#542C78]"
          >
            <option value="en">English</option>
            <option value="am">አማርኛ (Amharic)</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Privacy & History Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="hermap-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#542C78] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Privacy Controls
              </span>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={saveHistory}
                onChange={(e) => setSaveHistory(e.target.checked)}
                className="mt-0.5 rounded border-purple-300 text-[#7546A5]"
              />
              <span>
                Save conversation history to my account (uncheck for ephemeral no-save session).
              </span>
            </label>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleClearCurrent} className="flex-1">
                <Eraser className="w-3.5 h-3.5" /> New Chat
              </Button>
              <Button variant="outline" size="sm" onClick={handleDeleteAllHistory} className="flex-1">
                <Trash2 className="w-3.5 h-3.5" /> Delete All
              </Button>
            </div>
          </div>

          <div className="hermap-card p-4 space-y-3">
            <h2 className="text-xs font-bold uppercase text-[#542C78] flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" /> Saved Sessions
            </h2>
            {conversations.length === 0 ? (
              <p className="text-xs text-gray-500">No saved conversations.</p>
            ) : (
              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition ${
                      activeConversationId === conv.id
                        ? 'bg-[#7546A5] text-white'
                        : 'bg-[#F7F7FA] hover:bg-[#F2ECF8] text-[#24202B]'
                    }`}
                  >
                    <div className="font-semibold truncate">{conv.title}</div>
                    <div className="text-[10px] opacity-75">
                      {conv.language.toUpperCase()} • {conv.messages.length} msgs
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hermap-card p-4 space-y-2.5">
            <h2 className="text-xs font-bold uppercase text-[#542C78]">Suggested Questions</h2>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS[language].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full text-left text-xs px-3 py-2 rounded-xl border border-purple-100 hover:border-[#7546A5] hover:bg-[#F2ECF8]/60 text-[#24202B] transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-8 hermap-card flex flex-col h-[600px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'USER';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#7546A5] text-white'
                        : msg.isEmergencyFlagged
                          ? 'bg-rose-50 border-2 border-rose-300 text-rose-950'
                          : 'bg-[#F7F7FA] border border-purple-100 text-[#24202B]'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold mb-1.5 text-[#542C78]">
                        {msg.isEmergencyFlagged ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" />
                        )}
                        <span>{msg.isEmergencyFlagged ? 'Immediate Safety Priority' : 'የእሷMAP Assistant'}</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.suggestedLinks && msg.suggestedLinks.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-purple-200/70 flex flex-wrap gap-2">
                        {msg.suggestedLinks.map((lnk) => (
                          <Link
                            key={lnk.to}
                            to={lnk.to}
                            className="px-3 py-1 rounded-lg bg-white border border-purple-200 text-xs font-semibold text-[#542C78] hover:bg-[#F2ECF8]"
                          >
                            {lnk.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {typing && (
              <div className="flex items-start">
                <div className="rounded-2xl bg-[#F2ECF8] px-4 py-3 text-xs font-medium text-[#542C78] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7546A5] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#7546A5] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-[#7546A5] animate-bounce [animation-delay:0.3s]" />
                  <span>Preparing supportive guidance...</span>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-purple-100 flex gap-2.5 bg-white rounded-b-2xl"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'am'
                  ? 'ጥያቄዎን በአማርኛ ወይም በእንግሊዝኛ ይጻፉ...'
                  : 'Ask about safety planning, rights, support options...'
              }
              className="hermap-input flex-1"
            />
            <Button type="submit" disabled={typing || !input.trim()}>
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
