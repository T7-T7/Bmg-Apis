"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = { display_name: string; avatar_url: string };
type Factor = { id: string; friendly_name?: string | null; status: string; factor_type: string };
type TotpSetup = { id: string; qr: string; secret: string };
type Section = "account" | "security" | "appearance" | "session";

const sections: { id: Section; title: string; description: string; mark: string }[] = [
  { id: "account", title: "الحساب", description: "الملف الشخصي والبريد الإلكتروني", mark: "01" },
  { id: "security", title: "الأمان", description: "المصادقة الثنائية وحماية الدخول", mark: "02" },
  { id: "appearance", title: "المظهر", description: "تفضيلات عرض مساحة العمل", mark: "03" },
  { id: "session", title: "الجلسة", description: "الحساب المتصل على هذا الجهاز", mark: "04" },
];

export default function SettingsPanel() {
  const [section, setSection] = useState<Section>("account");
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile>({ display_name: "", avatar_url: "" });
  const [nameInput, setNameInput] = useState("");
  const [avatarInput, setAvatarInput] = useState("");
  const [factors, setFactors] = useState<Factor[]>([]);
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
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
        if (!data.user) { router.replace("/login"); return; }
        const user = data.user;
        const { data: row, error: profileError } = await supabase.from("profiles").select("display_name,avatar_url").eq("id", user.id).maybeSingle();
        if (profileError) throw profileError;
        if (!active) return;
        const next = {
          display_name: row?.display_name || (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : ""),
          avatar_url: row?.avatar_url || "",
        };
        setUserId(user.id);
        setEmail(user.email || "");
        setProfile(next);
        setNameInput(next.display_name);
        setAvatarInput(next.avatar_url);
        await loadFactors();
      } catch {
        if (active) setError("تعذر تحميل بيانات الحساب. تحقق من الاتصال ثم أعد المحاولة.");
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
    if (cleanAvatar && (!/^https:\/\//i.test(cleanAvatar) || cleanAvatar.length > 500)) {
      setError("رابط الصورة يجب أن يبدأ بـ https:// وألا يتجاوز 500 حرف.");
      setSaving(false); return;
    }
    try {
      const { error: updateError } = await getSupabaseBrowserClient().from("profiles")
        .update({ display_name: cleanName || null, avatar_url: cleanAvatar || null }).eq("id", userId);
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
      const { data, error: enrollError } = await getSupabaseBrowserClient().auth.mfa.enroll({
        factorType: "totp", friendlyName: "Nox Authenticator",
      });
      if (enrollError) throw enrollError;
      setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
      setVerifyCode("");
    } catch { setError("تعذر بدء إعداد المصادقة الثنائية. حاول مرة أخرى."); }
    finally { setMfaBusy(false); }
  }

  async function verifyTotp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setup) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: setup.id });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: setup.id, challengeId: challenge.id, code: verifyCode.replace(/\s/g, ""),
      });
      if (verifyError) throw verifyError;
      setSetup(null); setVerifyCode("");
      await loadFactors();
      setNotice("تم تفعيل المصادقة الثنائية بنجاح.");
      await supabase.auth.refreshSession();
    } catch { setError("رمز التحقق غير صحيح أو انتهت صلاحيته. راجع تطبيق المصادقة وحاول مجددًا."); }
    finally { setMfaBusy(false); }
  }

  async function removeTotp(factorId: string) {
    if (!window.confirm("هل تريد إيقاف المصادقة الثنائية لهذا الحساب؟")) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const { error: removeError } = await getSupabaseBrowserClient().auth.mfa.unenroll({ factorId });
      if (removeError) throw removeError;
      await loadFactors();
      setNotice("تم إيقاف عامل المصادقة الثنائية.");
    } catch { setError("تعذر إيقاف المصادقة الثنائية. قد تحتاج إلى إعادة التحقق من جلستك."); }
    finally { setMfaBusy(false); }
  }

  async function signOut() {
    setSigningOut(true); setError("");
    try {
      const { error: signOutError } = await getSupabaseBrowserClient().auth.signOut();
      if (signOutError) throw signOutError;
      router.replace("/login"); router.refresh();
    } catch { setError("لم نتمكن من تسجيل الخروج. حاول مرة أخرى."); setSigningOut(false); }
  }

  const verifiedTotp = factors.filter((factor) => factor.factor_type === "totp" && factor.status === "verified");
  const pendingTotp = factors.filter((factor) => factor.factor_type === "totp" && factor.status !== "verified");
  const displayName = profile.display_name || email.split("@")[0] || "مستخدم Nox";

  if (loading) return (
    <section className="nox-settings nox-settings-skeleton" dir="rtl" aria-label="جارٍ تحميل الإعدادات" aria-busy="true">
      <div className="nox-settings-skeleton-intro">
        <div className="nox-settings-skeleton-copy"><i /><i /><i /></div>
        <div className="nox-settings-skeleton-user"><i /><span><i /><i /></span></div>
      </div>
      <div className="nox-settings-skeleton-tabs">
        {sections.map((item) => <div className="nox-settings-skeleton-tab" key={item.id}><i /><span><i /><i /></span></div>)}
      </div>
      <div className="nox-settings-skeleton-panel">
        <div className="nox-settings-skeleton-heading"><i /><i /></div>
        <div className="nox-settings-skeleton-profile"><i /><span><i /><i /></span></div>
        <div className="nox-settings-skeleton-fields"><i /><i /><i /></div>
        <div className="nox-settings-skeleton-button" />
      </div>
    </section>
  );

  return (
    <section className="nox-settings" dir="rtl" aria-label="إعدادات Nox">
      <div className="nox-settings-intro">
        <div>
          <span className="nox-settings-kicker"><i /> مساحة الحساب</span>
          <h2>إعداداتك، في مكان واحد.</h2>
          <p>تحكم في بيانات حسابك ووسائل حمايته وتفضيلات مساحة العمل.</p>
        </div>
        <div className="nox-settings-account-chip">
          <span className="nox-settings-avatar">{profile.avatar_url ? <img src={profile.avatar_url} alt="" /> : displayName.slice(0, 1).toUpperCase()}</span>
          <span><strong>{displayName}</strong><small>{email}</small></span>
          <i className="nox-settings-online" />
        </div>
      </div>

      <nav className="nox-settings-tabs" aria-label="أقسام الإعدادات">
        {sections.map((item) => (
          <button key={item.id} type="button" className={section === item.id ? "nox-settings-tab is-active" : "nox-settings-tab"}
            onClick={() => { setSection(item.id); setError(""); setNotice(""); }}>
            <span className="nox-settings-tab-number">{item.mark}</span>
            <span><strong>{item.title}</strong><small>{item.description}</small></span>
            <b>←</b>
          </button>
        ))}
      </nav>

      <div className="nox-settings-content">
        <header className="nox-settings-content-head">
          <div><span>إعدادات الحساب / {sections.find((item) => item.id === section)?.title}</span>
            <h3>{sections.find((item) => item.id === section)?.title}</h3></div>
          <span className="nox-settings-saved"><i /> بيانات الحساب</span>
        </header>

        {section === "account" && <article className="nox-settings-card">
          <div className="nox-settings-card-title"><div><h4>الملف الشخصي</h4><p>هذه البيانات تعرّف بك داخل مساحة Nox.</p></div><span>PROFILE</span></div>
          <div className="nox-settings-profile-preview">
            <span className="nox-settings-avatar large">{profile.avatar_url ? <img src={profile.avatar_url} alt="الصورة الشخصية" /> : displayName.slice(0, 1).toUpperCase()}</span>
            <div><strong>{displayName}</strong><small>{email}</small><em>حساب Nox</em></div>
          </div>
          <form className="nox-settings-form" onSubmit={saveProfile}>
            <label><span>الاسم الظاهر</span><input value={nameInput} onChange={(event) => setNameInput(event.target.value)} maxLength={60} placeholder="اكتب الاسم الذي سيظهر في المنصة" /></label>
            <label><span>رابط الصورة الشخصية</span><input dir="ltr" type="url" value={avatarInput} onChange={(event) => setAvatarInput(event.target.value)} maxLength={500} placeholder="https://example.com/avatar.jpg" /><small>رابط صورة مباشر وآمن يبدأ بـ https://</small></label>
            <div className="nox-settings-actions"><button className="nox-settings-primary" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}</button><button className="nox-settings-quiet" type="button" onClick={() => { setNameInput(profile.display_name); setAvatarInput(profile.avatar_url); }}>إعادة ضبط</button></div>
          </form>
          <div className="nox-settings-readonly"><span>البريد الإلكتروني</span><strong dir="ltr">{email}</strong><small>تتم إدارة البريد عبر مزوّد تسجيل الدخول.</small></div>
        </article>}

        {section === "security" && <article className="nox-settings-card">
          <div className="nox-settings-card-title"><div><h4>المصادقة الثنائية</h4><p>أضف طبقة تحقق ثانية عند تسجيل الدخول باستخدام تطبيق يدعم TOTP.</p></div><span>SECURITY</span></div>
          <div className="nox-settings-security-state"><span className={verifiedTotp.length ? "nox-settings-state-icon enabled" : "nox-settings-state-icon"}>{verifiedTotp.length ? "✓" : "!"}</span><div><strong>{verifiedTotp.length ? "حسابك محمي بالمصادقة الثنائية" : "المصادقة الثنائية غير مفعّلة"}</strong><small>{verifiedTotp.length ? "يوجد عامل مصادقة موثّق على الحساب." : "فعّلها لتقليل احتمال الوصول غير المصرّح به."}</small></div><span className={verifiedTotp.length ? "nox-settings-state-label enabled" : "nox-settings-state-label"}>{verifiedTotp.length ? "مفعّلة" : "غير مفعّلة"}</span></div>
          {verifiedTotp.map((factor) => <div className="nox-settings-factor" key={factor.id}><span><b>{factor.friendly_name || "تطبيق المصادقة"}</b><small>عامل تحقق موثّق</small></span><button className="nox-settings-danger" type="button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إيقاف</button></div>)}
          {pendingTotp.map((factor) => <div className="nox-settings-factor" key={factor.id}><span><b>إعداد غير مكتمل</b><small>لم يتم تأكيد هذا العامل</small></span><button className="nox-settings-danger" type="button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إلغاء</button></div>)}
          {!verifiedTotp.length && !setup && <button className="nox-settings-primary" type="button" disabled={mfaBusy} onClick={beginTotp}>{mfaBusy ? "جارٍ التجهيز…" : "إعداد المصادقة الثنائية"}</button>}
          {setup && <div className="nox-settings-totp"><h5>اربط تطبيق المصادقة</h5><p>امسح رمز QR أو أدخل المفتاح يدويًا، ثم اكتب الرمز المكوّن من 6 أرقام.</p><img src={setup.qr} alt="رمز QR لإعداد المصادقة الثنائية" /><code dir="ltr">{setup.secret}</code><form onSubmit={verifyTotp}><label><span>رمز التحقق</span><input dir="ltr" inputMode="numeric" autoComplete="one-time-code" value={verifyCode} onChange={(event) => setVerifyCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" maxLength={6} required /></label><div className="nox-settings-actions"><button className="nox-settings-primary" type="submit" disabled={mfaBusy || verifyCode.length !== 6}>{mfaBusy ? "جارٍ التحقق…" : "تأكيد وتفعيل"}</button><button className="nox-settings-quiet" type="button" onClick={() => setSetup(null)}>إلغاء</button></div></form></div>}
        </article>}

        {section === "appearance" && <article className="nox-settings-card">
          <div className="nox-settings-card-title"><div><h4>مظهر مساحة العمل</h4><p>تعرض المنصة حاليًا واجهة Nox ذات التدرجات الكحلية والزرقاء.</p></div><span>INTERFACE</span></div>
          <div className="nox-settings-theme-preview"><div className="nox-settings-theme-window"><span /><span /><span /><div className="nox-settings-theme-sidebar" /><div className="nox-settings-theme-main"><i /><i /><i /></div></div><div><strong> Nox Navy</strong><small>كحلي داكن · أزرق واضح · تباين مريح</small><em>المظهر الحالي</em></div><b>مفعّل</b></div>
          <p className="nox-settings-hint">خيارات تبديل السمات غير متاحة حاليًا؛ لن يظهر هنا خيار لا يغيّر مظهر المنصة فعليًا.</p>
        </article>}

        {section === "session" && <article className="nox-settings-card">
          <div className="nox-settings-card-title"><div><h4>الجلسة الحالية</h4><p>الحساب الذي تستخدمه على هذا الجهاز.</p></div><span>SESSION</span></div>
          <div className="nox-settings-session"><span className="nox-settings-session-icon">⌁</span><div><strong>جلسة تسجيل الدخول</strong><small dir="ltr">{email}</small><em><i /> متصل الآن</em></div><span className="nox-settings-current">هذا الجهاز</span></div>
          <div className="nox-settings-readonly"><span>طريقة المصادقة</span><strong>مزود تسجيل الدخول المرتبط بحسابك</strong><small>لا تحتفظ Nox بكلمة مرور مستقلة لهذا الحساب.</small></div>
          <button className="nox-settings-danger signout" type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج من هذا الجهاز"}</button>
        </article>}
      </div>
      {notice && <p className="nox-settings-message success" role="status">{notice}</p>}
      {error && <p className="nox-settings-message error" role="alert">{error}</p>}
    </section>
  );
}
