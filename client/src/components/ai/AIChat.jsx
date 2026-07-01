import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { aiService } from '../../services/aiService.js';
import toast from 'react-hot-toast';

const QUICK_QUESTIONS = [
  'Is this candidate a strong fit?',
  'What are the biggest red flags?',
  'Should we fast-track to interview?',
  'How do they compare to a senior role?',
];

export default function AIChat({ applicationId, candidateName }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi! I've analyzed ${candidateName}'s application. Ask me anything about their fit for this role.` },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (question) => {
    const q = question || input.trim();
    if (!q) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setLoading(true);
    try {
      const { data } = await aiService.chat(applicationId, q);
      setMessages((m) => [...m, { role: 'assistant', content: data.data.answer }]);
    } catch {
      toast.error('AI chat unavailable');
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="card flex flex-col" style={{ height: 420 }}>
      <div className="flex items-center gap-2 p-4 border-b border-gray-100">
        <div className="w-7 h-7 bg-brand-100 rounded-lg flex items-center justify-center">
          <Bot className="w-4 h-4 text-brand-600" />
        </div>
        <h3 className="font-semibold text-sm text-gray-900">AI Recruiter Assistant</h3>
        <span className="w-2 h-2 bg-green-400 rounded-full ml-auto" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'assistant' ? 'bg-brand-100' : 'bg-primary-100'}`}>
              {msg.role === 'assistant' ? <Bot className="w-3.5 h-3.5 text-brand-600" /> : <User className="w-3.5 h-3.5 text-primary-600" />}
            </div>
            <div className={`max-w-[80%] px-3 py-2 rounded-xl text-xs leading-relaxed ${msg.role === 'assistant' ? 'bg-gray-50 text-gray-700' : 'bg-primary-600 text-white'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-brand-100 rounded-full flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-brand-600" />
            </div>
            <div className="bg-gray-50 px-3 py-2 rounded-xl">
              <div className="flex gap-1">
                {[0,1,2].map((d) => <span key={d} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d * 150}ms` }} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
        {QUICK_QUESTIONS.map((q) => (
          <button key={q} onClick={() => sendMessage(q)} disabled={loading}
            className="text-xs px-2.5 py-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-primary-50 hover:text-primary-700 whitespace-nowrap transition-colors flex-shrink-0 border border-gray-200">
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 pt-2 border-t border-gray-100">
        <div className="flex gap-2">
          <input className="input flex-1 text-sm h-9" placeholder="Ask about this candidate…"
            value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && sendMessage()} disabled={loading} />
          <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="btn-primary h-9 px-3">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
