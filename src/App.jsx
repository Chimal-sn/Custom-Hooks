import { useState, useEffect, useRef } from 'react';
import { SendHorizontal, AlertCircle, Bot, User } from 'lucide-react';
import { useGlobal } from './context/global-context.jsx';
import useOllamaHook from './api/useOllamaHook.js';
import History from './History.jsx';

function parseDeepSeekResponse(text) {
  const thinkMatch = text.match(/<think>([\s\S]*?)(<\/think>|$)/);
  if (!thinkMatch) {
    return { thinking: '', answer: text };
  }
  const thinking = thinkMatch[1].trim();
  const answer = text.replace(/<think>[\s\S]*?(<\/think>|$)/, '').trim();
  return { thinking, answer };
}

export default function App() {
  const { state, dispatch } = useGlobal();
  const { handleSubmit, response, error, loading, resetResponse } =
    useOllamaHook();

  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState('');
  const messagesEndRef = useRef(null);

  const messages = state.currentChat;

  useEffect(() => {
    if (!response) return;

    const updated = [...state.currentChat];
    const lastIndex = updated.length - 1;

    if (lastIndex >= 0 && updated[lastIndex].sender === 'bot') {
      updated[lastIndex] = { ...updated[lastIndex], text: response };
    } else {
      updated.push({ text: response, sender: 'bot' });
    }

    dispatch({ type: '@current_chat', payload: updated });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();

    if (trimmed.length < 2) {
      setValidationError('Escribe al menos 2 caracteres.');
      return;
    }

    setValidationError('');
    setInput('');

    const nextMessages = [
      ...messages,
      { text: trimmed, sender: 'user' },
      { text: '', sender: 'bot' },
    ];

    dispatch({ type: '@current_chat', payload: nextMessages });
    handleSubmit(trimmed);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-900 text-white">
      <History onNewChat={resetResponse} />

      <main className="flex flex-col flex-1 h-screen min-w-0">
        <header className="px-6 py-3 border-b border-gray-800 bg-gray-900/80 flex items-center justify-between">
          <h1 className="text-sm font-medium text-gray-300">
            Chat con DeepSeek R1 (Ollama Local)
          </h1>
          <span className="text-xs text-gray-500">
            {loading ? 'Generando respuesta...' : 'Listo'}
          </span>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 flex flex-col">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400">
              <Bot size={40} className="mb-3 text-blue-400" />
              <p className="text-base font-medium text-gray-200">
                ¿En qué te puedo ayudar hoy?
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Envía un mensaje para comenzar una conversación con deepseek-r1:1.5b
              </p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isUser = msg.sender === 'user';
              const { thinking, answer } = isUser
                ? { thinking: '', answer: msg.text }
                : parseDeepSeekResponse(msg.text);

              return (
                <div
                  key={index}
                  className={`flex gap-3 max-w-3xl ${
                    isUser ? 'self-end flex-row-reverse' : 'self-start'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isUser ? 'bg-blue-600' : 'bg-gray-700'
                    }`}
                  >
                    {isUser ? <User size={16} /> : <Bot size={16} />}
                  </div>

                  <div
                    className={`px-4 py-2.5 rounded-xl text-sm whitespace-pre-wrap ${
                      isUser
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-100 border border-gray-700'
                    }`}
                  >
                    {!isUser && thinking && (
                      <details className="mb-2 text-xs text-gray-400">
                        <summary className="cursor-pointer select-none hover:text-gray-300">
                          Razonamiento del modelo
                        </summary>
                        <p className="mt-1 pl-2 border-l border-gray-600 italic">
                          {thinking}
                        </p>
                      </details>
                    )}

                    {answer ||
                      (!isUser &&
                        loading &&
                        index === messages.length - 1 && (
                          <span className="animate-pulse text-gray-400">
                            Pensando...
                          </span>
                        ))}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="mx-6 mb-2 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={onSubmit}
          className="p-4 border-t border-gray-800 bg-gray-900"
        >
          <div className="flex items-center gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe un mensaje..."
              disabled={loading}
              className="flex-1 p-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Enviar mensaje"
              className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              <SendHorizontal size={20} />
            </button>
          </div>
          {validationError && (
            <p className="text-red-400 text-xs mt-1.5 max-w-4xl mx-auto">
              {validationError}
            </p>
          )}
        </form>
      </main>
    </div>
  );
}
