import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageCircle, Loader2 } from 'lucide-react';

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string | Date;
}

interface Props {
  // Chat is keyed by the specific brief INSTANCE so re-running an analysis
  // starts a fresh thread pinned to that report.
  briefId: string;
  openaiKey?: string;
}

const STARTER_PROMPTS = [
  'What would you patch first?',
  'Is the license a deal-breaker for an acquirer?',
  'How big is the bus-factor risk on this codebase?',
  'What would a 90-day integration plan look like?',
];

const FollowUpChat: React.FC<Props> = ({ briefId, openaiKey }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const apiBase = `/api/briefs/by-id/${briefId}/chat`;

  useEffect(() => {
    if (!briefId) return;
    fetch(apiBase)
      .then((r) => r.json())
      .then((data) => setMessages(data.messages || []))
      .catch(() => {});
  }, [apiBase, briefId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async (override?: string) => {
    const text = (override ?? input).trim();
    if (!text || loading) return;
    setError(null);
    setLoading(true);

    // Optimistic
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');

    try {
      const res = await fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, openaiKey: openaiKey || undefined }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Chat failed');
      }
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chat failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-strong rounded-2xl p-6 flex flex-col h-[520px]" data-testid="follow-up-chat">
      <div className="flex items-center gap-3 mb-4">
        <MessageCircle className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-bold text-white">Follow-up chat</h3>
        <span className="ml-auto text-xs text-gray-400">Ask anything about this brief</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
        {messages.length === 0 && (
          <div className="py-4 space-y-3">
            <div className="text-xs text-gray-400 text-center uppercase tracking-wide">
              Try a starter question
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STARTER_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => send(p)}
                  disabled={loading}
                  className="text-left text-xs text-gray-200 glass rounded-lg px-3 py-2 hover:bg-blue-500/10 hover:border-blue-500/30 transition disabled:opacity-50"
                  data-testid={`button-starter-${i}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={m.id || i}
            className={`p-3 rounded-xl text-sm ${
              m.role === 'user'
                ? 'bg-blue-500/15 border border-blue-500/20 text-white ml-8'
                : 'glass text-gray-200 mr-8'
            }`}
            data-testid={`chat-msg-${i}`}
          >
            <div className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wide">
              {m.role === 'user' ? 'You' : 'STACKS'}
            </div>
            <p className="whitespace-pre-wrap break-words">{m.content}</p>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-gray-400 mr-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            Thinking…
          </div>
        )}
      </div>

      {error && (
        <div className="mb-3 p-2 text-xs text-red-300 bg-red-500/15 border border-red-500/20 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}

          placeholder="Ask a follow-up question…"
          className="flex-1 px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none text-sm"
          data-testid="input-chat"
          disabled={loading}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          className="px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl text-white disabled:opacity-50 hover:scale-105 transition-transform"
          data-testid="button-send-chat"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default FollowUpChat;
