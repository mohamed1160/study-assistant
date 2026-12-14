import { useEffect, useState } from "react";

const STEPS = [
  "بقرا الملف وأستخرج النص",
  "بلخّص المحاضرة بالعربي المصري",
  "بولّد الأسئلة والفلاش كاردز",
  "الـ Critic Agent بيراجع الأسئلة على المحاضرة",
  "بحفظ المحاضرة عشان الشات",
];

export default function Loader() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((n) => Math.min(n + 1, STEPS.length - 1)), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader-bar">
        <i />
      </div>
      <ul>
        {STEPS.map((s, i) => (
          <li key={s} className={i < active ? "done" : i === active ? "active" : ""}>
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
