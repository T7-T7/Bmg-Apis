import Link from "next/link";

function Arrow() {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function PublicSidebar() {
  return (
    <aside className="public-sidebar" aria-label="التنقل العام">
      <div className="sidebar-heading">التنقل</div>
      <nav className="sidebar-nav">
        <Link className="sidebar-link" href="/"><span className="sidebar-icon">⌂</span>الرئيسية</Link>
        <Link className="sidebar-link" href="/docs.md"><span className="sidebar-icon">≡</span>التوثيق</Link>
        <Link className="sidebar-link" href="/api/openapi.json"><span className="sidebar-icon">⌁</span>مرجع API</Link>
        <Link className="sidebar-link" href="/login"><span className="sidebar-icon">↪</span>تسجيل الدخول</Link>
      </nav>
      <div className="sidebar-support">
        <span className="support-status" />
        <span><strong>تحتاج مساعدة؟</strong><small>تواصل مع فريق الدعم</small></span>
        <a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer" aria-label="مجتمع الدعم"><Arrow /></a>
      </div>
    </aside>
  );
}
