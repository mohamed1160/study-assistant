import { useEffect, useRef, useState } from "react";
import { askLecture } from "../api";

const SUGGESTIONS = [
  "اشرحلي المحاضرة ببساطة",
  "إيه أهم النقاط اللي لازم أحفظها؟",
  "اديني مثال على أهم فكرة",
];

function newSessionId() {
  return globalThis.crypto?.randomUUID?.() ?? `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function Chat({ lectureId }) {
  const sessionId = useRef(newSessionId());
  const endRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  if (!lectureId) {
    return (
      <section className="card">
        <h2>💬 اسأل المحاضرة</h2>
        <p className="error">
          الرد من الـ workflow ما فيهوش lecture_id. اتأكد إن كود نود Merge Review بيرجّع lecture_id وإن الـ
          workflow Active.
        </p>
      </section>
    );
  }

  const send = async (text) => {
    const question = text.trim();
    if (!question || loading) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", text: question }]);
    setLoading(true);

    try {
      const answer = await askLecture({ question, lectureId, sessionId: sessionId.current });
      setMessages((m) => [...m, { role: "bot", text: answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "bot", text: err.message || "حصل خطأ، حاول تاني", error: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card chat">
      <h2>💬 اسأل المحاضرة</h2>
      <p className="muted">الإجابات بتيجي من المحاضرة نفسها، والمساعد بيفتكر كلامك في نفس الجلسة.</p>

      <div className="messages" aria-live="polite">
        {messages.length === 0 && (
          <div className="suggestions">
            {SUGGESTIONS.map((s, n) => (
              <button key={s} type="button" className="chip reveal" style={{ "--i": n }} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.error ? "err" : ""}`}>
            {m.text}
          </div>
        ))}

        {loading && (
          <div className="bubble bot typing">
            <span /> <span /> <span />
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          className="text-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب سؤالك عن المحاضرة..."
          disabled={loading}
        />
        <button type="submit" className="btn primary send" disabled={loading || !input.trim()}>
          إرسال
        </button>
      </form>
    </section>
  );
}
