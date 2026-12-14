import { useState } from "react";
import { createPlan } from "../api";

const TYPE_LABEL = { study: "مذاكرة", review: "مراجعة", quiz: "أسئلة" };

function tomorrow() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function formatDay(date) {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
}

export default function Plan({ summary }) {
  const [examDate, setExamDate] = useState("");
  const [hours, setHours] = useState(2);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    if (!examDate || loading) return;
    setLoading(true);
    setError("");
    setPlan(null);
    setDone({});
    try {
      setPlan(await createPlan({ summary, examDate, hoursPerDay: hours }));
    } catch (err) {
      setError(err.message || "حصل خطأ، حاول تاني");
    } finally {
      setLoading(false);
    }
  };

  const totalTasks = plan?.days?.reduce((n, d) => n + (d.tasks?.length || 0), 0) || 0;
  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <section className="card">
      <h2>🗓️ خطة المذاكرة</h2>
      <p className="muted">حدد ميعاد الامتحان وعدد ساعات مذاكرتك، والـ AI يوزّع المذاكرة والمراجعة على الأيام.</p>

      <form className="plan-form" onSubmit={submit}>
        <label>
          ميعاد الامتحان
          <input
            className="text-input"
            type="date"
            min={tomorrow()}
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            required
          />
        </label>
        <label>
          ساعات المذاكرة يوميًا
          <select className="text-input" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((h) => (
              <option key={h} value={h}>
                {h} {h === 1 ? "ساعة" : "ساعات"}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn primary" disabled={!examDate || loading}>
          {loading ? (
            <>
              <span className="spinner" /> جاري التخطيط...
            </>
          ) : (
            "اعمل الخطة"
          )}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {plan && (
        <>
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={totalTasks} aria-valuenow={doneCount}>
            <i style={{ width: `${totalTasks ? (doneCount / totalTasks) * 100 : 0}%` }} />
          </div>
          <p className="muted bar-label">
            تم {doneCount} من {totalTasks} مهمة
          </p>
          <div className="days">
            {plan.days.map((day, i) => (
              <div className="day reveal" style={{ "--i": i }} key={i}>
                <h3>{formatDay(day.date)}</h3>
                <ul>
                  {(day.tasks || []).map((t, j) => {
                    const key = `${i}-${j}`;
                    return (
                      <li key={j} className={done[key] ? "done" : ""}>
                        <label>
                          <input
                            type="checkbox"
                            checked={!!done[key]}
                            onChange={() => setDone((d) => ({ ...d, [key]: !d[key] }))}
                          />
                          <span className="task-title">{t.title}</span>
                        </label>
                        <span className={`tag ${t.type}`}>{TYPE_LABEL[t.type] || t.type}</span>
                        <span className="hours">{t.hours} س</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
