import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import noxLogo from "../logo_nox.jpg";

type IconName = "arrow" | "book" | "code" | "layers" | "shield" | "activity" | "key" | "terminal" | "settings" | "message" | "check";
function Icon({name,size=18}:{name:IconName;size?:number}) {
 const paths:Record<IconName,string>={
 arrow:"M5 12h14 M13 6l6 6-6 6",book:"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z M4 5.5v15",
 code:"m8 17-5-5 5-5 M16 7l5 5-5 5 M14 4l-4 16",layers:"m12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5",
 shield:"M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z",activity:"M3 12h4l3-8 4 16 3-8h4",
 key:"M21 2l-2 2m-7.6 7.6a5 5 0 1 1-7.1-7.1 5 5 0 0 1 7.1 7.1ZM14 10l-2 2m2-2 3 3 3-3-3-3",
 terminal:"M4 5h16v14H4z M7 9l3 3-3 3 M12 15h5",settings:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 12h2m12 0h2M12 4v2m0 12v2",
 message:"M4 5h16v11H9l-5 4z",check:"m5 12 4 4L19 6"};
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
const supportUrl="https://chat.whatsapp.com/JvIsngFNWwIEvacsMqKUzX?s=cl&p=a&iam=2";
function Brand(){return <Link href="/" className="nx-brand"><Image src={noxLogo} alt="" width={42} height={42}/><span><b>Nox</b><small>NEXUS OF XPERIENCE</small></span></Link>}

async function getViewer(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return null;
 const jar=await cookies();
 const supabase=createServerClient(url,key,{cookies:{getAll:()=>jar.getAll(),setAll:(items)=>{try{items.forEach(({name,value,options})=>jar.set(name,value,options))}catch{}}}});
 const {data,error}=await supabase.auth.getClaims();
 if(error||!data?.claims)return null;
 const claims=data.claims as Record<string,unknown>;
 const meta=(claims.user_metadata&&typeof claims.user_metadata==="object"?claims.user_metadata:{}) as Record<string,unknown>;
 const name=[meta.full_name,meta.name,claims.name].find(v=>typeof v==="string"&&v.trim());
 return {email:typeof claims.email==="string"?claims.email:"",name:typeof name==="string"?name:"مطورنا"};
}

function PublicHome(){return <main className="nx-public" dir="rtl">
 <header className="nx-header"><Brand/><nav><Link href="/models">الخدمات</Link><Link href="/documentation">التوثيق</Link><Link href="/status">حالة النظام</Link></nav><div><Link className="nx-login" href="/login">تسجيل الدخول</Link><Link className="nx-btn nx-btn-sm" href="/login">ابدأ الآن <Icon name="arrow" size={15}/></Link></div></header>
 <div className="nx-wrap">
  <section className="nx-hero"><div className="nx-hero-copy"><span className="nx-kicker"><i/> بوابة API موحّدة للمطورين</span><h1>كل خدماتك البرمجية،<br/><em>من واجهة واحدة.</em></h1><p>اربط تطبيقك بخدمات Nox عبر واجهة API واحدة. إدارة موحّدة للمصادقة والطلبات والاستخدام، دون بناء تكامل منفصل لكل خدمة.</p><div className="nx-actions"><Link className="nx-btn" href="/login">ابدأ باستخدام Nox <Icon name="arrow" size={16}/></Link><Link className="nx-btn nx-btn-quiet" href="/documentation">اقرأ التوثيق <Icon name="book" size={16}/></Link></div><div className="nx-proof"><span><Icon name="shield" size={15}/> مصادقة بمفتاح API</span><span><Icon name="layers" size={15}/> واجهة موحّدة</span><span><Icon name="activity" size={15}/> متابعة الاستخدام</span></div></div>
   <div className="nx-code-card"><div className="nx-code-head"><span>مثال طلب API</span><small>cURL</small></div><pre dir="ltr"><code>{`curl -X POST https://nox.bmg-inc.web.id/api/v1/ai/chatgpt \\\n  -H "Authorization: Bearer nox_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{
    "message": "Hello from my app"
  }'`}</code></pre><div className="nx-code-foot"><span><Icon name="check" size={13}/> مثال توضيحي</span><Link href="/documentation">تفاصيل الطلب <Icon name="arrow" size={13}/></Link></div></div>
  </section>
  <section className="nx-section"><span className="nx-kicker">لماذا Nox؟</span><h2>طبقة واحدة بين تطبيقك والخدمات.</h2><p className="nx-muted">تتعامل مع بوابة واحدة لإدارة الطلبات والوصول، بينما تتولى Nox تنسيق تنفيذ الخدمة.</p><div className="nx-value-grid"><article><Icon name="key"/><h3>وصول مُدار</h3><p>استخدم مفتاح Nox API للمصادقة على الطلبات الخارجية والتحكم في الوصول.</p></article><article><Icon name="layers"/><h3>تكامل موحّد</h3><p>استدعِ الخدمات عبر واجهات Nox بدل إعداد اتصال مستقل بكل مزوّد.</p></article><article><Icon name="activity"/><h3>متابعة الاستخدام</h3><p>راجع الاستهلاك والحدود وسجل الطلبات من مساحة عملك بعد تسجيل الدخول.</p></article></div></section>
  <section className="nx-section"><span className="nx-kicker">الخدمات</span><h2>استكشف ما هو متاح عبر Nox.</h2><p className="nx-muted">راجع قائمة الخدمات ونقاط النهاية وتفاصيل كل واجهة قبل دمجها.</p><div className="nx-services"><Link href="/models"><b>01</b><strong>خدمات المحادثة والنصوص</strong><small>واجهات نصية عبر Nox</small><Icon name="arrow"/></Link><Link href="/models"><b>02</b><strong>أدوات الصور</strong><small>إنشاء الصور وتعديل المشاهد</small><Icon name="arrow"/></Link><Link href="/models"><b>03</b><strong>تحليل الصور</strong><small>إرسال صورة واستلام وصف نصي</small><Icon name="arrow"/></Link></div><Link className="nx-inline-link" href="/models">عرض دليل الخدمات بالكامل <Icon name="arrow" size={15}/></Link></section>
  <section className="nx-cta"><div><span className="nx-kicker">ابدأ الآن</span><h2>جهّز مفتاحك، واربط أول طلب.</h2><p>أنشئ حسابك للوصول إلى مفاتيح API وساحة التجربة ولوحة الاستخدام.</p></div><Link className="nx-btn" href="/login">إنشاء حساب / تسجيل الدخول <Icon name="arrow" size={16}/></Link></section>
  <footer className="nx-footer"><Brand/><div><Link href="/documentation">التوثيق</Link><Link href="/models">الخدمات</Link><Link href="/status">حالة النظام</Link><a href={supportUrl} target="_blank" rel="noreferrer">الدعم</a></div><span>© 2026 Bmg, Inc.</span></footer>
 </div></main>}

function AccountHome({viewer}:{viewer:{name:string;email:string}}){
 const items=[{href:"/keys",icon:"key" as const,title:"مفاتيح API",desc:"أنشئ مفاتيح الوصول وأدرها"},{href:"/playground",icon:"terminal" as const,title:"ساحة التجربة",desc:"اختبر الخدمات قبل دمجها"},{href:"/usage",icon:"activity" as const,title:"الاستخدام والحدود",desc:"راجع استهلاكك وحدود حسابك"},{href:"/settings",icon:"settings" as const,title:"إعدادات الحساب",desc:"إدارة تفضيلات وأمان الحساب"}];
 return <main className="nx-account" dir="rtl"><header className="nx-account-header"><Brand/><span className="nx-session"><i/> مسجل الدخول <b>{viewer.name.slice(0,1)}</b></span></header><div className="nx-wrap">
 <section className="nx-account-welcome"><div><span className="nx-kicker">مساحة العمل</span><h1>مرحبًا، {viewer.name}</h1><p>هذه نظرة سريعة على حسابك. اختر ما تريد إنجازه للمتابعة.</p>{viewer.email&&<small>{viewer.email}</small>}</div><Link className="nx-btn" href="/keys">إنشاء مفتاح API <Icon name="arrow" size={15}/></Link></section>
 <section className="nx-account-state"><span><Icon name="shield" size={21}/></span><div><b>حسابك متصل</b><p>تم التحقق من جلسة تسجيل الدخول. ستظهر بيانات المفاتيح والاستخدام هنا عند توفرها من خدمات الحساب.</p></div><small><i/> الجلسة صالحة</small></section>
 <section className="nx-section nx-account-links"><span className="nx-kicker">اختصارات</span><h2>إدارة حسابك</h2><div className="nx-account-grid">{items.map(x=><Link href={x.href} key={x.href}><span><Icon name={x.icon}/></span><div><b>{x.title}</b><small>{x.desc}</small></div><Icon name="arrow" size={16}/></Link>)}</div></section>
 <section className="nx-account-bottom"><article><span className="nx-kicker">ابدأ من هنا</span><h2>أنشئ مفتاح API الأول.</h2><p>تحتاج إلى مفتاح صالح عند إرسال طلبات خارجية إلى واجهات Nox. احتفظ به في بيئة آمنة ولا تضعه داخل كود الواجهة العامة.</p><Link className="nx-btn nx-btn-quiet" href="/keys">إدارة مفاتيح API <Icon name="arrow" size={14}/></Link></article><article><span className="nx-kicker">مساعدة</span><h2>هل تحتاج إلى توجيه؟</h2><p>راجع التوثيق لمعرفة تفاصيل الطلبات، أو تواصل مع فريق الدعم.</p><div><Link href="/documentation">فتح التوثيق <Icon name="book" size={14}/></Link><a href={supportUrl} target="_blank" rel="noreferrer">التواصل مع الدعم <Icon name="message" size={14}/></a></div></article></section>
 <footer className="nx-footer"><Brand/><div><Link href="/models">الخدمات</Link><Link href="/documentation">التوثيق</Link><Link href="/status">حالة النظام</Link></div><span>© 2026 Bmg, Inc.</span></footer>
 </div></main>
}
export default async function HomePage(){const viewer=await getViewer();return viewer?<AccountHome viewer={viewer}/>:<PublicHome/>}
