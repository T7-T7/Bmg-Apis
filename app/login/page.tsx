import Image from "next/image";
import Link from "next/link";
import LoginActions from "@/components/login-actions";

type SearchParams = Promise<{ error?: string; next?: string }>;

function safeNext(value?: string) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function errorMessage(code?: string) {
  if (!code) return "";
  if (code === "configuration") return "إعدادات المصادقة غير مكتملة. راجع إعدادات Supabase في بيئة النشر.";
  if (code === "auth_callback") return "لم تكتمل عملية تسجيل الدخول. حاول مرة أخرى.";
  if (code === "access_denied") return "تم إلغاء تسجيل الدخول قبل اكتماله.";
  return "تعذر تسجيل الدخول. تحقق من إعدادات مزود الحساب وحاول مرة أخرى.";
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const nextPath = safeNext(params.next);
  const message = errorMessage(params.error);

  return (
    <main className="login-page">
      <section className="login-main">
        <div className="login-top">
          <Link href="/" className="brand" aria-label="Nox الصفحة الرئيسية">
            <span className="brand-word"><strong>NOX</strong><small>NEXUS OF XPERIENCE</small></span>
            <span className="brand-symbol"><Image src="/brand/logo_nox.png" alt="NOX" width={40} height={40} priority /></span>
          </Link>
          <Link className="login-top-link button button-secondary" href="/">العودة إلى الرئيسية</Link>
        </div>

        <div className="login-content">
          <div className="login-emblem"><Image src="/brand/logo_nox.png" alt="NOX" width={84} height={84} priority /></div>
          <div className="login-eyebrow"><i /> حساب Nox</div>
          <h1>مرحبًا بعودتك.</h1>
          <p className="login-description">سجّل الدخول للوصول إلى مساحة عملك وإدارة مفاتيح API واستخدام خدمات Nox.</p>
          {message ? <p className="login-error" role="alert">{message}</p> : null}
          <LoginActions nextPath={nextPath} />
          <div className="login-divider"><span>تسجيل آمن عبر مزود الحساب</span></div>
          <p className="login-terms">بالمتابعة، أنت تستخدم حسابك لدى Google أو GitHub لتسجيل الدخول إلى Nox. لا يتم إنشاء كلمة مرور داخل Nox.</p>
        </div>

        <div className="login-bottom"><span>© 2026 Bmg, Inc.</span><span>SECURE AUTHENTICATION</span></div>
      </section>

      <aside className="login-visual" aria-label="Nox API platform">
        <div className="login-visual-content">
          <div className="login-visual-kicker">NEXUS OF XPERIENCE / NOX APIS</div>
          <h2>مساحة واحدة.<br /><span>كل أدواتك البرمجية.</span></h2>
          <p>إدارة مركزية لمفاتيح الوصول وخدمات API، مع تجربة مصممة للمطورين وصنّاع المنتجات.</p>
          <div className="login-terminal">
            <div className="login-terminal-head"><span className="login-terminal-dots"><i /><i /><i /></span><span>NOX / REQUEST OVERVIEW</span></div>
            <div className="login-terminal-body">
              <div className="login-terminal-line"><strong>AUTHENTICATION</strong><span>READY</span></div>
              <div className="login-terminal-line"><span>Provider</span><span>OAuth 2.0</span></div>
              <div className="login-terminal-line"><span>Gateway</span><span>NOX API</span></div>
              <div className="login-terminal-line"><span>Access</span><span>Managed</span></div>
            </div>
          </div>
        </div>
        <div className="login-visual-foot"><span>ONE GATEWAY · MULTIPLE SERVICES</span><span>NOX / 2026</span></div>
      </aside>
    </main>
  );
}
