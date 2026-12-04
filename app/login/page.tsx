"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import noxLogo from "../../logo_nox.jpg";
import PublicSidebar from "@/components/public-sidebar";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [loading, setLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState("");
  const [callbackError, setCallbackError] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const code = params.get("error") || hash.get("error_code") || hash.get("error");
    const description = params.get("error_description") || hash.get("error_description");
    if (code) {
      const normalized = `${code} ${description || ""}`.toLowerCase();
      if (normalized.includes("access_denied")) setCallbackError("تم إلغاء تسجيل الدخول قبل اكتماله.");
      else if (normalized.includes("provider") || normalized.includes("configuration")) setCallbackError("إعدادات مزوّد تسجيل الدخول غير مكتملة في Supabase.");
      else setCallbackError("تعذر إكمال تسجيل الدخول. حاول مرة أخرى.");
    }
  }, []);

  async function signIn(provider: "google" | "github") {
    setLoading(provider);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
          queryParams: provider === "google" ? { prompt: "select_account" } : undefined,
        },
      });
      if (authError) throw authError;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر بدء تسجيل الدخول. حاول مرة أخرى.");
      setLoading(null);
    }
  }



  return (
    <main className="login-page" dir="rtl">\n      <PublicSidebar />
      <div className="login-glow login-glow-a" />
      <div className="login-glow login-glow-b" />
      <header className="login-header">
        <Link href="/" className="login-brand">
          <Image src={noxLogo} alt="Nox" width={54} height={54} priority />
          <span><strong>Nox</strong><small>نيكسس أوف إكسبيرينس</small></span>
        </Link>
        <Link href="/" className="login-back">العودة إلى الرئيسية <span>→</span></Link>
      </header>

      <section className="login-layout">
        <div className="login-intro">
          <span className="login-kicker"><i /> بوابة المطورين</span>
          <h1>كل خدماتك البرمجية،<br /><em>من مكان واحد.</em></h1>
          <p>سجّل الدخول إلى Nox لإدارة مفاتيح API، ومتابعة الاستخدام، والوصول إلى خدمات الذكاء الاصطناعي من خلال بوابة موحّدة.</p>
          <div className="login-benefits">
            <span> <b>٠١</b> إدارة مفاتيح الوصول</span>
            <span> <b>٠٢</b> متابعة الاستخدام والحصص</span>
            <span> <b>٠٣</b> الوصول إلى خدمات Nox</span>
          </div>
          <div className="login-orbit" aria-hidden="true"><div className="login-orbit-ring ring-a" /><div className="login-orbit-ring ring-b" /><div className="login-orbit-core">N</div><span className="orbit-chip chip-a">API</span><span className="orbit-chip chip-b">AI</span><span className="orbit-chip chip-c">٠١</span></div>
        </div>

        <section className="login-card">
          <div className="login-card-mark"><Image src={noxLogo} alt="" width={42} height={42} /></div>
          <span className="login-overline">مرحباً بعودتك</span>
          <h2>تسجيل الدخول</h2>
          <p className="login-card-description">اختر طريقة تسجيل الدخول للمتابعة إلى مساحة عملك.</p>

          {(error || callbackError) && <div className="login-error" role="alert">{error || "تعذر إكمال تسجيل الدخول. تحقق من إعدادات مزوّد الدخول وحاول مرة أخرى."}</div>}

          <button className="oauth-button" type="button" onClick={() => signIn("google")} disabled={loading !== null}>
            <span className="oauth-google" aria-hidden="true">G</span>
            <span>{loading === "google" ? "جارٍ تحويلك إلى Google..." : "المتابعة باستخدام Google"}</span>
            <b>←</b>
          </button>
          <button className="oauth-button" type="button" onClick={() => signIn("github")} disabled={loading !== null}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.04-1.15 3.04-1.15.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.01 0 4.29-2.61 5.23-5.1 5.5.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>
            <span>{loading === "github" ? "جارٍ تحويلك إلى GitHub..." : "المتابعة باستخدام GitHub"}</span>
            <b>←</b>
          </button>

          <div className="login-divider"><span>دخول آمن عبر</span></div>
          <div className="login-security"><span>◈</span><p>لا نطلب كلمة مرور Nox. تتم المصادقة بأمان عبر مزوّد الحساب الذي تختاره.</p></div>
          <p className="login-terms">بالمتابعة، أنت توافق على استخدام خدمات Nox وفق سياسات المنصة.</p>
        </section>
      </section>
      <footer className="login-footer"><span>© 2026 Bmg, Inc.</span><span>NEXUS OF XPERIENCE · NOX APIS</span></footer>
    </main>
  );
}
