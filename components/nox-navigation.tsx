import Image from "next/image";
import Link from "next/link";
import noxLogo from "../logo_nox.jpg";

const navigation = [
 {href:"/",label:"الرئيسية",symbol:"▦"},
 {href:"/keys",label:"مفاتيح API",symbol:"⌑"},
 {href:"/models",label:"النماذج والخدمات",symbol:"◈"},
 {href:"/playground",label:"ساحة التجربة",symbol:"⌘"},
 {href:"/usage",label:"الاستخدام والحدود",symbol:"⌁"},
 {href:"/upgrade",label:"الخطط والترقية",symbol:"↖"},
 {href:"/documentation",label:"التوثيق",symbol:"▤"},
 {href:"/status",label:"حالة النظام",symbol:"◉"},
 {href:"/settings",label:"الإعدادات",symbol:"⚙"},
 {href:"/chat",label:"محادثة Nox",symbol:"◌"},
];

export function NoxSidebar({active=""}:{active?:string}) {
 return <>
  <input className="sidebar-toggle portal-sidebar-toggle" type="checkbox" id="portal-sidebar-toggle" aria-label="فتح قائمة الصفحات"/>
  <aside className="sidebar portal-sidebar">
   <label className="sidebar-close" htmlFor="portal-sidebar-toggle" aria-label="إغلاق القائمة">×</label>
   <Link className="brand" href="/" aria-label="Nox الرئيسية"><Image src={noxLogo} alt="Nox" width={105} height={42} priority/><span className="brand-name">Nox<small>منصة API</small></span></Link>
   <nav className="side-nav" aria-label="التنقل بين الصفحات">{navigation.map(item=><Link key={item.href} className={item.href===active?"nav-link active":"nav-link"} href={item.href}><span className="portal-nav-symbol">{item.symbol}</span><span>{item.label}</span>{item.href===active&&<span className="active-dot"/>}</Link>)}</nav>
   <div className="sidebar-bottom"><section className="help-card" aria-label="الدعم والمساعدة"><div className="help-art" aria-hidden="true"><span className="help-orb orb-a"/><span className="help-orb orb-b"/><span className="help-symbol"><span aria-hidden="true">✉</span></span></div><strong>تحتاج إلى مساعدة؟</strong><p>فريق دعم Nox جاهز لمساعدتك والإجابة عن استفساراتك.</p><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><span aria-hidden="true">✉</span> تواصل مع الدعم</a></section></div>
  </aside>
  <label className="sidebar-backdrop" htmlFor="portal-sidebar-toggle" aria-label="إغلاق قائمة الصفحات"/>
 </>;
}

export function NoxHeader({title="منصة Nox API",breadcrumb="Workspace"}:{title?:string;breadcrumb?:string}) {
 return <header className="topbar"><div className="topbar-leading"><label className="sidebar-open" htmlFor="portal-sidebar-toggle" aria-label="فتح القائمة"><span/><span/><span/></label><div className="breadcrumbs"><Link href="/">{breadcrumb}</Link><b>/</b><strong>{title}</strong></div></div><div className="topbar-actions"><span className="environment"><i/> الإنتاج</span><span className="topbar-divider"/><span className="topbar-label">منصة Nox API</span><Link href="/login" className="user-avatar" aria-label="تسجيل الدخول">د</Link></div></header>;
}
