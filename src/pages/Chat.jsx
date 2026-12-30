import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api";
import "./Chat.css";
const WS_URL = "ws://127.0.0.1:8000/ws/chat";

function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [me, setMe] = useState(null);
  const [matches, setMatches] = useState([]);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  // LOAD ME AND MY ACCEPTED MATCHES
  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await apiFetch("/auth/me/");
        if (meRes.ok) setMe(await meRes.json());

        const res = await apiFetch("/matches/matches/");
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.results || [];
        setMatches(list.filter((m) => m.status === "accepted"));
      } catch (err) {
        console.warn("Could not load chats:", err);
      }
    };
    load();
  }, []);

  // LOAD HISTORY AND OPEN THE WEBSOCKET FOR THE SELECTED MATCH
  useEffect(() => {
    if (!id || !me) return;

    let closedByUs = false;
    setMessages([]);
    setStatus("Connecting...");

    const start = async () => {
      const histRes = await apiFetch(`/chat/${id}/messages/`);
      if (histRes.status === 403) {
        setStatus("You can only chat with accepted matches.");
        return;
      }
      if (histRes.ok) setMessages(await histRes.json());

      const token = localStorage.getItem("access");
      const socket = new WebSocket(`${WS_URL}/${id}/?token=${token}`);
      socketRef.current = socket;

      socket.onopen = () => setStatus("Connected");

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setMessages((previous) => [...previous, data]);
      };

      socket.onclose = (event) => {
        if (closedByUs) return;
        setStatus(
          event.code === 4403
            ? "You are not allowed in this chat."
            : "Disconnected. Refresh the page to reconnect."
        );
      };
    };

    start();

    return () => {
      closedByUs = true;
      if (socketRef.current) socketRef.current.close();
    };
  }, [id, me]);

  // SCROLL TO THE LATEST MESSAGE
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const partnerName = (m) =>
    me && m.user1 === me.id ? m.user2_username : m.user1_username;

  const currentMatch = matches.find((m) => String(m.id) === String(id));

  const sendMessage = (e) => {
    e.preventDefault();

    const text = message.trim();
    const socket = socketRef.current;

    if (!text || !socket || socket.readyState !== WebSocket.OPEN) return;

    socket.send(JSON.stringify({ text }));
    setMessage("");
  };

  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  // NO CHAT SELECTED: SHOW THE LIST OF ACCEPTED MATCHES
  if (!id) {
    return (
      <div className="trueque-chat-page">
        <section className="chat-hero">
          <p className="section-label">TRUEQUE COMMUNITY</p>
          <h1>Chat & Connect.</h1>
          <p>Pick a skill partner to start talking.</p>
        </section>

        <section className="chat-container">
          {matches.length === 0 ? (
            <div className="chat-empty">
              <h3>No chats yet</h3>
              <p>Chats open once a match request is accepted.</p>
            </div>
          ) : (
            matches.map((m) => (
              <div className="my-skill-item" key={m.id}>
                <span>{partnerName(m)}</span>
                <button onClick={() => navigate(`/chat/${m.id}`)}>
                  Open Chat →
                </button>
              </div>
            ))
          )}
        </section>

        <div className="chat-back-link">
          <Link to="/matching">← Back to Matching</Link>
        </div>
      </div>
    );
  }

  const partner = currentMatch ? partnerName(currentMatch) : "Skill Partner";

  return (
    <div className="trueque-chat-page">

      <section className="chat-hero">
        <p className="section-label">TRUEQUE COMMUNITY</p>
        <h1>Chat & Connect.</h1>
        <p>Share ideas, communicate and learn together.</p>
      </section>

      <section className="chat-container">

        <div className="chat-header">
          <div className="chat-avatar">
            {(partner || "?").charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{partner}</h2>
            <p>{status || "Skill Exchange Partner"}</p>
          </div>
        </div>

        <div className="chat-messages">

          {messages.length > 0 ? (
            messages.map((item, index) => (
              <div
                key={`${item.timestamp}-${index}`}
                className={`chat-message ${
                  me && item.sender_id === me.id
                    ? "my-message"
                    : "partner-message"
                }`}
              >
                <p>{item.text}</p>
                <span>{formatTime(item.timestamp)}</span>
              </div>
            ))
          ) : (
            <div className="chat-empty">
              <h3>Start a Conversation!</h3>
              <p>Send your first message to your skill partner.</p>
            </div>
          )}

          <div ref={bottomRef} />

        </div>

        <form className="chat-input-area" onSubmit={sendMessage}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
          />

          <button type="submit">
            Send →
          </button>
        </form>

      </section>

      <div className="chat-back-link">
        <Link to="/chat">← All Chats</Link>
        {" · "}
        <Link to="/matching">Back to Matching</Link>
      </div>

    </div>
  );
}

export default Chat;