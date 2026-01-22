'use client';

import { useState } from 'react';
import { useChat } from '@/context/ChatContext';

const translations = {
    uz: {
        newChat: "Yangi suhbat",
        history: "Suhbat tarixi",
        today: "Bugun",
        yesterday: "Kecha",
        thisWeek: "Bu hafta",
        older: "Oldingi",
        noHistory: "Hali suhbat yo'q",
        deleteChat: "O'chirish",
        clearAll: "Hammasini tozalash",
        modes: {
            legal: "⚖️ Umumiy maslahat",
            imtiyoz: "💰 Imtiyozlar",
            contract: "📝 Shartnoma",
            tos: "🔍 Shartlar tekshiruvi"
        }
    },
    ru: {
        newChat: "Новый чат",
        history: "История чатов",
        today: "Сегодня",
        yesterday: "Вчера",
        thisWeek: "На этой неделе",
        older: "Ранее",
        noHistory: "Пока нет чатов",
        deleteChat: "Удалить",
        clearAll: "Очистить всё",
        modes: {
            legal: "⚖️ Общая консультация",
            imtiyoz: "💰 Льготы",
            contract: "📝 Договор",
            tos: "🔍 Проверка условий"
        }
    }
};

// Group chats by date
function groupChatsByDate(chats, lang) {
    const t = translations[lang];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const groups = {
        today: [],
        yesterday: [],
        thisWeek: [],
        older: []
    };

    chats.forEach(chat => {
        const chatDate = new Date(chat.updatedAt);
        if (chatDate >= today) {
            groups.today.push(chat);
        } else if (chatDate >= yesterday) {
            groups.yesterday.push(chat);
        } else if (chatDate >= weekAgo) {
            groups.thisWeek.push(chat);
        } else {
            groups.older.push(chat);
        }
    });

    return [
        { key: 'today', label: t.today, chats: groups.today },
        { key: 'yesterday', label: t.yesterday, chats: groups.yesterday },
        { key: 'thisWeek', label: t.thisWeek, chats: groups.thisWeek },
        { key: 'older', label: t.older, chats: groups.older }
    ].filter(g => g.chats.length > 0);
}

// Get mode icon
function getModeIcon(mode) {
    const icons = {
        legal: '⚖️',
        imtiyoz: '💰',
        contract: '📝',
        tos: '🔍'
    };
    return icons[mode] || '💬';
}

export default function Sidebar({ lang = 'uz', isOpen = true, onClose }) {
    const { chats, currentChatId, newChat, loadChat, deleteChat, mode, updateMode } = useChat();
    const [showModes, setShowModes] = useState(false);
    const t = translations[lang];

    const groupedChats = groupChatsByDate(chats, lang);

    const handleNewChat = () => {
        newChat();
        if (onClose) onClose();
    };

    const handleLoadChat = (chatId) => {
        loadChat(chatId);
        if (onClose) onClose();
    };

    const handleDeleteChat = (e, chatId) => {
        e.stopPropagation();
        deleteChat(chatId);
    };

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && onClose && (
                <div className="sidebar-overlay" onClick={onClose} />
            )}

            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                {/* Header with New Chat button */}
                <div className="sidebar-header">
                    <button className="new-chat-btn" onClick={handleNewChat}>
                        <span className="plus-icon">+</span>
                        <span>{t.newChat}</span>
                    </button>
                </div>

                {/* Mode Selector */}
                <div className="mode-section">
                    <button
                        className="mode-selector-btn"
                        onClick={() => setShowModes(!showModes)}
                    >
                        <span>{getModeIcon(mode)} {t.modes[mode]}</span>
                        <span className="chevron">{showModes ? '▲' : '▼'}</span>
                    </button>

                    {showModes && (
                        <div className="mode-dropdown">
                            {Object.entries(t.modes).map(([key, label]) => (
                                <button
                                    key={key}
                                    className={`mode-option ${mode === key ? 'active' : ''}`}
                                    onClick={() => {
                                        updateMode(key);
                                        setShowModes(false);
                                    }}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Chat History */}
                <div className="sidebar-content">
                    <div className="history-header">
                        <span>{t.history}</span>
                    </div>

                    {groupedChats.length === 0 ? (
                        <div className="no-history">
                            <span className="no-history-icon">💬</span>
                            <p>{t.noHistory}</p>
                        </div>
                    ) : (
                        <div className="history-groups">
                            {groupedChats.map(group => (
                                <div key={group.key} className="history-group">
                                    <div className="group-label">{group.label}</div>
                                    <div className="group-chats">
                                        {group.chats.map(chat => (
                                            <div
                                                key={chat.id}
                                                className={`history-item ${currentChatId === chat.id ? 'active' : ''}`}
                                                onClick={() => handleLoadChat(chat.id)}
                                            >
                                                <span className="history-icon">
                                                    {getModeIcon(chat.mode)}
                                                </span>
                                                <span className="history-title">
                                                    {chat.title || t.newChat}
                                                </span>
                                                <button
                                                    className="delete-btn"
                                                    onClick={(e) => handleDeleteChat(e, chat.id)}
                                                    title={t.deleteChat}
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="sidebar-footer">
                    <div className="powered-by">
                        Gemini 1.5 Flash ⚡
                    </div>
                </div>

                <style jsx>{`
                    .sidebar-overlay {
                        position: fixed;
                        inset: 0;
                        background: rgba(0, 0, 0, 0.5);
                        backdrop-filter: blur(4px);
                        z-index: 40;
                    }

                    .sidebar {
                        position: fixed;
                        top: 0;
                        left: 0;
                        bottom: 0;
                        width: 280px;
                        background: var(--bg-secondary);
                        border-right: 1px solid var(--border-color);
                        display: flex;
                        flex-direction: column;
                        z-index: 50;
                        transform: translateX(-100%);
                        transition: transform 0.3s ease;
                    }

                    .sidebar.open {
                        transform: translateX(0);
                    }

                    .sidebar-header {
                        padding: 1rem;
                        border-bottom: 1px solid var(--border-light);
                    }

                    .new-chat-btn {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 0.5rem;
                        padding: 0.875rem 1rem;
                        background: var(--accent-gradient);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-size: 0.9375rem;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.2s;
                        box-shadow: var(--accent-glow);
                    }

                    .new-chat-btn:hover {
                        transform: translateY(-2px);
                        box-shadow: var(--accent-glow-strong);
                    }

                    .plus-icon {
                        font-size: 1.25rem;
                        font-weight: 400;
                    }

                    .mode-section {
                        padding: 0.75rem 1rem;
                        border-bottom: 1px solid var(--border-light);
                    }

                    .mode-selector-btn {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 0.75rem 1rem;
                        background: var(--bg-tertiary);
                        border: 1px solid var(--border-color);
                        border-radius: 10px;
                        font-size: 0.875rem;
                        color: var(--text-primary);
                        cursor: pointer;
                        transition: all 0.2s;
                    }

                    .mode-selector-btn:hover {
                        border-color: var(--accent-primary);
                    }

                    .chevron {
                        font-size: 0.625rem;
                        opacity: 0.6;
                    }

                    .mode-dropdown {
                        margin-top: 0.5rem;
                        background: var(--bg-secondary);
                        border: 1px solid var(--border-color);
                        border-radius: 10px;
                        overflow: hidden;
                        box-shadow: var(--shadow-lg);
                    }

                    .mode-option {
                        width: 100%;
                        padding: 0.75rem 1rem;
                        background: transparent;
                        border: none;
                        text-align: left;
                        font-size: 0.875rem;
                        color: var(--text-secondary);
                        cursor: pointer;
                        transition: all 0.15s;
                    }

                    .mode-option:hover {
                        background: var(--bg-hover);
                        color: var(--text-primary);
                    }

                    .mode-option.active {
                        background: var(--accent-gradient-soft);
                        color: var(--accent-primary);
                        font-weight: 500;
                    }

                    .sidebar-content {
                        flex: 1;
                        overflow-y: auto;
                        padding: 0.75rem;
                    }

                    .history-header {
                        padding: 0.5rem 0.75rem;
                        font-size: 0.75rem;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                        color: var(--text-muted);
                    }

                    .no-history {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        padding: 2rem 1rem;
                        text-align: center;
                    }

                    .no-history-icon {
                        font-size: 2rem;
                        margin-bottom: 0.5rem;
                        opacity: 0.5;
                    }

                    .no-history p {
                        font-size: 0.875rem;
                        color: var(--text-muted);
                    }

                    .history-groups {
                        display: flex;
                        flex-direction: column;
                        gap: 1rem;
                    }

                    .group-label {
                        padding: 0.25rem 0.75rem;
                        font-size: 0.6875rem;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                        color: var(--text-muted);
                    }

                    .group-chats {
                        display: flex;
                        flex-direction: column;
                        gap: 0.25rem;
                    }

                    .history-item {
                        display: flex;
                        align-items: center;
                        gap: 0.75rem;
                        padding: 0.625rem 0.75rem;
                        border-radius: 8px;
                        cursor: pointer;
                        transition: all 0.15s;
                        position: relative;
                    }

                    .history-item:hover {
                        background: var(--bg-hover);
                    }

                    .history-item.active {
                        background: var(--accent-gradient-soft);
                    }

                    .history-icon {
                        font-size: 1rem;
                        flex-shrink: 0;
                    }

                    .history-title {
                        flex: 1;
                        font-size: 0.8125rem;
                        color: var(--text-primary);
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }

                    .history-item.active .history-title {
                        color: var(--accent-primary);
                        font-weight: 500;
                    }

                    .delete-btn {
                        opacity: 0;
                        width: 24px;
                        height: 24px;
                        background: transparent;
                        border: none;
                        border-radius: 6px;
                        font-size: 1rem;
                        color: var(--text-muted);
                        cursor: pointer;
                        transition: all 0.15s;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .history-item:hover .delete-btn {
                        opacity: 1;
                    }

                    .delete-btn:hover {
                        background: var(--danger-bg);
                        color: var(--danger);
                    }

                    .sidebar-footer {
                        padding: 1rem;
                        border-top: 1px solid var(--border-light);
                    }

                    .powered-by {
                        text-align: center;
                        font-size: 0.75rem;
                        color: var(--text-muted);
                    }

                    @media (min-width: 768px) {
                        .sidebar {
                            transform: translateX(0);
                        }

                        .sidebar-overlay {
                            display: none;
                        }
                    }

                    @media (max-width: 767px) {
                        .sidebar {
                            width: 100%;
                            max-width: 320px;
                        }
                    }
                `}</style>
            </aside>
        </>
    );
}
