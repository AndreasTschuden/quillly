"use client";

import { useState } from "react";

export default function ChatClient() {
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: input })
    });

    const data = await res.json();

    setReply(data.reply);
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask something..."
        style={{ padding: "8px" }}
      />

      <button onClick={sendMessage} disabled={loading}>
        {loading ? "Loading..." : "Send"}
      </button>

      {reply && (
        <div style={{ marginTop: "16px", padding: "8px", border: "1px solid #ccc" }}>
          <strong>Antwort:</strong>
          <p>{reply}</p>
        </div>
      )}
    </div>
  );
}