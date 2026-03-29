import "./App.css";
import { useState } from "react";

function RecordAccordion({ record }) {
  const [isOpen, setIsOpen] = useState(false);
  const title = (record.first_name
    ? `${record.first_name} ${record.last_name || ""}`.trim()
    : record.subject_name || record.roll_no || record.name || "View Details");
  const displayKeys = Object.keys(record).filter(
    (key) => !["_id", "password", "_source_collection", "_identified_role"].includes(key)
  );

  return (
    <div className="accordion-item">
      <div className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="accordion-header-left">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span className="accordion-title">{title}</span>
        </div>
        <svg className={`accordion-chevron ${isOpen ? "open" : ""}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
      {isOpen && (
        <div className="accordion-body">
          {displayKeys.map((key) => (
            <div key={key} className="accordion-row">
              <span className="accordion-label">{key.replace(/_/g, " ").toUpperCase()}</span>
              <span className="accordion-value">
                {typeof record[key] === "object" ? JSON.stringify(record[key]) : String(record[key] ?? "-")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CopyButton({ text, alignSelf = "flex-start" }) {
  const [copied, setCopied] = useState(false);
  
  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <button className="msg-action-btn" style={{ alignSelf }} onClick={handleCopy} title={copied ? "Copied!" : "Copy"}>
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      )}
    </button>
  );
}

function EditButton({ text, onEdit }) {
  return (
    <button className="msg-action-btn" style={{ alignSelf: "flex-end" }} onClick={() => onEdit(text)} title="Edit and resend">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
      </svg>
    </button>
  );
}

export function ChatMessage({ message, sender, table_data, onEditMessage }) {
  const isTyping = message === "Thinking...";

  return (
    <div className={`chat-msg-row ${sender === "user" ? "user-row" : "bot-row"} msg-fade-in`}>

      {sender === "robot" && (
        <div className="bot-avatar" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7H3a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2M7.5 13a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3m9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3M22 19v-2H2v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2z"/>
          </svg>
        </div>
      )}

      {sender === "user" && (
        <div className="user-avatar-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
      )}

      <div className="msg-content-wrapper">
        <div className={`chat-bubble ${sender === "user" ? "user-bubble" : "bot-bubble"}`}>
          {isTyping ? (
            <span className="typing-dots">
              <span></span><span></span><span></span>
            </span>
          ) : message}
        </div>

        {sender === "robot" && !isTyping && table_data && table_data.length > 0 && (
          <div className="accordion-list-container">
            {table_data.map((record, index) => (
              <RecordAccordion key={index} record={record} />
            ))}
          </div>
        )}

        {sender === "robot" && !isTyping && (
          <div className="msg-actions bot-actions">
            <CopyButton text={message} />
          </div>
        )}

        {sender === "user" && !isTyping && (
          <div className="msg-actions user-actions">
            <EditButton text={message} onEdit={onEditMessage} />
            <CopyButton text={message} alignSelf="flex-end" />
          </div>
        )}
      </div>

    </div>
  );
}