"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = { display_name: string; avatar_url: string };
type Factor = { id: string; friendly_name?: string | null; status: string; factor_type: string };
type TotpSetup = { id: string; qr: string; secret: string };
type Section = "profile" | "security" | "appearance" | "session";

const sectionRows: { id: Section; title: string; description: string; icon: string; group: number }[] = [
  { id: "profile", title: "الحساب", description: "الاسم والصورة والبريد الإلكتروني", icon: "user", group: 0 },
  { id: "profile", title: "مساحة العمل", description: "إعدادات مساحة Nox الحالية", icon: "briefcase", group: 0 },
  { id: "security", title: "الأمان وتسجيل الدخول", description: "المصادقة الثنائية وحماية الحساب", icon: "shield", group: 1 },
  { id: "appearance", title: "عام والمظهر", description: "طريقة عرض مساحة العمل", icon: "settings", group: 1 },
  { id: "session", title: "الجلسة", description: "الحساب المتصل وتسجيل الخروج", icon: "lock", group: 1 },
  { id: "security", title: "السلامة", description: "عناصر حماية الحساب", icon: "safe", group: 1 },
];

function SettingIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    user: "M20 21a8 8 0 0 0-16 0 M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
    briefcase: "M3 7h18v14H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2",
    shield: "M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z M9 12l2 2 4-4",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.8.2l-.2.1h-3.4l-.1-.2a1.7 1.7 0 0 0-1.6-1l-.2.1-2.9-1.7.1-.2a1.7 1.7 0 0 0-.2-1.8l-.1-.2v-3.4l.2-.1a1.7 1.7 0 0 0 1-1.6l-.1-.2 1.7-2.9.2.1a1.7 1.7 0 0 0 1.8-.2l.2-.1h3.4l.1.2a1.7 1.7 0 0 0 1.6 1l.2-.1 2.9 1.7-.1.2a1.7 1.7 0 0 0 .2 1.8l.1.2z",
    lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
    safe: "M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z M8 12h8 M12 8v8",
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name] || paths.settings}/></svg>;
}

export default function SettingsPanel() {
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
  const [activeSection, setActiveSection] = useState<Section | null>(null);
  const [search, setSearch] = useState("");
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
        const next = { display_name: row?.display_name || (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : ""), avatar_url: row?.avatar_url || "" };
        setUserId(user.id); setEmail(user.email || ""); setProfile(next);
        setNameInput(next.display_name); setAvatarInput(next.avatar_url);
        await loadFactors();
      } catch {
        if (active) setError("تعذر تحميل إعدادات الحساب. تحقق من الاتصال ثم أعد المحاولة.");
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [loadFactors, router]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const cleanName = nameInput.trim(); const cleanAvatar = avatarInput.trim();
    if (cleanName.length > 60) { setError("الاسم يجب ألا يتجاوز 60 حرفًا."); setSaving(false); return; }
    if (cleanAvatar && (!/^https:\/\//i.test(cleanAvatar) || cleanAvatar.length > 500)) { setError("رابط الصورة يجب أن يبدأ بـ https:// وألا يتجاوز 500 حرف."); setSaving(false); return; }
    try {
      const { error: updateError } = await getSupabaseBrowserClient().from("profiles").update({ display_name: cleanName || null, avatar_url: cleanAvatar || null }).eq("id", userId);
      if (updateError) throw updateError;
      setProfile({ display_name: cleanName, avatar_url: cleanAvatar }); setNotice("تم حفظ بيانات الملف الشخصي.");
    } catch { setError("لم نتمكن من حفظ الملف الشخصي. تحقق من صلاحيات الحساب وحاول مرة أخرى."); }
    finally { setSaving(false); }
  }

  async function beginTotp() {
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const { data, error: enrollError } = await getSupabaseBrowserClient().auth.mfa.enroll({ factorType: "totp", friendlyName: "Nox Authenticator" });
      if (enrollError) throw enrollError;
      setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret }); setVerifyCode("");
    } catch { setError("تعذر بدء إعداد المصادقة الثنائية. حاول مرة أخرى."); }
    finally { setMfaBusy(false); }
  }

  async function verifyTotp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!setup) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: setup.id });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId: setup.id, challengeId: challenge.id, code: verifyCode.replace(/\s/g, "") });
      if (verifyError) throw verifyError;
      setSetup(null); setVerifyCode(""); await loadFactors(); setNotice("تم تفعيل المصادقة الثنائية بنجاح."); await supabase.auth.refreshSession();
    } catch { setError("رمز التحقق غير صحيح أو انتهت صلاحيته. راجع تطبيق المصادقة وحاول مجددًا."); }
    finally { setMfaBusy(false); }
  }

  async function removeTotp(factorId: string) {
    if (!window.confirm("هل تريد إيقاف المصادقة الثنائية لهذا الحساب؟")) return;
    setMfaBusy(true); setError(""); setNotice("");
    try {
      const { error: removeError } = await getSupabaseBrowserClient().auth.mfa.unenroll({ factorId });
      if (removeError) throw removeError;
      await loadFactors(); setNotice("تم إيقاف عامل المصادقة الثنائية.");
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
  const filteredRows = useMemo(() => sectionRows.filter(row => (row.title + " " + row.description).includes(search.trim())), [search]);

  if (loading) return <div className="settings-loading-screen">جارٍ تحميل الإعدادات…</div>;

  const sectionTitle: Record<Section, string> = { profile: "الحساب", security: "الأمان وتسجيل الدخول", appearance: "عام والمظهر", session: "الجلسة" };
  const openSection = (section: Section) => { setActiveSection(section); setNotice(""); setError(""); };

  return <section className="settings-screen" aria-label="إعدادات Nox">
    <header className="settings-screen-header">
      {activeSection ? <button className="settings-back-button" type="button" onClick={() => {setActiveSection(null);setError("");setNotice("");}} aria-label="العودة إلى الإعدادات">→</button> : <span className="settings-header-spacer"/>}
      <h1>{activeSection ? sectionTitle[activeSection] : "الإعدادات"}</h1>
      <button className="settings-info-button" type="button" title="إعدادات حسابك في Nox" onClick={() => setNotice("تُدار إعدادات الحساب من هذه الصفحة، وتُحفظ التغييرات في حسابك عند تأكيدها.")}>i</button>
    </header>

    {!activeSection ? <>
      <div className="settings-groups">
        <div className="settings-group">
          {filteredRows.filter(row => row.group === 0).map((row, i) => <button type="button" className="settings-list-row" key={row.title} onClick={() => openSection(row.id)}>
            <span className="settings-row-icon"><SettingIcon name={row.icon}/></span><span className="settings-row-copy"><strong>{row.title}</strong><small>{row.id === "profile" ? (row.title === "الحساب" ? (profile.display_name || email || "إدارة بيانات الحساب") : "شخصي") : row.description}</small></span><span className="settings-row-chevron">‹</span>
          </button>)}
          <button type="button" className="settings-list-row settings-upgrade-row" onClick={() => router.push("/upgrade")}><span className="settings-row-icon"><SettingIcon name="safe"/></span><span className="settings-row-copy"><strong>الخطط والترقية</strong><small>استعرض خطط Nox المتاحة</small></span><span className="settings-row-chevron">‹</span></button>
        </div>
        <div className="settings-group">
          {filteredRows.filter(row => row.group === 1).map(row => <button type="button" className="settings-list-row" key={row.title} onClick={() => openSection(row.id)}><span className="settings-row-icon"><SettingIcon name={row.icon}/></span><span className="settings-row-copy"><strong>{row.title}</strong><small>{row.description}</small></span><span className="settings-row-chevron">‹</span></button>)}
          <button type="button" className="settings-list-row" onClick={() => router.push("/usage")}><span className="settings-row-icon"><SettingIcon name="settings"/></span><span className="settings-row-copy"><strong>الاستخدام والحدود</strong><small>متابعة استهلاك خدماتك وحصص الاستخدام</small></span><span className="settings-row-chevron">‹</span></button>
        </div>
      </div>
      <label className="settings-search"><SettingIcon name="search"/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="البحث في الإعدادات"/></label>
    </> : <div className="settings-detail-view">
      {activeSection === "profile" && <article className="settings-card">
        <div className="settings-profile-preview">{profile.avatar_url ? <img src={profile.avatar_url} alt="الصورة الشخصية"/> : <span>{(profile.display_name || email || "N").slice(0,1).toUpperCase()}</span>}<div><strong>{profile.display_name || "مستخدم Nox"}</strong><small>{email}</small></div></div>
        <form className="settings-profile-form" onSubmit={saveProfile}>
          <label className="settings-field"><span>الاسم الظاهر</span><input value={nameInput} onChange={event => setNameInput(event.target.value)} maxLength={60} placeholder="اكتب الاسم الذي سيظهر في المنصة"/></label>
          <label className="settings-field"><span>رابط الصورة الشخصية</span><input dir="ltr" type="url" value={avatarInput} onChange={event => setAvatarInput(event.target.value)} maxLength={500} placeholder="https://example.com/avatar.jpg"/><small>رابط مباشر يبدأ بـ https://</small></label>
          <div className="settings-form-actions"><button className="settings-primary-button" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}</button><button className="settings-secondary-button" type="button" onClick={() => {setNameInput(profile.display_name);setAvatarInput(profile.avatar_url);}}>إلغاء</button></div>
        </form>
      </article>}
      {activeSection === "security" && <article className="settings-card">
        <div className="settings-card-heading"><span className="settings-icon"><SettingIcon name="shield"/></span><div><h2>المصادقة الثنائية</h2><p>استخدم تطبيق مصادقة متوافقًا مع TOTP لحماية حسابك.</p></div></div>
        <div className="settings-security-status"><div><strong>حالة المصادقة</strong><small>{verifiedTotp.length ? "يوجد عامل مصادقة موثّق على الحساب." : "لم يتم توثيق عامل مصادقة ثنائية."}</small></div><span className={verifiedTotp.length ? "settings-status-on" : "settings-status-off"}>{verifiedTotp.length ? "مفعّلة" : "غير مفعّلة"}</span></div>
        {verifiedTotp.map(factor => <div className="settings-factor-row" key={factor.id}><span>{factor.friendly_name || "تطبيق المصادقة"}</span><button type="button" className="settings-danger-button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إيقاف</button></div>)}
        {pendingTotp.map(factor => <div className="settings-factor-row" key={factor.id}><span>إعداد غير مكتمل</span><button type="button" className="settings-danger-button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إلغاء</button></div>)}
        {!verifiedTotp.length && !setup && <button className="settings-primary-button" type="button" disabled={mfaBusy} onClick={beginTotp}>{mfaBusy ? "جارٍ التجهيز…" : "إعداد المصادقة الثنائية"}</button>}
        {setup && <div className="settings-totp-setup"><h3>اربط تطبيق المصادقة</h3><p>امسح QR أو أدخل المفتاح يدويًا، ثم اكتب الرمز المكوّن من 6 أرقام.</p><img src={setup.qr} alt="رمز QR لإعداد المصادقة الثنائية"/><code dir="ltr">{setup.secret}</code><form onSubmit={verifyTotp}><label className="settings-field"><span>رمز التحقق</span><input dir="ltr" inputMode="numeric" autoComplete="one-time-code" value={verifyCode} onChange={event => setVerifyCode(event.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" maxLength={6} required/></label><div className="settings-form-actions"><button className="settings-primary-button" type="submit" disabled={mfaBusy || verifyCode.length !== 6}>{mfaBusy ? "جارٍ التحقق…" : "تأكيد وتفعيل"}</button><button className="settings-secondary-button" type="button" onClick={() => setSetup(null)}>إلغاء</button></div></form></div>}
      </article>}
      {activeSection === "appearance" && <article className="settings-card"><div className="settings-card-heading"><span className="settings-icon"><SettingIcon name="settings"/></span><div><h2>المظهر</h2><p>نمط العرض المستخدم في مساحة العمل.</p></div></div><div className="settings-appearance-choice"><span className="settings-theme-preview"/><div><strong>الوضع الداكن</strong><small>المظهر الحالي لمنصة Nox</small></div><span className="settings-status-on">مفعّل</span></div><p className="settings-security-note">إعدادات السمات الإضافية غير متاحة بعد.</p></article>}
      {activeSection === "session" && <article className="settings-card"><div className="settings-card-heading"><span className="settings-icon"><SettingIcon name="lock"/></span><div><h2>جلسة الحساب</h2><p>الحساب المستخدم حاليًا على هذا الجهاز.</p></div></div><div className="settings-security-status"><div><strong>{email}</strong><small>جلسة تسجيل الدخول الحالية</small></div><span className="settings-status-on">متصل</span></div><button className="settings-danger-button settings-signout" type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}</button></article>}
    </div>}
    {notice && <p className="settings-notice" role="status">{notice}</p>}
    {error && <p className="settings-error" role="alert">{error}</p>}
  </section>;
}
