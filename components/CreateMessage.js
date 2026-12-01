"use client";

import { useState } from "react";
import styles from "./CreateMessage.module.css";

const API = "https://workbook2-module2-3.onrender.com";

export default function CreateMessage({ roomId, token, onMessageCreated }) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async () => {
    if (!content.trim() || sending) return;

    try {
      setSending(true);
      setError(null);

      const res = await fetch(`${API}/rooms/${roomId}/messages/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.details || data.detail || "Could not send message");
      }

      setContent("");
      onMessageCreated?.(data.message); 
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  // Enter sends, Shift+Enter makes a new line
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.row}>
        <textarea
          className={styles.textarea}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          rows={2}
        />
        <button
          type="submit"
          className={styles.button}
          disabled={sending || !token || !content.trim()}
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
    </form>
  );
}
