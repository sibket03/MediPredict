import React, { useState, useRef, useEffect } from 'react';
import { healthService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageHeader from '../components/PageHeader';
import { Bot, Send, User } from 'lucide-react';

const ChatbotPage = () => {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: t('chat_welcome'),
      actions: [t('chat_sug_1'), t('chat_sug_2'), t('chat_sug_3')],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (queryText) => {
    const textToSend = (queryText ?? input).trim();
    if (!textToSend || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    if (!queryText) setInput('');

    setLoading(true);
    try {
      const res = await healthService.queryChatbot(textToSend);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: res.reply, actions: res.suggested_actions },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'I am experiencing connection difficulties. Please try again shortly.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        icon={Bot}
        title={t('chat_title')}
        subtitle={t('chat_sub')}
        iconClass="bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400"
      />

      <div className="app-card rounded-2xl h-[calc(100vh-16rem)] min-h-[460px] max-h-[680px] flex flex-col overflow-hidden">
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40 dark:bg-slate-950/30">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 max-w-[88%] sm:max-w-[80%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0 ${
                m.sender === 'user' ? 'bg-teal-600' : 'bg-slate-800 dark:bg-slate-700'
              }`}>
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className={`space-y-2 text-xs px-4 py-3 rounded-2xl shadow-sm ${
                m.sender === 'user'
                  ? 'bg-teal-600 text-white rounded-tr-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-sm border border-slate-200 dark:border-slate-700'
              }`}>
                <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>

                {Array.isArray(m.actions) && m.actions.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {m.actions.map((act, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSend(act)}
                        className="px-2.5 py-1 bg-slate-50 dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-lg text-[11px] font-medium text-teal-700 dark:text-teal-300 border border-slate-200 dark:border-slate-700 transition-colors"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-2.5 items-center text-xs text-slate-500 dark:text-slate-400">
              <div className="w-8 h-8 rounded-full bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <span>Analyzing your question...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
          <input
            type="text"
            placeholder={t('chat_placeholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="form-input py-2.5 text-xs flex-1"
          />
          <button type="submit" disabled={!input.trim() || loading} className="btn-primary px-4 py-2.5 text-xs flex-shrink-0">
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('btn_send')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatbotPage;
