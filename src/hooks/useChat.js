import { useState, useCallback, useRef } from 'react';
import { mockChatMessage, sendChatMessage } from '../api/analyzerApi';
const USE_MOCK = process.env.REACT_APP_MOCK !== 'false';
const URL_REGEX = /^https?:\/\/.+\..+/i;
export function useChat(analysisId = null) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const updateMessage = useCallback((id, chunk) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content: m.content + chunk } : m));
  }, []);
  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;
    const isUrl = URL_REGEX.test(text.trim().split('\n')[0]);
    setError(null); setIsLoading(true);
    setMessages(prev => [...prev, { id: Date.now()+Math.random(), role: 'user', content: text, timestamp: new Date() }]);
    const assistantId = Date.now()+Math.random();
    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', timestamp: new Date(), loading: isUrl }]);
    try {
      if (USE_MOCK) {
        const response = await mockChatMessage(text);
        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, loading: false } : m));
        for (let i = 0; i < response.length; i++) {
          await new Promise(r => setTimeout(r, 12));
          updateMessage(assistantId, response[i]);
        }
      } else {
        const history = messages.map(m => ({ role: m.role, content: m.content }));
        const reader = await sendChatMessage(analysisId, text, history);
        const decoder = new TextDecoder();
        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, loading: false } : m));
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          updateMessage(assistantId, decoder.decode(value, { stream: true }));
        }
      }
    } catch (err) {
      setError(err.message);
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, loading: false, content: `⚠️ Ошибка: ${err.message}` } : m));
    } finally {
      setIsLoading(false);
      // Mark the assistant message as fully streamed so PDF button appears
      setMessages(prev => prev.map(m =>
        m.role === 'assistant' && m.content.length > 0 ? { ...m, streamingDone: true } : m
      ));
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isLoading, messages, analysisId, updateMessage]);
  const clearHistory = useCallback(() => setMessages([]), []);
  return { messages, setMessages, isLoading, error, sendMessage, clearHistory, bottomRef };
}
