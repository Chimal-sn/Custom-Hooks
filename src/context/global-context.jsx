import * as React from 'react';

const HISTORY_STORAGE_KEY = 'devfseek_history';
const GlobalContext = React.createContext(undefined);

function readHistoryFromStorage() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeHistoryToStorage(history) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (err) {
    console.error('Error guardando historial en localStorage:', err);
  }
}

const initialState = {
  history: [],
  currentChat: [],
  activeChatId: null,
};

function globalReducer(state, action) {
  switch (action.type) {
    case '@load_messages': {
      return {
        ...state,
        history: readHistoryFromStorage(),
      };
    }

    case '@current_chat': {
      return {
        ...state,
        currentChat: action.payload,
      };
    }

    case '@save_history': {
      if (!state.currentChat?.length) {
        return {
          ...state,
          currentChat: [],
          activeChatId: null,
        };
      }

      const firstUserMsg = state.currentChat.find((m) => m.sender === 'user');
      const title =
        firstUserMsg?.text?.slice(0, 50) ||
        state.currentChat[0]?.text?.slice(0, 50) ||
        'Nueva conversación';

      let updatedHistory;
      if (state.activeChatId) {
        updatedHistory = state.history.map((chat) =>
          chat.id === state.activeChatId
            ? {
                ...chat,
                title,
                content: state.currentChat,
                updatedAt: new Date().toISOString(),
              }
            : chat
        );
      } else {
        const newChat = {
          id: crypto.randomUUID(),
          title,
          content: state.currentChat,
          updatedAt: new Date().toISOString(),
        };
        updatedHistory = [newChat, ...state.history];
      }

      writeHistoryToStorage(updatedHistory);

      return {
        ...state,
        history: updatedHistory,
        currentChat: [],
        activeChatId: null,
      };
    }

    case '@select_chat': {
      const selected = state.history.find((chat) => chat.id === action.payload);
      if (!selected) return state;

      return {
        ...state,
        currentChat: selected.content,
        activeChatId: selected.id,
      };
    }

    case '@delete_chat': {
      const updatedHistory = state.history.filter(
        (chat) => chat.id !== action.payload
      );
      writeHistoryToStorage(updatedHistory);

      const isDeletingActive = state.activeChatId === action.payload;
      return {
        ...state,
        history: updatedHistory,
        currentChat: isDeletingActive ? [] : state.currentChat,
        activeChatId: isDeletingActive ? null : state.activeChatId,
      };
    }

    default: {
      throw new Error(`Unhandled action type: ${action.type}`);
    }
  }
}

function GlobalProvider({ children }) {
  const [state, dispatch] = React.useReducer(globalReducer, initialState);
  const value = React.useMemo(() => ({ state, dispatch }), [state]);

  return (
    <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>
  );
}

function useGlobal() {
  const context = React.useContext(GlobalContext);
  if (context === undefined) {
    throw new Error('useGlobal must be used within a GlobalProvider');
  }
  return context;
}

// eslint-disable-next-line react-refresh/only-export-components
export { GlobalProvider, useGlobal };
