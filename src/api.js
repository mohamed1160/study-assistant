const UPLOAD_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;
const CHAT_URL = import.meta.env.VITE_N8N_CHAT_URL;
const PLAN_URL = import.meta.env.VITE_N8N_PLAN_URL;
const AUTH_HEADER = import.meta.env.VITE_N8N_AUTH_HEADER;
const AUTH_VALUE = import.meta.env.VITE_N8N_AUTH_VALUE;

function authHeaders() {
  return AUTH_HEADER && AUTH_VALUE ? { [AUTH_HEADER]: AUTH_VALUE } : {};
}

async function request(url, options = {}) {
  if (!url) throw new Error("رابط الـ Webhook مش متظبط. راجع ملف .env");

  const res = await fetch(url, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });

  if (!res.ok) throw new Error(`فشل الاتصال بالسيرفر (${res.status})`);

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error("الرد من السيرفر مش بصيغة صحيحة.");
  }
  return Array.isArray(json) ? json[0] : json;
}

function postJson(url, body) {
  return request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function uploadLecture(file) {
  const formData = new FormData();
  formData.append("file", file); // نفس اسم الـ Binary Property في n8n

  const result = await request(UPLOAD_URL, { method: "POST", body: formData });

  if (result?.error) throw new Error("الـ AI رجّع رد غير صالح. جرّب تاني.");
  if (!result?.summary) throw new Error("الرد مش بالشكل المتوقع. راجع الـ workflow.");
  return result;
}

export async function askLecture({ question, lectureId, sessionId }) {
  const result = await postJson(CHAT_URL, {
    question,
    lecture_id: String(lectureId),
    session_id: sessionId,
  });
  if (!result?.answer) throw new Error("مفيش إجابة رجعت من السيرفر.");
  return result.answer;
}

export async function createPlan({ summary, examDate, hoursPerDay }) {
  const result = await postJson(PLAN_URL, {
    summary,
    exam_date: examDate,
    hours_per_day: hoursPerDay,
  });
  if (result?.error || !Array.isArray(result?.days)) {
    throw new Error("الـ AI رجّع خطة غير صالحة. جرّب تاني.");
  }
  return result;
}
