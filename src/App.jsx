import React, { useState, useEffect, useRef, useCallback } from "react";
import { Sidebar } from "./Components/Sidebar";
import { ChatMessages } from "./Components/ChatMessages";
import { ChatInput } from "./Components/ChatInput";
import "./Components/App.css";

const SUGGESTION_CHIPS = [
  "What is my attendance?",
  "Give my marks",
  "Who teaches Thermodynamics?",
  "What events are upcoming?",
  "What are my subjects?",
  "Tell me about our college",
];

const SIDEBAR_MIN = 180;
const SIDEBAR_MAX = 420;
const SIDEBAR_DEFAULT = 256;

function App() {
  const [appState, setAppState] = useState(() => ({
    sessions: [],
    activeSessionId: null,
    pendingQuery: "",
    sidebarWidth: SIDEBAR_DEFAULT,
    theme: localStorage.getItem("theme") || "dark",
  }));

  const { sessions, activeSessionId, pendingQuery, sidebarWidth, theme } =
    appState;

  const activeSessionIdRef = useRef(null);
  const isResizing = useRef(false);

  const setActiveSessionId = useCallback((id) => {
    activeSessionIdRef.current = id;
    setAppState((prev) => ({ ...prev, activeSessionId: id }));
  }, []);

  useEffect(() => {
    if (theme === "light") document.documentElement.classList.add("light");
    else document.documentElement.classList.remove("light");
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setAppState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }

  const startResize = useCallback((e) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    function onMouseMove(e) {
      if (!isResizing.current) return;
      const newWidth = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, e.clientX));
      setAppState((prev) => ({ ...prev, sidebarWidth: newWidth }));
    }

    function onMouseUp() {
      isResizing.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const chatMessages = activeSession ? activeSession.messages : [];

  function setChatMessages(updater) {
    if (!activeSessionIdRef.current) {
      const id = crypto.randomUUID();
      setActiveSessionId(id);
      setAppState((prev) => {
        const newMessages =
          typeof updater === "function" ? updater([]) : updater;
        const firstUser = newMessages.find((m) => m.sender === "user");
        const title = firstUser
          ? firstUser.message.slice(0, 42) +
            (firstUser.message.length > 42 ? "…" : "")
          : "New Chat";
        return {
          ...prev,
          sessions: [{ id, title, messages: newMessages }, ...prev.sessions],
        };
      });
      return;
    }

    setAppState((prev) => {
      const updatedSessions = prev.sessions.map((s) => {
        if (s.id !== activeSessionIdRef.current) return s;
        const newMessages =
          typeof updater === "function" ? updater(s.messages) : updater;
        const firstUser = newMessages.find((m) => m.sender === "user");
        const title = firstUser
          ? firstUser.message.slice(0, 42) +
            (firstUser.message.length > 42 ? "…" : "")
          : s.title;
        return { ...s, messages: newMessages, title };
      });
      return { ...prev, sessions: updatedSessions };
    });
  }

  function handleNewChat() {
    const id = crypto.randomUUID();
    activeSessionIdRef.current = id; // Sync the ref immediately
    setAppState((prev) => ({
      ...prev,
      sessions: [{ id, title: "New Chat", messages: [] }, ...prev.sessions],
      activeSessionId: id,
      pendingQuery: "",
    }));
  }

  function handleRenameSession(id, newTitle) {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === id ? { ...s, title: newTitle } : s,
      ),
    }));
  }

  function handleDeleteSession(id) {
    setAppState((prev) => {
      const nextSessions = prev.sessions.filter((s) => s.id !== id);
      let nextActiveId = prev.activeSessionId;

      if (activeSessionIdRef.current === id) {
        nextActiveId = nextSessions.length > 0 ? nextSessions[0].id : null;
        activeSessionIdRef.current = nextActiveId; // Sync the ref immediately
      }

      return { ...prev, sessions: nextSessions, activeSessionId: nextActiveId };
    });
  }

  function handleChipClick(query) {
    if (!activeSessionIdRef.current) {
      const id = crypto.randomUUID();
      activeSessionIdRef.current = id;
      setAppState((prev) => ({
        ...prev,
        sessions: [{ id, title: "New Chat", messages: [] }, ...prev.sessions],
        activeSessionId: id,
        pendingQuery: query,
      }));
    } else {
      setAppState((prev) => ({ ...prev, pendingQuery: query }));
    }
  }

  function handleEditMessage(text) {
    setAppState((prev) => ({ ...prev, pendingQuery: text }));
  }

  return (
    <div className="app-shell">
      <div
        className="sidebar-wrapper"
        style={{ width: sidebarWidth, minWidth: sidebarWidth }}
      >
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onNewChat={handleNewChat}
          onSelectSession={setActiveSessionId}
          onRenameSession={handleRenameSession}
          onDeleteSession={handleDeleteSession}
        />
        <div
          className="sidebar-resize-handle"
          onMouseDown={startResize}
          title="Drag to resize"
        />
      </div>

      <div className="main-area">
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title="Toggle theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
          <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>

        {chatMessages.length === 0 && (
          <div className="welcome-screen">
            <div className="welcome-logo">🎓</div>
            <h1 className="welcome-title">CVR ERP AI Assistant</h1>
            <p className="welcome-sub">
              Ask about attendance, marks, subjects, faculty, events and more.
            </p>
            <div className="welcome-chips">
              {SUGGESTION_CHIPS.map((q) => (
                <button
                  key={q}
                  className="chip-btn"
                  onClick={() => handleChipClick(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <ChatMessages
          chatMessages={chatMessages}
          onEditMessage={handleEditMessage}
        />
        <ChatInput
          chatMessages={chatMessages}
          setChatMessages={setChatMessages}
          pendingQuery={pendingQuery}
          clearPendingQuery={() =>
            setAppState((prev) => ({ ...prev, pendingQuery: "" }))
          }
        />
      </div>
    </div>
  );
}

export default App;
