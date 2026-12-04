import Image from "next/image";
import Link from "next/link";
import noxLogo from "../logo_nox.jpg";

const navigation = [
 {href:"/",label:"نظرة عامة",icon:"grid"},
 {href:"/keys",label:"مفاتيح API",icon:"shield"},
 {href:"/models",label:"النماذج والخدمات",icon:"layers"},
 {href:"/playground",label:"ساحة التجربة",icon:"terminal"},
 {href:"/usage",label:"الاستخدام والحدود",icon:"activity"},
 {href:"/upgrade",label:"الخطط والترقية",icon:"zap"},
 {href:"/documentation",label:"التوثيق",icon:"book"},
 {href:"/status",label:"حالة النظام",icon:"check"},
 {href:"/settings",label:"الإعدادات",icon:"lock"},
 {href:"/chat",label:"محادثة Nox",icon:"message"},
] as const;

const iconPaths: Record<(typeof navigation)[number]["icon"], string> = {
 grid:"M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
 shield:"M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z M9 12l2 2 4-4",
 layers:"m12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
 terminal:"M4 4h16v16H4z M7 9l3 3-3 3 M12 15h5",
 activity:"M3 12h4l3-8 4 16 3-8h4",
 zap:"m13 2-3 9h7l-6 11 2-9H6l7-11z",
 book:"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15",
 check:"m5 12 4 4L19 6",
 lock:"M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3",
 message:"M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
};

function NavIcon({name}:{name:(typeof navigation)[number]["icon"]}) {
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[name]}/></svg>;
}

export function NoxSidebar({active="/"}:{active?:string}) {
 return <>
  <input className="sidebar-toggle portal-sidebar-toggle" type="checkbox" id="portal-sidebar-toggle" aria-label="فتح قائمة الصفحات"/>
  <aside className="sidebar portal-sidebar">
   <label className="sidebar-close" htmlFor="portal-sidebar-toggle" aria-label="إغلاق القائمة">×</label>
   <Link className="brand" href="/" aria-label="Nox نظرة عامة"><Image src={noxLogo} alt="Nox" width={105} height={42} priority/><span className="brand-name">Nox<small>منصة API</small></span></Link>
   <nav className="side-nav" aria-label="التنقل بين الصفحات">{navigation.map(item=><Link key={item.href} className={item.href===active?"nav-link active":"nav-link"} href={item.href}><NavIcon name={item.icon}/><span>{item.label}</span>{item.href===active&&<span className="active-dot"/>}</Link>)}</nav>
   <div className="sidebar-bottom"><section className="help-card" aria-label="الدعم والمساعدة"><div className="help-art" aria-hidden="true"><span className="help-orb orb-a"/><span className="help-orb orb-b"/><span className="help-symbol"><NavIcon name="message"/></span></div><strong>تحتاج إلى مساعدة؟</strong><p>فريق دعم Nox جاهز لمساعدتك والإجابة عن استفساراتك.</p><a href="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2" target="_blank" rel="noreferrer"><NavIcon name="message"/> تواصل مع الدعم</a></section></div>
  </aside>
  <label className="sidebar-backdrop" htmlFor="portal-sidebar-toggle" aria-label="إغلاق قائمة الصفحات"/>
 </>;
}

export function NoxHeader({title="منصة Nox API",breadcrumb="Workspace"}:{title?:string;breadcrumb?:string}) {
 return <header className="topbar"><div className="topbar-leading"><label className="sidebar-open" htmlFor="portal-sidebar-toggle" aria-label="فتح القائمة"><span/><span/><span/></label><div className="breadcrumbs"><Link href="/">نظرة عامة</Link><b>/</b><strong>{title}</strong></div></div><div className="topbar-actions"><span className="environment"><i/> الإنتاج</span><span className="topbar-divider"/><span className="topbar-label">منصة Nox API</span><Link href="/login" className="user-avatar" aria-label="تسجيل الدخول">د</Link></div></header>;
}
