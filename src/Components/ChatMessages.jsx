import React from "react";
import './App.css'
import { ChatMessage } from "./ChatMessage";

export function ChatMessages({ chatMessages, onEditMessage }) {
    const chatMsgRef = React.useRef(null);
    React.useEffect(() => {
        const containerElem = chatMsgRef.current;
        if (containerElem) {
            containerElem.scrollTop = containerElem.scrollHeight;
        }
    }, [chatMessages]);

    return (
        <div className="chat-msg-container" ref={chatMsgRef}>
            {chatMessages.map((obj) => (
                <ChatMessage
                    message={obj.message}
                    sender={obj.sender}
                    key={obj.id}
                    table_data={obj.table_data}
                    onEditMessage={onEditMessage}
                />
            ))}
        </div>
    );
}