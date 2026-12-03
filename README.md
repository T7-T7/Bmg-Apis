# NEXUS OF XPERIENCE (Nox)

**Nox** is the developer API platform owned by **Bmg, Inc.**

© 2026 Bmg, Inc.

منصة مطورين لإدارة مفاتيح API، استكشاف الخدمات المنشورة، اختبار الطلبات، ومراجعة استخدام الواجهات من لوحة واحدة.

## الحالة الحالية

- **الاسم الرسمي:** NEXUS OF XPERIENCE
- **الاختصار:** Nox
- **الواجهة:** Next.js App Router + React + TypeScript.
- **المصادقة وإدارة المفاتيح:** Supabase Auth وRPCs الموجودة في قاعدة البيانات.
- **النشر:** Vercel — فرع الإنتاج `main`.
- **التصميم:** واجهة عربية RTL، وضع داكن، متجاوبة مع الهاتف وسطح المكتب.
- **لا يتم تعديل مخطط Supabase أو سياسات RLS عند تشغيل الواجهة.**

## الخدمات المسجلة

| الخدمة | الطريقة | المسار | مصدر التنفيذ الحالي | الحالة |
|---|---|---|---|---|
| عقل — Gemini | POST | `/api/v1/ai/gemini` | Gemini Web / مسار تشغيل غير رسمي | نشط |
| GPTFree | POST | `/api/v1/ai/gptfree` | GPTFree agent endpoint / تكامل غير رسمي | نشط |
| GPT-6 | POST | `/api/v1/ai/chatgpt` | ChatGPT Web الداخلي (غير رسمي) | نشط |
| Star X | POST | `/api/v1/ai/star-x` | PhotoRoom AI tools الداخلية (غير رسمي) | نشط |\n| Image analysis tool (Star X) | POST | `/api/v1/ai/image-analysis-tool` | Lens appbackend (غير رسمي) | يتطلب `LENS_SECRET` |

**ملاحظة حول مصادر التنفيذ:** قررت Nox الإبقاء على مصادر التنفيذ الحالية للخدمات الأربع. بعض هذه المصادر يعتمد واجهات Web أو نقاط اتصال غير رسمية وغير موثقة من مالكي النماذج؛ لذلك لا تمثل هذه الخدمات تكاملات API رسمية من Google أو OpenAI أو PhotoRoom أو أي طرف آخر. قد تتغير تلك الواجهات أو تتوقف أو تفرض قيودًا دون إشعار. هذا الإفصاح لا يعني إزالة الخدمات أو تغيير مصدرها.

لا تعرض الواجهة خدمات مستقبلية على أنها متاحة. أي خدمة غير موجودة في قائمة الخدمات النشطة لا تعد جزءاً من واجهات الإنتاج.

## البنية الهندسية

يعتمد المشروع نهج **Modular Monolith**: تطبيق Next.js واحد، وحدود وحدات واضحة، ومحرك تنفيذ مركزي للخدمات. يحتفظ كل API route بعقده العام، بينما يتولى Nox Core دورة التنفيذ المشتركة ومعرّف الطلب وترويسات التتبع ومعالجة الفشل. تبقى المصادقة والتفويض والتحقق وتتبع الاستخدام داخل وحداتها الحالية أثناء ترحيلها تدريجيًا إلى مديري Core مستقلين.

لا يتم تحميل كود قابل للتنفيذ من قاعدة البيانات؛ سجل الخدمات في المصدر هو manifest ثابت، وتظل Supabase مرجعًا لحالة الخدمة والصلاحيات والحصص.

## صفحات المنصة

| المسار | الوظيفة |
|---|---|
| `/` | الصفحة الرئيسية |
| `/playground` | تجربة النماذج وإرسال المطالبات ومقارنة الاستجابات |
| `/dashboard` | لوحة التحكم والإحصائيات والرسوم والنشاط |
| `/dashboard/api-keys` | إدارة مفاتيح API |
| `/dashboard/settings` | إعدادات الحساب |
| `/dashboard/admin` | إدارة المنصة |
| `/models` و`/models/[slug]` | كتالوج النماذج |
| `/docs` و`/reference` | توثيق ومرجع API |
| `/status` | حالة المنصة والخدمات |
| `/support` | الدعم |
| `/login` | تسجيل الدخول |

## المتطلبات والتشغيل

- Node.js `>=20.9.0 <27`.
- npm.
- مشروع Supabase مرتبط.

```bash
npm install
npm run dev
```

## متغيرات البيئة

تُضبط القيم في Vercel Project Settings ولا تحفظ داخل Git:

| المتغير | الاستخدام |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | مفتاح Supabase العام |
| `GEMINI_SESSION_SECRET` | سر خادمي لتشفير جلسات Gemini وبصمة تجربة بعض الخدمات؛ إلزامي |
| `BMG_DEMO_RPC_SECRET` | السر الخادمي المطابق لإعداد RPC؛ إلزامي لمسار التجربة |
| `GPTFREE_FIREBASE_API_KEY` | مفتاح Firebase Web API المستخدم للحصول على جلسة upstream لـ GPTFree؛ إلزامي للخدمة |
| `CHATGPT_SESSION_SECRET` | سر خادمي مستقل وإلزامي لتشفير جلسات ChatGPT (32 حرفًا على الأقل) |
| `GEMINI_TIMEOUT_MS` | مهلة Gemini بالمللي ثانية؛ اختياري |
| `NOX_SITE_ORIGIN` | Origin الموقع المسموح له بطلب مسار التجربة دون API Key؛ اختياري، والافتراضي `https://nox.bmg-inc.web.id` |\n| `LENS_SECRET` | سر HMAC خادمي لتوقيع طلبات Lens؛ إلزامي لخدمة Image analysis tool، ولا توجد قيمة افتراضية |\n| `LENS_BASE_URL` | عنوان Lens backend الأساسي؛ اختياري والافتراضي `https://lensapp.io/appbackend` |\n| `LENS_TIMEOUT_MS` | مهلة اتصال Lens بالمللي ثانية؛ اختياري والافتراضي `30000` |

لا تستخدم `service_role` أو أي سر خادمي في متغير يبدأ بـ `NEXT_PUBLIC_`.


**تنبيه أمني لمسار التجربة:** فحص `Origin` يحدد طلبات المتصفح القادمة من واجهة Nox، لكنه ليس إثبات هوية ولا بديلًا عن API Key؛ يمكن للعميل غير المتصفح تزوير الترويسة. يظل مسار التجربة محميًا أيضًا بسر RPC وحدود الاستخدام، ولا ينبغي استخدام Origin وحده لاتخاذ قرار تفويض أمني.

## فحوصات الجودة

```bash
npm run test:security
npm run typecheck
npm run lint
npm run build
```

## موارد المطورين

- فحص الصحة: `/api/health`
- الجاهزية: `/api/ready`
- مواصفات OpenAPI: `/api/openapi.json`
- توثيق Markdown: `/docs.md`
- فهرس LLM: `/llms.txt`

## النشر

المستودع مرتبط بفرع `main`. يجب أن يستهدف نشر الإنتاج بيئة Vercel المسماة **Production**. بعد النشر، اختبر الصفحات والمصادقة ومفاتيح API والخدمات النشطة.

---

**NEXUS OF XPERIENCE · Nox**  
© 2026 Bmg, Inc.
