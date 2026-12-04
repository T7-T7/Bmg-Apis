import Image from "next/image";
import Link from "next/link";
import noxLogo from "../logo_nox.jpg";

const items = [
  { href: "/", label: "الرئيسية", icon: "⌂" },
  { href: "/models", label: "الخدمات", icon: "▦" },
  { href: "/documentation", label: "التوثيق", icon: "▤" },
  { href: "/status", label: "حالة النظام", icon: "⌁" },
];

function SidebarLinks({ hideLoginCta = false }: { hideLoginCta?: boolean }) {
  return <><nav className="public-side-links" aria-label="التنقل العام">{items.map(item => <Link key={item.href} href={item.href}><span>{item.icon}</span>{item.label}</Link>)}</nav><div className="public-side-bottom"><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><span>◌</span> تواصل مع الدعم</a>{!hideLoginCta && <Link className="public-side-login" href="/login">تسجيل الدخول <span>←</span></Link>}<small>© 2026 Bmg, Inc.</small></div></>;
}

export default function PublicSidebar({ hideLoginCta = false }: { hideLoginCta?: boolean }) {
  return <>
    <aside className="public-sidebar" dir="rtl"><Link href="/" className="public-side-brand"><Image src={noxLogo} alt="Nox" width={43} height={39}/><span><b>Nox</b><small>NEXUS OF XPERIENCE</small></span></Link><SidebarLinks hideLoginCta={hideLoginCta}/></aside>
    <details className="public-mobile-sidebar" dir="rtl"><summary aria-label="فتح قائمة الموقع"><span/><span/><span/></summary><aside><Link href="/" className="public-side-brand"><Image src={noxLogo} alt="Nox" width={43} height={39}/><span><b>Nox</b><small>NEXUS OF XPERIENCE</small></span></Link><SidebarLinks hideLoginCta={hideLoginCta}/></aside></details>
  </>;
}
