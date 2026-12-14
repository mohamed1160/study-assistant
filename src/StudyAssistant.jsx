import { useRef, useState } from "react";
import { uploadLecture } from "./api";
import Overview from "./components/Overview";
import Chat from "./components/Chat";
import Plan from "./components/Plan";
import Loader from "./components/Loader";

const MAX_SIZE_MB = 10;
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const ALLOWED_EXT = /\.(pdf|png|jpe?g|webp)$/i;

const TABS = [
  { id: "overview", label: "📝 الملخص والأسئلة" },
  { id: "chat", label: "💬 اسأل المحاضرة" },
  { id: "plan", label: "🗓️ خطة المذاكرة" },
];

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StudyAssistant() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [tab, setTab] = useState("overview");

  const pickFile = (f) => {
    setError("");
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type) && !ALLOWED_EXT.test(f.name)) {
      setError("الملف لازم يكون PDF أو صورة (PNG / JPG / WEBP).");
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`حجم الملف كبير. الحد الأقصى ${MAX_SIZE_MB} MB.`);
      return;
    }
    setFile(f);
  };

  const reset = () => {
    setFile(null);
    setData(null);
    setError("");
    setTab("overview");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setData(null);
    setTab("overview");

    try {
      setData(await uploadLecture(file));
    } catch (err) {
      setError(err.message || "حصل خطأ، حاول تاني");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="hero reveal">
        <span className="badge">AI · n8n · RAG</span>
        <h1>مساعد المذاكرة الذكي</h1>
        <p>
          ارفع محاضرتك (PDF أو صورة)، وهتاخد ملخص بالعربي المصري، أسئلة متراجعة من Critic Agent، شات تسأله عن
          المحاضرة، وخطة مذاكرة لحد الامتحان.
        </p>
        <ul className="features">
          {["🛡️ Critic Agent", "💬 RAG + Memory", "🗓️ خطة مذاكرة", "🖼️ PDF وصور"].map((f, i) => (
            <li key={f} className="feature reveal" style={{ "--i": i + 2 }}>
              {f}
            </li>
          ))}
        </ul>
      </header>

      <form className="card upload reveal" style={{ "--i": 1 }} onSubmit={handleSubmit}>
        <div
          className={`dropzone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pickFile(e.dataTransfer.files?.[0]);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            hidden
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          {file ? (
            <>
              <div className="file-icon">{file.type.startsWith("image/") ? "🖼️" : "📄"}</div>
              <strong className="file-name" dir="auto">{file.name}</strong>
              <span className="muted">{formatSize(file.size)}</span>
            </>
          ) : (
            <>
              <div className="file-icon">⬆️</div>
              <strong>اسحب ملف PDF أو صورة هنا أو اضغط للاختيار</strong>
              <span className="muted">الحد الأقصى {MAX_SIZE_MB} MB</span>
            </>
          )}
        </div>


        <div className="actions">
          <button type="submit" className="btn primary" disabled={!file || loading}>
            {loading ? (
              <>
                <span className="spinner" /> جاري التحليل... (ممكن ياخد نص دقيقة)
              </>
            ) : (
              "ابدأ التحليل"
            )}
          </button>
          {(file || data) && !loading && (
            <button type="button" className="btn ghost" onClick={reset}>
              ملف جديد
            </button>
          )}
        </div>

        {loading && <Loader />}

        {error && <p className="error" role="alert">{error}</p>}
      </form>

      {data && (
        <>
          <nav className="tabs reveal" role="tablist" style={{ "--i": TABS.findIndex((t) => t.id === tab) }}>
            <span className="tab-indicator" aria-hidden="true" />
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`tab ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {/* key على lecture_id عشان كل محاضرة جديدة تبدأ بحالة نضيفة */}
          <div className="panel" key={tab}>
            {tab === "overview" && <Overview key={data.lecture_id} data={data} />}
            {tab === "chat" && <Chat key={data.lecture_id} lectureId={data.lecture_id} />}
            {tab === "plan" && <Plan key={data.lecture_id} summary={data.summary} />}
          </div>
        </>
      )}

      <footer className="footer">مشروع جامعي · React + n8n</footer>
    </div>
  );
}
