'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Create the context
const ChatContext = createContext(null);

// Generate unique ID for chats
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// localStorage keys
const STORAGE_KEY = 'advoai-chats';
const CURRENT_CHAT_KEY = 'advoai-current-chat';

export function ChatProvider({ children }) {
    const [chats, setChats] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [mode, setMode] = useState('legal');
    const [isLoaded, setIsLoaded] = useState(false);

    // Load chats from localStorage on mount
    useEffect(() => {
        try {
            const storedChats = localStorage.getItem(STORAGE_KEY);
            const storedCurrentId = localStorage.getItem(CURRENT_CHAT_KEY);

            if (storedChats) {
                const parsed = JSON.parse(storedChats);
                // Sort by most recent first
                const sorted = parsed.sort((a, b) =>
                    new Date(b.updatedAt) - new Date(a.updatedAt)
                );
                setChats(sorted);

                // Load current chat if exists
                if (storedCurrentId) {
                    const currentChat = sorted.find(c => c.id === storedCurrentId);
                    if (currentChat) {
                        setCurrentChatId(currentChat.id);
                        setMessages(currentChat.messages || []);
                        setMode(currentChat.mode || 'legal');
                    }
                }
            }
        } catch (error) {
            console.error('Error loading chats from localStorage:', error);
        }
        setIsLoaded(true);
    }, []);

    // Save chats to localStorage whenever they change
    useEffect(() => {
        if (isLoaded && chats.length > 0) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
            } catch (error) {
                console.error('Error saving chats to localStorage:', error);
            }
        }
    }, [chats, isLoaded]);

    // Save current chat ID
    useEffect(() => {
        if (isLoaded && currentChatId) {
            localStorage.setItem(CURRENT_CHAT_KEY, currentChatId);
        }
    }, [currentChatId, isLoaded]);

    // Create a new chat
    const newChat = useCallback(() => {
        const id = generateId();
        const newChatObj = {
            id,
            title: '',
            messages: [],
            mode: 'legal',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        setChats(prev => [newChatObj, ...prev]);
        setCurrentChatId(id);
        setMessages([]);
        setMode('legal');

        return id;
    }, []);

    // Load an existing chat
    const loadChat = useCallback((chatId) => {
        const chat = chats.find(c => c.id === chatId);
        if (chat) {
            setCurrentChatId(chat.id);
            setMessages(chat.messages || []);
            setMode(chat.mode || 'legal');
        }
    }, [chats]);

    // Save current chat
    const saveCurrentChat = useCallback((newMessages, newMode) => {
        if (!currentChatId) return;

        const messagesToSave = newMessages || messages;
        const modeToSave = newMode || mode;

        // Generate title from first user message
        const firstUserMsg = messagesToSave.find(m => m.role === 'user');
        const title = firstUserMsg
            ? firstUserMsg.content.substring(0, 50) + (firstUserMsg.content.length > 50 ? '...' : '')
            : 'Yangi suhbat';

        setChats(prev => {
            const updated = prev.map(chat =>
                chat.id === currentChatId
                    ? {
                        ...chat,
                        title,
                        messages: messagesToSave,
                        mode: modeToSave,
                        updatedAt: new Date().toISOString(),
                    }
                    : chat
            );
            return updated;
        });
    }, [currentChatId, messages, mode]);

    // Add a message and save
    const addMessage = useCallback((message) => {
        setMessages(prev => {
            const updated = [...prev, message];
            // Auto-save after adding
            setTimeout(() => saveCurrentChat(updated), 100);
            return updated;
        });
    }, [saveCurrentChat]);

    // Update the last message (for streaming)
    const updateLastMessage = useCallback((content) => {
        setMessages(prev => {
            const updated = [...prev];
            if (updated.length > 0) {
                updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    content
                };
            }
            return updated;
        });
    }, []);

    // Delete a chat
    const deleteChat = useCallback((chatId) => {
        setChats(prev => prev.filter(c => c.id !== chatId));

        if (currentChatId === chatId) {
            setCurrentChatId(null);
            setMessages([]);
        }
    }, [currentChatId]);

    // Clear all chats
    const clearAllChats = useCallback(() => {
        setChats([]);
        setCurrentChatId(null);
        setMessages([]);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(CURRENT_CHAT_KEY);
    }, []);

    // Update mode
    const updateMode = useCallback((newMode) => {
        setMode(newMode);
        if (currentChatId) {
            saveCurrentChat(messages, newMode);
        }
    }, [currentChatId, messages, saveCurrentChat]);

    const value = {
        // State
        chats,
        currentChatId,
        messages,
        mode,
        isLoaded,

        // Actions
        newChat,
        loadChat,
        saveCurrentChat,
        addMessage,
        updateLastMessage,
        deleteChat,
        clearAllChats,
        updateMode,

        // Direct setters (for compatibility with existing code)
        setMessages,
        setMode,
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
}

// Hook to use the chat context
export function useChat() {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
}

export default ChatContext;
