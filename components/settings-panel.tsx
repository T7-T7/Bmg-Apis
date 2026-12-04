"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Account = { email?: string; id: string; created_at?: string };

export default function SettingsPanel() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    getSupabaseBrowserClient().auth.getUser().then(({ data, error: authError }) => {
      if (!mounted) return;
      if (authError) setError("تعذر تحميل بيانات الحساب. أعد تحميل الصفحة.");
      setAccount(data.user ? { id: data.user.id, email: data.user.email, created_at: data.user.created_at } : null);
      setLoading(false);
    }).catch(() => {
      if (mounted) {
        setError("تعذر الاتصال بخدمة الحساب.");
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, []);

  async function signOut() {
    setBusy(true);
    setError("");
    const { error: signOutError } = await getSupabaseBrowserClient().auth.signOut();
    if (signOutError) {
      setError("لم نتمكن من تسجيل الخروج. حاول مرة أخرى.");
      setBusy(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return <section className="settings-layout" aria-label="إعدادات الحساب">
    <article className="settings-card">
      <div className="settings-card-heading"><span className="settings-icon">◉</span><div><h2>الحساب الشخصي</h2><p>بيانات الحساب المرتبط بجلسة Nox الحالية.</p></div></div>
      {loading ? <div className="settings-loading">جارٍ تحميل بيانات الحساب…</div> : <div className="settings-account-row"><span className="settings-avatar">{account?.email?.slice(0,1).toUpperCase() || "N"}</span><div><strong>{account?.email || "لا يوجد حساب نشط"}</strong><small>{account ? "حساب مسجّل الدخول" : "لم يتم العثور على جلسة حساب"}</small></div><span className={account ? "settings-session is-active" : "settings-session"}>{account ? "نشط" : "غير نشط"}</span></div>}
    </article>
    <article className="settings-card">
      <div className="settings-card-heading"><span className="settings-icon">⌑</span><div><h2>أمان الجلسة</h2><p>إدارة الجلسة الحالية دون تغيير إعدادات المصادقة لدى المزوّد.</p></div></div>
      <div className="settings-detail-row"><div><strong>جلسة تسجيل الدخول</strong><small>تتم المصادقة عبر مزوّد الحساب المتصل بـ Supabase.</small></div><span className="settings-readonly">إدارة آمنة</span></div>
      <div className="settings-detail-row"><div><strong>المصادقة الثنائية</strong><small>لن نعرض خيار تفعيل قبل ربط إعداد MFA والتحقق من حالته فعليًا.</small></div><span className="settings-readonly">غير مفعّلة هنا</span></div>
    </article>
    <article className="settings-card settings-danger-card">
      <div className="settings-card-heading"><span className="settings-icon">↪</span><div><h2>إنهاء الجلسة</h2><p>تسجيل الخروج من حساب Nox على هذا الجهاز.</p></div></div>
      <button className="settings-signout" type="button" onClick={signOut} disabled={busy || loading || !account}>{busy ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}</button>
    </article>
    {error && <p className="settings-error" role="alert">{error}</p>}
  </section>;
}
