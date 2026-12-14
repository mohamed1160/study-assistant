import { useEffect, useMemo, useState } from "react";

const COLORS = ["#f5b942", "#4ed18b", "#6cb6ff", "#ff7a7f", "#c792ea"];

function ScoreRing({ value, total }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - (total ? value / total : 0));
  return (
    <svg className="ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle className="ring-bg" cx="22" cy="22" r={r} />
      <circle className="ring-fg" cx="22" cy="22" r={r} strokeDasharray={c} strokeDashoffset={offset} />
    </svg>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: (i * 29) % 100,
        delay: (i % 9) * 0.07,
        dur: 2 + (i % 5) * 0.35,
        color: COLORS[i % COLORS.length],
        rot: (i * 47) % 360,
        size: 6 + (i % 4) * 2,
      })),
    []
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.6,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            "--rot": `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}

export default function Overview({ data }) {
  const [answers, setAnswers] = useState({});
  const [flipped, setFlipped] = useState({});
  const [confetti, setConfetti] = useState(false);

  const questions = Array.isArray(data?.questions) ? data.questions : [];
  const flashcards = Array.isArray(data?.flashcards) ? data.flashcards : [];
  const answeredCount = Object.keys(answers).length;
  const finished = questions.length > 0 && answeredCount === questions.length;
  const score = questions.reduce(
    (sum, q, i) => (answers[i] === Number(q.answer) ? sum + 1 : sum),
    0
  );
  const perfect = finished && score === questions.length;

  useEffect(() => {
    if (!perfect) return undefined;
    setConfetti(true);
    const t = setTimeout(() => setConfetti(false), 4000);
    return () => clearTimeout(t);
  }, [perfect]);

  return (
    <>
      {confetti && <Confetti />}

      <section className="card reveal" style={{ "--i": 0 }}>
        <h2>📝 الملخص</h2>
        <p className="summary">{data.summary}</p>
      </section>

      {questions.length > 0 && (
        <section className="card reveal" style={{ "--i": 1 }}>
          <div className="section-head">
            <h2>❓ اختبر نفسك</h2>
            <div className="head-right">
              <ScoreRing value={answeredCount} total={questions.length} />
              <span className={`score ${finished ? (perfect ? "perfect" : "finished") : ""}`}>
                {finished
                  ? `النتيجة: ${score} / ${questions.length}${perfect ? " 🎉" : ""}`
                  : `${answeredCount} / ${questions.length} تمت الإجابة`}
              </span>
            </div>
          </div>

          {data.stats?.reviewed && (
            <p className="muted review-note">
              🛡️ راجع الـ Critic Agent {data.stats.generated} أسئلة على نص المحاضرة، واتقبل منهم{" "}
              {data.stats.verified}.
            </p>
          )}

          {questions.map((q, i) => {
            const picked = answers[i] !== undefined;
            const correct = Number(q.answer);
            return (
              <div className="question reveal" style={{ "--i": i + 2 }} key={i}>
                <p className="q-text">
                  <span className="q-num">{i + 1}</span> {q.q}
                </p>
                <div className="options">
                  {(q.options || []).map((opt, j) => {
                    let state = "";
                    if (picked) {
                      if (j === correct) state = "correct";
                      else if (answers[i] === j) state = "wrong";
                    }
                    return (
                      <button
                        key={j}
                        type="button"
                        className={`option ${state}`}
                        disabled={picked}
                        onClick={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {q.verified && q.evidence && (
                  <p className="evidence">
                    <span className="verified-badge">✅ مؤكد من المحاضرة</span>
                    <q dir="auto">{q.evidence}</q>
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {flashcards.length > 0 && (
        <section className="card reveal" style={{ "--i": 2 }}>
          <h2>🃏 فلاش كاردز</h2>
          <p className="muted">اضغط على الكارت عشان تقلبه.</p>
          <div className="flash-grid">
            {flashcards.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`flash reveal ${flipped[i] ? "flipped" : ""}`}
                style={{ "--i": i }}
                onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
                aria-label={flipped[i] ? "الإجابة" : "السؤال"}
              >
                <span className="flash-inner">
                  <span className="flash-face front">{c.front}</span>
                  <span className="flash-face back">{c.back}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
