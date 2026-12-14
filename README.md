# مساعد المذاكرة الذكي (React + n8n)

## التشغيل
```
npm install
npm run dev
```
وافتح http://localhost:5173

## الإعداد
افتح `.env` وتأكد من 3 روابط (كلهم **Production** يعني فيهم `/webhook/` مش `/webhook-test/`):
```
VITE_N8N_WEBHOOK_URL=.../webhook/study-assistant   # رفع المحاضرة (PDF أو صورة)
VITE_N8N_CHAT_URL=.../webhook/chat                 # اسأل المحاضرة
VITE_N8N_PLAN_URL=.../webhook/plan                 # خطة المذاكرة
```
- الـ workflow في n8n لازم يكون **Active**.
- كل Webhook: Allowed Origins فيها `*` أو دومين موقعك.
- بعد أي تعديل في `.env` اعمل restart لـ `npm run dev`.

## مطلوب في n8n
- نود `Merge Review` لازم ترجّع `lecture_id` (بتستخدمه شاشة الشات).
- الشات بيبعت JSON: `{ question, lecture_id, session_id }` ويستنى `{ answer }`.
- الخطة بتبعت JSON: `{ summary, exam_date, hours_per_day }` وتستنى `{ days: [...] }`.

## النشر (اختياري)
```
npm run build
```
وارفع مجلد `dist` على Netlify أو Vercel، وغيّر Allowed Origins في n8n لدومين موقعك.
