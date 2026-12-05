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
  const [theme, setTheme] = useState<"system" | "dark" | "light">("system");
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

  useEffect(() => {
    const saved = window.localStorage.getItem("nox-theme");
    const initial: "system" | "dark" | "light" =
      saved === "dark" || saved === "light" || saved === "system" ? saved : "system";
    setTheme(initial);

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const applyTheme = (preference: "system" | "dark" | "light") => {
      const resolved = preference === "system" ? (media.matches ? "light" : "dark") : preference;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    applyTheme(initial);
    const handleSystemChange = () => {
      if (initial === "system") applyTheme("system");
    };
    media.addEventListener("change", handleSystemChange);
    return () => media.removeEventListener("change", handleSystemChange);
  }, []);

  function changeTheme(next: "system" | "dark" | "light") {
    setTheme(next);
    window.localStorage.setItem("nox-theme", next);
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const resolved = next === "system" ? (prefersLight ? "light" : "dark") : next;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }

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
      <div className="nox-settings-skeleton-title"><i /><i /></div>
      <div className="nox-settings-layout">
        <aside className="nox-settings-nav-skeleton">{sections.map((item) => <i key={item.id} />)}</aside>
        <div className="nox-settings-skeleton-panel"><i /><i /><i /><i /><i /><i /></div>
      </div>
    </section>
  );

  const activeSection = sections.find((item) => item.id === section)!;
  const navGroups = [
    { title: "الحساب", items: [{ id: "account" as Section, title: "الملف الشخصي", detail: "الاسم والصورة والبريد", icon: "account" }] },
    { title: "الحماية", items: [{ id: "security" as Section, title: "الأمان وتسجيل الدخول", detail: "المصادقة الثنائية", icon: "security" }, { id: "session" as Section, title: "الجلسة الحالية", detail: "إدارة اتصالك", icon: "session" }] },
    { title: "التفضيلات", items: [{ id: "appearance" as Section, title: "المظهر", detail: "طريقة عرض المنصة", icon: "appearance" }] },
  ];

  return (
    <section className="nox-settings nox-settings-pro" dir="rtl" aria-label="إعدادات Nox">
      <header className="nox-settings-page-heading">
        <div><span>مساحة العمل</span><h1>الإعدادات</h1><p>إدارة حسابك وتفضيلاتك وإعدادات الأمان.</p></div>
        <div className="nox-settings-heading-account">
          <span className="nox-settings-avatar">{profile.avatar_url ? <img src={profile.avatar_url} alt="" /> : displayName.slice(0, 1).toUpperCase()}</span>
          <span><strong>{displayName}</strong><small>{email}</small></span>
        </div>
      </header>

      <div className="nox-settings-layout">
        <aside className="nox-settings-nav" aria-label="قائمة الإعدادات">
          {navGroups.map((group) => (
            <div className="nox-settings-nav-group" key={group.title}>
              <h2>{group.title}</h2>
              {group.items.map((item) => (
                <button key={item.id} type="button" className={section === item.id ? "nox-settings-nav-item active" : "nox-settings-nav-item"}
                  onClick={() => { setSection(item.id); setError(""); setNotice(""); }}>
                  <span className="nox-settings-nav-icon">
                    {item.id === "account" && <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.4 3.1-5.2 7-5.2s6.3 1.8 7 5.2" /></svg>}
                    {item.id === "security" && <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v2" /></svg>}
                    {item.id === "session" && <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="12" rx="2" /><path d="M8 20h8M12 16.5V20" /></svg>}
                    {item.id === "appearance" && <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" /></svg>}
                  </span>
                  <span><strong>{item.title}</strong><small>{item.detail}</small></span>
                  {section === item.id && <i />}
                </button>
              ))}
            </div>
          ))}
          <div className="nox-settings-nav-footer"><span className="nox-settings-online" /> إعدادات مساحة Nox</div>
        </aside>

        <main className="nox-settings-main">
          <div className="nox-settings-section-heading"><div><span>الإعدادات <b>/</b> {activeSection.title}</span><h2>{activeSection.title}</h2></div></div>

          {section === "account" && <div className="nox-settings-section-body">
            <section className="nox-settings-block">
              <div className="nox-settings-block-heading"><h3>الملف الشخصي</h3><p>المعلومات التي تظهر عند استخدامك لمنصة Nox.</p></div>
              <div className="nox-settings-profile-line">
                <span className="nox-settings-avatar large">{profile.avatar_url ? <img src={profile.avatar_url} alt="الصورة الشخصية" /> : displayName.slice(0, 1).toUpperCase()}</span>
                <span><strong>{displayName}</strong><small>{email}</small></span>
              </div>
              <form className="nox-settings-form nox-settings-form-pro" onSubmit={saveProfile}>
                <label><span>الاسم الظاهر</span><input value={nameInput} onChange={(event) => setNameInput(event.target.value)} maxLength={60} placeholder="اكتب الاسم الذي سيظهر في المنصة" /></label>
                <label><span>رابط الصورة الشخصية</span><input dir="ltr" type="url" value={avatarInput} onChange={(event) => setAvatarInput(event.target.value)} maxLength={500} placeholder="https://example.com/avatar.jpg" /><small>رابط صورة مباشر وآمن يبدأ بـ https://</small></label>
                <div className="nox-settings-actions"><button className="nox-settings-primary" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}</button><button className="nox-settings-quiet" type="button" onClick={() => { setNameInput(profile.display_name); setAvatarInput(profile.avatar_url); }}>إلغاء التغييرات</button></div>
              </form>
            </section>
            <section className="nox-settings-block">
              <div className="nox-settings-block-heading"><h3>عنوان البريد الإلكتروني</h3><p>البريد المرتبط بطريقة تسجيل الدخول الخاصة بك.</p></div>
              <div className="nox-settings-value-row"><div><strong dir="ltr">{email}</strong><small>تتم إدارة البريد عبر مزوّد تسجيل الدخول.</small></div><span>للقراءة فقط</span></div>
            </section>
          </div>}

          {section === "security" && <div className="nox-settings-section-body">
            <section className="nox-settings-block">
              <div className="nox-settings-block-heading"><h3>المصادقة الثنائية</h3><p>استخدم تطبيق مصادقة لإضافة خطوة تحقق عند تسجيل الدخول.</p></div>
              <div className="nox-settings-status-row"><span className={verifiedTotp.length ? "nox-settings-state-icon enabled" : "nox-settings-state-icon"}>{verifiedTotp.length ? "✓" : "!"}</span><div><strong>{verifiedTotp.length ? "المصادقة الثنائية مفعّلة" : "المصادقة الثنائية غير مفعّلة"}</strong><small>{verifiedTotp.length ? "يوجد عامل مصادقة موثّق على الحساب." : "لم تتم إضافة عامل تحقق ثانٍ إلى حسابك."}</small></div><span className={verifiedTotp.length ? "nox-settings-state-label enabled" : "nox-settings-state-label"}>{verifiedTotp.length ? "مفعّلة" : "غير مفعّلة"}</span></div>
              {verifiedTotp.map((factor) => <div className="nox-settings-value-row" key={factor.id}><div><strong>{factor.friendly_name || "تطبيق المصادقة"}</strong><small>عامل تحقق موثّق</small></div><button className="nox-settings-danger" type="button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إيقاف</button></div>)}
              {pendingTotp.map((factor) => <div className="nox-settings-value-row" key={factor.id}><div><strong>إعداد غير مكتمل</strong><small>لم يتم تأكيد هذا العامل</small></div><button className="nox-settings-danger" type="button" disabled={mfaBusy} onClick={() => removeTotp(factor.id)}>إلغاء</button></div>)}
              {!verifiedTotp.length && !setup && <div className="nox-settings-action-row"><p>يمكنك ربط تطبيق مثل Google Authenticator أو أي تطبيق يدعم TOTP.</p><button className="nox-settings-primary" type="button" disabled={mfaBusy} onClick={beginTotp}>{mfaBusy ? "جارٍ التجهيز…" : "إعداد المصادقة الثنائية"}</button></div>}
              {setup && <div className="nox-settings-totp"><h5>ربط تطبيق المصادقة</h5><p>امسح رمز QR أو أدخل المفتاح يدويًا، ثم اكتب الرمز المكوّن من 6 أرقام.</p><img src={setup.qr} alt="رمز QR لإعداد المصادقة الثنائية" /><code dir="ltr">{setup.secret}</code><form onSubmit={verifyTotp}><label><span>رمز التحقق</span><input dir="ltr" inputMode="numeric" autoComplete="one-time-code" value={verifyCode} onChange={(event) => setVerifyCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" maxLength={6} required /></label><div className="nox-settings-actions"><button className="nox-settings-primary" type="submit" disabled={mfaBusy || verifyCode.length !== 6}>{mfaBusy ? "جارٍ التحقق…" : "تأكيد وتفعيل"}</button><button className="nox-settings-quiet" type="button" onClick={() => setSetup(null)}>إلغاء</button></div></form></div>}
            </section>
          </div>}

          {section === "appearance" && <div className="nox-settings-section-body">
            <section className="nox-settings-block">
              <div className="nox-settings-block-heading"><h3>المظهر</h3><p>اختر طريقة عرض منصة Nox على هذا الجهاز.</p></div>
              <div className="nox-settings-theme-options" role="group" aria-label="اختيار المظهر">
                <button type="button" className="nox-settings-theme-option" aria-pressed={theme === "system"} onClick={() => changeTheme("system")}>حسب الجهاز</button>
                <button type="button" className="nox-settings-theme-option" aria-pressed={theme === "dark"} onClick={() => changeTheme("dark")}>داكن</button>
                <button type="button" className="nox-settings-theme-option" aria-pressed={theme === "light"} onClick={() => changeTheme("light")}>فاتح</button>
              </div>
              <p className="nox-settings-theme-description">يتم حفظ اختيارك على هذا الجهاز. وضع «حسب الجهاز» يتبع إعداد المظهر في نظام التشغيل.</p>
            </section>
          </div>}

          {section === "session" && <div className="nox-settings-section-body">
            <section className="nox-settings-block">
              <div className="nox-settings-block-heading"><h3>الجلسة الحالية</h3><p>معلومات الاتصال النشط بهذا الحساب.</p></div>
              <div className="nox-settings-value-row"><div><strong>{email}</strong><small>الحساب المسجل على هذا الجهاز.</small></div><span className="nox-settings-current-choice">نشطة الآن</span></div>
              <div className="nox-settings-value-row"><div><strong>طريقة المصادقة</strong><small>مزود تسجيل الدخول المرتبط بحسابك. لا تحتفظ Nox بكلمة مرور مستقلة.</small></div></div>
              <div className="nox-settings-action-row"><p>سيؤدي تسجيل الخروج إلى إنهاء جلستك الحالية على هذا الجهاز.</p><button className="nox-settings-danger" type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}</button></div>
            </section>
          </div>}
        </main>
      </div>
      {notice && <p className="nox-settings-message success" role="status">{notice}</p>}
      {error && <p className="nox-settings-message error" role="alert">{error}</p>}
    </section>
  );
}
}
