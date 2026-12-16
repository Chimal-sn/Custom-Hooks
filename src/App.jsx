import { useState, useEffect, useRef } from 'react';
import { ArrowUp, AlertCircle } from 'lucide-react';
import { useGlobal } from './context/global-context.jsx';
import useOllamaHook from './api/useOllamaHook.js';
import History from './History.jsx';

function stripThinkingTags(text) {
  return text.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF7F2] text-[#2C2520]">
      <History onNewChat={resetResponse} />

      <main className="flex flex-col flex-1 h-screen min-w-0">
        <header className="px-8 py-4 border-b border-[#E6DDD0] bg-[#FAF7F2]/90 flex items-center justify-between">
          <h1 className="text-sm font-medium tracking-wide text-[#5C5046]">
            Espacio de consultas
          </h1>
          <div className="flex items-center gap-2 text-xs text-[#8C7E70]">
            <span
              className={`w-2 h-2 rounded-full ${
                loading ? 'bg-[#C87D4B] animate-pulse' : 'bg-[#6F8F72]'
              }`}
            />
            <span>{loading ? 'Escribiendo...' : 'Disponible'}</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-3xl mx-auto flex flex-col space-y-5 min-h-full">
            {messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
                <p className="text-2xl font-medium tracking-tight text-[#2C2520]">
                  ¿Sobre qué quieres conversar hoy?
                </p>
                <p className="text-sm text-[#8C7E70] mt-2 max-w-md">
                  Escribe tu consulta abajo para comenzar una nueva sesión y
                  guardarla en tu historial cuando quieras.
                </p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                const displayText = isUser
                  ? msg.text
                  : stripThinkingTags(msg.text);

                return (
                  <div
                    key={index}
                    className={`flex flex-col max-w-[82%] ${
                      isUser ? 'self-end items-end' : 'self-start items-start'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-[#9B8B7A] mb-1 px-1">
                      {isUser ? 'Tú' : 'Respuesta'}
                    </span>

                    <div
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#B45A3C] text-[#FAF7F2] rounded-br-sm shadow-xs'
                          : 'bg-white text-[#2C2520] border border-[#E6DDD0] rounded-bl-sm shadow-xs'
                      }`}
                    >
                      {displayText ||
                        (!isUser &&
                          loading &&
                          index === messages.length - 1 && (
                            <span className="animate-pulse text-[#8C7E70]">
                              Escribiendo...
                            </span>
                          ))}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {error && (
          <div className="mx-auto w-full max-w-3xl px-6 mb-2">
            <div className="p-3 rounded-xl bg-[#FDF2F0] border border-[#EAC5BE] text-[#9E3A2F] text-sm flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="px-6 pb-6 pt-2">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-2 bg-white border border-[#DFD4C4] rounded-2xl p-2 shadow-xs focus-within:border-[#B45A3C] transition-colors">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu mensaje..."
                disabled={loading}
                className="flex-1 px-3 py-2 bg-transparent text-sm text-[#2C2520] placeholder-[#9B8B7A] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Enviar mensaje"
                className="p-2.5 bg-[#B45A3C] hover:bg-[#9D4C31] disabled:opacity-45 text-[#FAF7F2] rounded-xl transition-colors cursor-pointer"
              >
                <ArrowUp size={18} />
              </button>
            </div>
            {validationError && (
              <p className="text-[#9E3A2F] text-xs mt-2 px-2">
                {validationError}
              </p>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
