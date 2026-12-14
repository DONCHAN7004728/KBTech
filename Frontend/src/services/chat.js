const API_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

// Routes the browser through the main API, which forwards requests to RAG.
export async function streamChat(messages, { onToken, signal }) {
  const latest = messages[messages.length - 1];
  const storedUser = JSON.parse(localStorage.getItem("upolobdhi-user") || sessionStorage.getItem("upolobdhi-user") || "null");
  const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
  const response = await fetch(`${API_URL}/api/ai/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({
      message: latest?.content,
      history: messages.slice(0, -1).map(({ role, content }) => ({ role, content })),
      user_id: storedUser?.id,
    }),
    signal,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "The assistant is unavailable right now. Please try again in a moment.");
  }
  const reply = payload.reply || "I couldn't generate an answer just now.";
  onToken(reply, payload.access);
  return reply;
}
