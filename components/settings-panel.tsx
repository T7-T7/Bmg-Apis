"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = { display_name: string; avatar_url: string };
type Factor = { id: string; friendly_name?: string | null; status: string; factor_type: string };
type TotpSetup = { id: string; qr: string; secret: string };

export default function SettingsPanel() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile>({ display_name: "", avatar_url: "" });
  const [nameInput, setNameInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [factors, setFactors] = useState<Factor[]>([]);
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mfaBusy, setMfaBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const loadFactors = useCallback(async () => {
    const { data, error: factorError } = await getSupabaseBrowserClient().auth.mfa.listFactors();
    if (factorError) throw factorError;
    setFactors((data.all || []) as Factor[]);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!data.user) {
          router.replace("/login");
          return;
        }
        const user = data.user;
        const { data: row, error: profileError } = await supabase.from("profiles").select("display_name,avatar_url").eq("id", user.id).maybeSingle();
        if (profileError) throw profileError;
        if (!active) return;
        const next = { display_name: row?.display_name || (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : ""), avatar_url: row?.avatar_url || "" };
        setUserId(user.id);
        setEmail(user.email || "");
        setProfile(next);
        setNameInput(next.display_name);
        setAvatarInput(next.avatar_url);
        await loadFactors();
      } catch {
        if (active) setError("تعذر تحميل إعدادات الحساب. تحقق من الاتصال ثم أعد المحاولة.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [loadFactors, router]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(""); setNotice("");
    const cleanName = nameInput.trim();
    const cleanAvatar = avatarInput.trim();
    if (cleanName.length > 60) { setError("الاسم يجب ألا يتجاوز 60 حرفًا."); setSaving(false); return; }
    if (cleanAvatar && (!/^https:\/\//i.test(cleanAvatar) || cleanAvatar.length > 500)) { setError("رابط الصورة يجب أن يبدأ بـ https:// وألا يتجاوز 500 حرف."); setSaving(false); return; }
    try {
      const { error: updateError } = await getSupabaseBrowserClient().from("profiles").update({ display_name: cleanName || null, avatar_url: cleanAvatar || null }).eq("id", userId);
      if (updateError) throw updateError;
      setProfile({ display_name: cleanName, avatar_url: cleanAvatar });
      setNotice("تم حفظ بيانات الملف الشخصي.");
    } catch {
      setError("لم نتمكن من حفظ الملف الشخصي. تحقق من صلاحيات الحساب وحاول مرة أخرى.");
    } finally { setSaving(false); }
  }

  async function beginTotp() {
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const { data, error: enrollError } = await getSupabaseBrowserClient().auth.mfa.enroll({ factorType: "totp", friendlyName: "Nox Authenticator" });
      if (enrollError) throw enrollError;
      setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
      setVerifyCode("");
    } catch {
      setError("تعذر بدء إعداد المصادقة الثنائية. حاول مرة أخرى.");
    } finally { setMfaBusy(false); }
  }

  async function verifyTotp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setup) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: setup.id });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: setup.id, challengeId: challenge.id, code: verifyCode.replace(/\s/g, "") });
      if (verifyError) throw verifyError;
      setSetup(null); setVerifyCode("");
      await loadFactors();
      setNotice("تم تفعيل المصادقة الثنائية بنجاح.");
      await supabase.auth.refreshSession();
    } catch {
      setError("رمز التحقق غير صحيح أو انتهت صلاحيته. راجع تطبيق المصادقة وحاول مجددًا.");
    } finally { setMfaBusy(false); }
  }

  async function removeTotp(factorId: string) {
    if (!window.confirm("هل تريد إيقاف المصادقة الثنائية لهذا الحساب؟ قد تتطلب بعض العمليات الحساسة تفعيلها مجددًا.")) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const { error: removeError } = await getSupabaseBrowserClient().auth.mfa.unenroll({ factorId });
      if (removeError) throw removeError;
      await loadFactors();
      setNotice("تم إيقاف عامل المصادقة الثنائية.");
    } catch {
      setError("تعذر إيقاف المصادقة الثنائية. قد تحتاج إلى إعادة التحقق من جلستك.");
    } finally { setMfaBusy(false); }
  }

  async function signOut() {
    setSigningOut(true); setError("");
    try {
      const { error: signOutError } = await getSupabaseBrowserClient().auth.signOut();
      if (signOutError) throw signOutError;
      router.replace("/login"); router.refresh();
    } catch {
      setError("لم نتمكن من تسجيل الخروج. حاول مرة أخرى.");
      setSigningOut(false);
    }
  }

  const verifiedTotp = factors.filter((factor) => factor.factor_type === "totp" && factor.status === "verified");
  const pendingTotp = factors.filter((factor) => factor.factor_type === "totp" && factor.status !== "verified");

  if (loading) return <div className="settings-loading-screen">جارٍ تحميل إعدادات الحساب…</div>;

  return <section className="settings-workspace" aria-label="إعدادات الحساب">
    <nav className="settings-local-nav" aria-label="أقسام الإعدادات">
      <a href="#profile">الملف الشخصي</a><a href="#security">الأمان</a><a href="#appearance">المظهر</a><a href="#session">الجلسة</a>
    </nav>

    <article className="settings-card" id="profile">
      <div className="settings-card-heading"><span className="settings-icon">◉</span><div><h2>الملف الشخصي</h2><p>عدّل الاسم والصورة الظاهرة داخل مساحة Nox. البريد الإلكتروني مرتبط بمزوّد تسجيل الدخول.</p></div></div>
      <form className="settings-profile-form" onSubmit={saveProfile}>
        <div className="settings-profile-preview">
          {profile.avatar_url ? <img src={profile.avatar_url} alt="الصورة الشخصية" /> : <span>{(profile.display_name || email || "N").slice(0,1).toUpperCase()}</span>}
          <div><strong>{profile.display_name || "مستخدم Nox"}</strong><small>{email}</small></div>
        </div>
        <label className="settings-field"><span>الاسم الظاهر</span><input value={nameInput} onChange={(event) => setNameInput(event.target.value)} maxLength={60} placeholder="اكتب الاسم الذي سيظهر في المنصة" /></label>
        <label className="settings-field"><span>رابط الصورة الشخصية</span><input dir="ltr" type="url" value={avatarInput} onChange={(event) => setAvatarInput(event.target.value)} maxLength={500} placeholder="https://example.com/avatar.jpg" /><small>استخدم رابط صورة مباشر يبدأ بـ https://</small></label>
        <div className="settings-form-actions"><button className="settings-primary-button" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}</button><button className="settings-secondary-button" type="button" onClick={() => {setNameInput(profile.display_name);setAvatarInput(profile.avatar_url);}}>إلغاء التعديلات</button></div>
      </form>
    </article>

    <article className="settings-card" id="security">
      <div className="settings-card-heading"><span className="settings-icon">⌑</span><div><h2>الأمان والمصادقة الثنائية</h2><p>استخدم تطبيق مصادقة متوافقًا مع TOTP لحماية العمليات الحساسة في حسابك.</p></div></div>
      <div className="settings-security-status"><div><strong>المصادقة الثنائية (Authenticator)</strong><small>{verifiedTotp.length ? "يوجد عامل مصادقة موثّق على هذا الحساب." : "لم يتم توثيق عامل مصادقة ثنائية لهذا الحساب."}</small></div><span className={verifiedTotp.length ? "settings-status-on" : "settings-status-off"}>{verifiedTotp.length ? "مفعّلة" : "غير مفعّلة"}</span></div>
      {verifiedTotp.map((factor) => <div className="settings-factor-row" key={factor.id}><span>{factor.friendly_name || "تطبيق المصادقة"}</span><button type="button" className="settings-danger-button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إيقاف</button></div>)}
      {pendingTotp.map((factor) => <div className="settings-factor-row" key={factor.id}><span>إعداد غير مكتمل</span><button type="button" className="settings-danger-button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إلغاء الإعداد</button></div>)}
      {!verifiedTotp.length && !setup && <button className="settings-primary-button" type="button" disabled={mfaBusy} onClick={beginTotp}>{mfaBusy ? "جارٍ التجهيز…" : "إعداد المصادقة الثنائية"}</button>}
      {setup && <div className="settings-totp-setup"><h3>اربط تطبيق المصادقة</h3><p>امسح رمز QR باستخدام تطبيق مصادقة، أو أدخل المفتاح يدويًا، ثم اكتب الرمز المكوّن من 6 أرقام.</p><img src={setup.qr} alt="رمز QR لإعداد المصادقة الثنائية" /><code dir="ltr">{setup.secret}</code><form onSubmit={verifyTotp}><label className="settings-field"><span>رمز التحقق</span><input dir="ltr" inputMode="numeric" autoComplete="one-time-code" value={verifyCode} onChange={(event) => setVerifyCode(event.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" maxLength={6} required /></label><div className="settings-form-actions"><button className="settings-primary-button" type="submit" disabled={mfaBusy || verifyCode.length !== 6}>{mfaBusy ? "جارٍ التحقق…" : "تأكيد وتفعيل"}</button><button className="settings-secondary-button" type="button" onClick={() => setSetup(null)}>إلغاء</button></div></form></div>}
      <p className="settings-security-note">ملاحظة: مفاتيح API والعمليات الحساسة قد تشترط تحقق TOTP حديثًا. احتفظ بإمكانية الوصول إلى تطبيق المصادقة.</p>
    </article>

    <article className="settings-card" id="appearance">
      <div className="settings-card-heading"><span className="settings-icon">◐</span><div><h2>المظهر</h2><p>اختيار نمط العرض لمساحة العمل.</p></div></div>
      <div className="settings-appearance-choice"><span className="settings-theme-preview" /><div><strong>الوضع الداكن</strong><small>المظهر المعتمد حاليًا في منصة Nox.</small></div><span className="settings-status-on">مفعّل</span></div>
      <p className="settings-security-note">خيارات السمات الأخرى غير متاحة حاليًا؛ لن يظهر اختيار لا ينعكس فعليًا على الواجهة.</p>
    </article>

    <article className="settings-card settings-danger-card" id="session">
      <div className="settings-card-heading"><span className="settings-icon">↪</span><div><h2>جلسة الحساب</h2><p>إنهاء جلسة تسجيل الدخول على هذا الجهاز.</p></div></div>
      <div className="settings-security-status"><div><strong>الحساب الحالي</strong><small>{email}</small></div><span className="settings-status-on">متصل</span></div>
      <button className="settings-danger-button settings-signout" type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}</button>
    </article>

    {notice && <p className="settings-notice" role="status">{notice}</p>}
    {error && <p className="settings-error" role="alert">{error}</p>}
  </section>;
}
