import { useEffect } from 'react';
import { MessageSquarePlus, MessageSquare, Trash2 } from 'lucide-react';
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
    <aside className="flex flex-col h-screen w-64 shrink-0 bg-gray-950 text-white p-4 border-r border-gray-800">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 px-1">
          <span className="text-lg font-bold tracking-tight text-blue-400">
            DevfSeek
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300">
            R1 1.5B
          </span>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="flex items-center justify-center gap-2 p-2.5 bg-blue-600 rounded-lg w-full hover:bg-blue-700 transition-colors cursor-pointer text-sm font-medium"
        >
          <MessageSquarePlus size={18} />
          Nuevo chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-5">
        <p className="text-xs uppercase tracking-wider text-gray-500 px-1 mb-2">
          Historial ({state.history.length})
        </p>

        {state.history.length === 0 ? (
          <p className="text-xs text-gray-500 px-1">
            No hay conversaciones guardadas aún.
          </p>
        ) : (
          <ul className="space-y-1.5 text-sm">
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
                    className={`group flex items-center justify-between gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-900/60 text-gray-300 hover:bg-gray-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare size={14} className="shrink-0 text-gray-400" />
                      <span className="truncate">{chat.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteChat(e, chat.id)}
                      aria-label="Eliminar conversación"
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-opacity cursor-pointer"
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
