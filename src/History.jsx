import { useEffect } from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import { useGlobal } from './context/global-context.jsx';

export default function History({ onNewChat }) {
  const { state, dispatch } = useGlobal();

  useEffect(() => {
    dispatch({ type: '@load_messages' });
  }, [dispatch]);

  const handleNewChat = () => {
    dispatch({ type: '@save_history' });
    onNewChat?.();
  };

  const handleSelectChat = (id) => {
    dispatch({ type: '@select_chat', payload: id });
    onNewChat?.();
  };

  const handleDeleteChat = (e, id) => {
    e.stopPropagation();
    dispatch({ type: '@delete_chat', payload: id });
  };

  return (
    <aside className="flex flex-col h-screen w-72 shrink-0 bg-[#F2ECE1] text-[#2C2520] p-5 border-r border-[#E4DACB]">
      <div className="flex flex-col gap-4">
        <div className="px-1">
          <span className="text-xl font-semibold tracking-tight text-[#2C2520]">
            DevfSeek
          </span>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B45A3C] text-[#FAF7F2] rounded-xl w-full hover:bg-[#9D4C31] transition-colors cursor-pointer text-sm font-medium shadow-xs"
        >
          <Plus size={17} />
          Nueva consulta
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-6">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[#8C7E70] px-2 mb-2.5">
          Historial ({state.history.length})
        </p>

        {state.history.length === 0 ? (
          <p className="text-xs text-[#8C7E70] px-2 leading-relaxed">
            Tus conversaciones guardadas aparecerán aquí.
          </p>
        ) : (
          <ul className="space-y-1 text-sm">
            {state.history.map((chat) => {
              const isActive = state.activeChatId === chat.id;
              return (
                <li key={chat.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectChat(chat.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleSelectChat(chat.id);
                      }
                    }}
                    className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#E6DDD0] text-[#2C2520] font-medium'
                        : 'text-[#5C5046] hover:bg-[#EAE2D6]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MessageSquare
                        size={14}
                        className="shrink-0 text-[#9B8B7A]"
                      />
                      <span className="truncate">{chat.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteChat(e, chat.id)}
                      aria-label="Eliminar conversación"
                      className="opacity-0 group-hover:opacity-100 text-[#8C7E70] hover:text-[#B43C3C] transition-opacity cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
