import React from "react";
import { sendChatStream } from "./../services/ai_chat.services" // Make sure the path matches your folder structure
import './App.css';

export function ChatInput({ chatMessages, setChatMessages, pendingQuery, clearPendingQuery }) {
    const [inputState, setInputState] = React.useState({
        saveinput: "",
        isTyping: false
    });
    
    const { saveinput, isTyping } = inputState;
    const textareaRef = React.useRef(null);

    React.useEffect(() => {
        if (pendingQuery && !isTyping) {
            setInputState(prev => ({ ...prev, saveinput: pendingQuery }));
            clearPendingQuery();
            setTimeout(() => {
                textareaRef.current?.focus();
                adjustHeight();
            }, 50);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingQuery]);

    function adjustHeight() {
        const el = textareaRef.current;
        if (el) {
            el.style.height = "auto";
            el.style.height = Math.min(el.scrollHeight, 160) + "px";
        }
    }

    function handleChange(event) {
        setInputState(prev => ({ ...prev, saveinput: event.target.value }));
        adjustHeight();
    }

    async function sendMessage(textOverride) {
        const userText = (textOverride || saveinput).trim();
        if (!userText || isTyping) return;

        setInputState({ saveinput: "", isTyping: true });
        if (textareaRef.current) textareaRef.current.style.height = "auto";

        const newUserMsg = { message: userText, sender: "user", id: crypto.randomUUID() };
        const robotMessageId = crypto.randomUUID();

        setChatMessages(prev => [
            ...prev,
            newUserMsg,
            { message: "Thinking...", sender: "robot", id: robotMessageId }
        ]);

        // 1. Prepare the Payload
        const history = chatMessages.reduce((acc, msg, i) => {
            if (msg.sender === "user") {
                const aiReply = (i + 1 < chatMessages.length && chatMessages[i + 1].sender === "robot") 
                    ? chatMessages[i + 1].message 
                    : "";
                acc.push({ user: msg.message, ai: aiReply });
            }
            return acc;
        }, []);

        const currentUser = {
            username: localStorage.getItem("username") || "ME2022015",
            role: localStorage.getItem("role") || "student"
        };

        const payload = {
            message: userText,
            history,
            user: currentUser
        };

        // Variables to keep track of the growing text during the stream
        let currentText = "";
        let isFirstChunk = true;

        // 2. Call the new Axios Service
        await sendChatStream(payload, {
            onData: (data) => {
                if (data.type === 'metadata' && data.database_results) {
                    setChatMessages(prev => prev.map(msg => 
                        msg.id === robotMessageId ? { ...msg, table_data: data.database_results } : msg
                    ));
                } 
                else if (data.type === 'chunk') {
                    if (isFirstChunk) {
                        currentText = data.text;
                        isFirstChunk = false;
                    } else {
                        currentText += data.text;
                    }
                    setChatMessages(prev => prev.map(msg => 
                        msg.id === robotMessageId ? { ...msg, message: currentText } : msg
                    ));
                }
            },
            onError: (error) => {
                setChatMessages(prev => prev.map(msg => 
                    msg.id === robotMessageId 
                        ? { ...msg, message: "⚠️ Could not connect to the live server. Please make sure the Render backend is up.", table_data: undefined } 
                        : msg
                ));
            },
            onComplete: () => {
                setInputState(prev => ({ ...prev, isTyping: false }));
            }
        });
    }

    function keypressed(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
        if (event.key === "Escape") setInputState(prev => ({ ...prev, saveinput: "" }));
    }

    const hasText = saveinput.trim().length > 0;

    return (
        <div className="input-area">
            <div className="input-box-wrapper">
                <textarea
                    ref={textareaRef}
                    rows={1}
                    placeholder={isTyping ? "Waiting for response..." : "Message CVR ERP AI..."}
                    onChange={handleChange}
                    value={saveinput}
                    onKeyDown={keypressed}
                    className="input-textarea"
                    disabled={isTyping}
                />
                <button
                    onClick={() => sendMessage()}
                    className={`send-btn ${hasText && !isTyping ? "active" : ""}`}
                    disabled={isTyping || !hasText}
                    title="Send (Enter)"
                >
                    {isTyping ? (
                        <span className="send-spinner"></span>
                    ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                    )}
                </button>
            </div>
            <p className="input-disclaimer">CVR ERP AI may produce inaccurate information. Verify important details independently.</p>
        </div>
    );
}