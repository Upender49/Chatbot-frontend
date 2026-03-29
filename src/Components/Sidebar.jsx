import React, { useState, useRef } from "react";
import "./App.css";

export function Sidebar({ sessions, activeSessionId, onNewChat, onSelectSession, onRenameSession, onDeleteSession }) {
    const [sidebarState, setSidebarState] = useState({
        searchQuery: "",
        renamingId: null,
        renameVal: ""
    });
    
    const { searchQuery, renamingId, renameVal } = sidebarState;
    const renameRef = useRef(null);

    const filtered = sessions.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    function startRename(e, session) {
        e.stopPropagation();
        setSidebarState(prev => ({
            ...prev,
            renamingId: session.id,
            renameVal: session.title
        }));
        setTimeout(() => renameRef.current?.focus(), 0);
    }

    function commitRename(id) {
        if (renameVal.trim()) onRenameSession(id, renameVal.trim());
        setSidebarState(prev => ({ ...prev, renamingId: null }));
    }

    function handleDelete(e, id) {
        e.stopPropagation();
        onDeleteSession(id);
    }

    return (
        <div className="sidebar">
            <div className="sidebar-top">
                <div className="sidebar-brand">
                    <span className="brand-icon">🎓</span>
                    <span className="brand-name">CVR ERP AI</span>
                </div>
                <button className="new-chat-btn" onClick={onNewChat} title="New Chat">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    New Chat
                </button>
            </div>

            <div className="sidebar-search">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                    type="text"
                    placeholder="Search chats..."
                    value={searchQuery}
                    onChange={e => setSidebarState(prev => ({ ...prev, searchQuery: e.target.value }))}
                    className="search-input"
                />
            </div>

            <div className="sidebar-history">
                {filtered.length === 0 ? (
                    <p className="history-empty">No chats yet</p>
                ) : (
                    <>
                        <p className="history-label">Recent</p>
                        {filtered.map(session => (
                            <div
                                key={session.id}
                                className={`history-item ${session.id === activeSessionId ? "active" : ""}`}
                                onClick={() => onSelectSession(session.id)}
                            >
                                {renamingId === session.id ? (
                                    <input
                                        ref={renameRef}
                                        className="rename-input"
                                        value={renameVal}
                                        onChange={e => setSidebarState(prev => ({ ...prev, renameVal: e.target.value }))}
                                        onBlur={() => commitRename(session.id)}
                                        onKeyDown={e => {
                                            if (e.key === "Enter") commitRename(session.id);
                                            if (e.key === "Escape") setSidebarState(prev => ({ ...prev, renamingId: null }));
                                        }}
                                        onClick={e => e.stopPropagation()}
                                    />
                                ) : (
                                    <>
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="history-icon">
                                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                        </svg>
                                        <span className="history-title">{session.title}</span>
                                        <div className="history-actions">
                                            <button className="action-icon-btn" title="Rename" onClick={e => startRename(e, session)}>
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                                </svg>
                                            </button>
                                            <button className="action-icon-btn delete" title="Delete" onClick={e => handleDelete(e, session.id)}>
                                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                                                    <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                                                </svg>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </>
                )}
            </div>

            <div className="sidebar-footer">
                <div className="user-badge">
                    <div className="user-avatar">
                        {(localStorage.getItem("username") || "U").charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{localStorage.getItem("username") || "Student"}</span>
                        <span className="user-role">{localStorage.getItem("role") || "student"}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}