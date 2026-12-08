import { useCallback,useEffect,useMemo,useState } from "react";
import { Search,Store,BriefcaseBusiness,MapPin,MessageCircle,RefreshCw,ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
type Language="AR"|"EN";
type Trader={id:number;user_id:string;business_name:string;business_type:string;description:string|null;city:string|null;governorate:string|null;logo_url:string|null;is_verified:boolean};
type Service={id:number;owner_id:string;title:string;service_type:string;description:string|null;governorate:string|null};
type Contact={phone:string|null;whatsapp:string|null};
export default function BusinessDirectory({language,onSignIn,tradersOnly=false,initialQuery="",onProfile}:{language:Language;onSignIn:()=>void;tradersOnly?:boolean;initialQuery?:string;onProfile?:(id:string)=>void}){
 const ar=language==="AR";
 const [tab,setTab]=useState<"traders"|"services">("traders");
 const [sort,setSort]=useState<"name"|"listings">("name");
 const [traders,setTraders]=useState<Trader[]>([]);
 const [services,setServices]=useState<Service[]>([]);
 const [listingCounts,setListingCounts]=useState<Record<string,number>>({});
 const [contacts,setContacts]=useState<Record<string,Contact>>({});
 const [contactBusy,setContactBusy]=useState<Record<string,boolean>>({});
 const [query,setQuery]=useState(initialQuery);
 const [governorate,setGovernorate]=useState("all");
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const t=ar?{title:tradersOnly?"اكتشف التجار والمعارض":"دليل التجار والخدمات",sub:tradersOnly?"ابحث عن التاجر بالاسم، واستكشف معرضه وموقعه وإعلاناته النشطة قبل التواصل.":"اكتشف معارض الأحجار والخدمات المتخصصة وتواصل مباشرة مع أصحابها.",traders:"التجار والمعارض",services:"الخدمات والصناعة",search:tradersOnly?"اكتب اسم التاجر أو المعرض أو المدينة":"ابحث باسم المعرض أو الخدمة أو النشاط",all:"كل المحافظات",emptyTraders:"لا توجد معارض منشورة حاليًا.",emptyServices:"لا توجد خدمات منشورة حاليًا.",retry:"إعادة المحاولة",clearFilters:"مسح البحث والفلاتر",listings:"إعلانات نشطة",verified:"ملف موثق",contact:"عرض بيانات التواصل",whatsapp:"واتساب",contactError:"تعذر عرض بيانات التواصل. سجّل الدخول وحاول مرة أخرى.",city:"الموقع",fabrication:"تصنيع",cutting:"قص وتقطيع",installation:"تركيب",finishing:"تشطيب",polishing:"جلي وتلميع",restoration:"ترميم",other:"خدمات أخرى"}:{title:tradersOnly?"Find traders & showrooms":"Trader & services directory",sub:tradersOnly?"Search a trader by name, explore their showroom, location and active listings before contacting them.":"Discover stone showrooms and specialist services, then contact providers directly.",traders:"Traders & showrooms",services:"Services & fabrication",search:tradersOnly?"Search trader, showroom or city":"Search a showroom, service or business",all:"All governorates",emptyTraders:"No trader storefronts have been published yet.",emptyServices:"No services have been published yet.",retry:"Try again",clearFilters:"Clear search and filters",listings:"Active listings",verified:"Verified profile",contact:"Reveal contact details",whatsapp:"WhatsApp",contactError:"Unable to reveal contact details. Sign in and try again.",city:"Location",fabrication:"Fabrication",cutting:"Cutting",installation:"Installation",finishing:"Finishing",polishing:"Polishing",restoration:"Restoration",other:"Other services"};
 const govs=["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الغربية","المنوفية","الدقهلية","البحيرة","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح"];
 const load=useCallback(async()=>{
  if(!supabase){setError("Database connection unavailable");setLoading(false);return;}
  setLoading(true);setError("");
  const [b,s,l]=await Promise.all([
   supabase.from("hf_business_profiles").select("id,user_id,business_name,business_type,description,city,governorate,logo_url,is_verified").eq("business_type","trader").order("business_name"),
   tradersOnly?Promise.resolve({data:[],error:null}):supabase.from("hf_services").select("id,owner_id,title,service_type,description,governorate").eq("status","active").order("created_at",{ascending:false}),
   supabase.from("hf_listings").select("seller_id").eq("status","active")
  ]);
  if(b.error||s.error||l.error){console.error("MADAR directory",b.error,s.error,l.error);setError("Unable to load the directory");setLoading(false);return;}
  setTraders(b.data??[]);setServices(s.data??[]);
  const counts:Record<string,number>={};for(const row of l.data??[]){if(row.seller_id)counts[row.seller_id]=(counts[row.seller_id]??0)+1;}
  setListingCounts(counts);setLoading(false);
 },[tradersOnly]);
 useEffect(()=>{void load();},[load]);
 const visibleTraders=useMemo(()=>{const q=query.trim().toLocaleLowerCase();const rows=traders.filter(x=>(governorate==="all"||x.governorate===governorate)&&(!q||[x.business_name,x.city??"",x.governorate??""].join(" ").toLocaleLowerCase().includes(q)));return rows.sort((a,b)=>sort==="listings"?(listingCounts[b.user_id]??0)-(listingCounts[a.user_id]??0):a.business_name.localeCompare(b.business_name,"ar"));},[traders,governorate,query,sort,listingCounts]);
 const visibleServices=useMemo(()=>services.filter(x=>(governorate==="all"||x.governorate===governorate)&&[x.title,x.description??"",x.service_type,x.governorate??""].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),[services,governorate,query]);
 async function revealContact(userId:string){if(!supabase)return;const {data:{session},error:sessionError}=await supabase.auth.getSession();if(sessionError){console.error("MADAR directory session",sessionError);setError(t.contactError);return;}if(!session){onSignIn();return;}setContactBusy(v=>({...v,[userId]:true}));const {data,error:e}=await supabase.rpc("hf_get_seller_contact",{p_seller:userId});setContactBusy(v=>({...v,[userId]:false}));if(e||!data?.length){console.error("MADAR directory contact",e);setError(t.contactError);return;}setContacts(v=>({...v,[userId]:data[0] as Contact}));}
 const wa=(number:string)=>"https://wa.me/"+number.replace(/[^0-9]/g,"");
 if(loading)return <section className="business-directory" dir={ar?"rtl":"ltr"}><div className="directory-state"><RefreshCw className="workspace-spin"/> {ar?"جارٍ تحميل الدليل…":"Loading directory…"}</div></section>;
 return <section className="business-directory" dir={ar?"rtl":"ltr"} lang={ar?"ar":"en"}>
  <header className="directory-heading"><span>MADAR / {ar?"شبكة القطاع":"INDUSTRY NETWORK"}</span><h1>{t.title}</h1><p>{t.sub}</p></header>
  {!tradersOnly&&<div className="directory-tabs"><button className={tab==="traders"?"active":""} onClick={()=>setTab("traders")}><Store size={17}/>{t.traders}<b>{traders.length}</b></button><button className={tab==="services"?"active":""} onClick={()=>setTab("services")}><BriefcaseBusiness size={17}/>{t.services}<b>{services.length}</b></button></div>}
  {tradersOnly&&<div className="trader-directory-intro"><div><strong>{ar?"دليل التجار المعتمد على ملفات الأعمال":"Business-profile trader directory"}</strong><span>{ar?"نتائج من حسابات التجار المنشورة فقط — لا تظهر حسابات المشترين هنا.":"Only published trader business profiles appear here — buyer accounts are excluded."}</span></div><b>{visibleTraders.length} / {traders.length}</b></div>}
  
  <div className="directory-filters"><div><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div><select value={governorate} onChange={e=>setGovernorate(e.target.value)}><option value="all">{t.all}</option>{govs.map(g=><option key={g}>{g}</option>)}</select>
   {tradersOnly&&<select value={sort} onChange={e=>setSort(e.target.value as "name"|"listings")} aria-label={ar?"ترتيب النتائج":"Sort results"}><option value="name">{ar?"الاسم: أ إلى ي":"Name: A to Z"}</option><option value="listings">{ar?"الأكثر إعلانات":"Most active listings"}</option></select> }</div>
  {error&&<div className="workspace-error-banner" role="alert">{error}<button onClick={()=>void load()}>{t.retry}</button></div>}
  {tab==="traders"&&<div className="directory-grid">{visibleTraders.length===0?<div className="directory-state">{t.emptyTraders}{tradersOnly&&<button className="directory-profile" type="button" onClick={()=>{setQuery("");setGovernorate("all");setSort("name");}}>{t.clearFilters}</button>}</div>:visibleTraders.map(item=><article className="directory-card" key={item.id}>
   <div className="directory-card-top">{item.logo_url?<img src={item.logo_url} alt="" loading="lazy"/>:<div className="directory-logo"><Store size={27}/></div>}<div><h3>{item.business_name}</h3><span>{[item.city,item.governorate].filter(Boolean).join("، ")||"—"}</span></div>{item.is_verified&&<ShieldCheck size={18} className="directory-verified" aria-label={t.verified}/>}</div>
   {item.description&&<p>{item.description}</p>}<div className="directory-card-meta"><span>{listingCounts[item.user_id]??0} {t.listings}</span></div>
   {tradersOnly&&<button className="directory-profile" type="button" onClick={()=>onProfile?.(item.user_id)}>{ar?"عرض ملف التاجر والمعرض":"View trader profile & showroom"}</button> }
   {contacts[item.user_id]?<div className="directory-contact-details">{contacts[item.user_id].phone&&<span dir="ltr">{contacts[item.user_id].phone}</span>}{contacts[item.user_id].whatsapp&&<a href={wa(contacts[item.user_id].whatsapp!)} target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/>{t.whatsapp}</a>}</div>:<button className="directory-contact" type="button" disabled={contactBusy[item.user_id]} onClick={()=>void revealContact(item.user_id)}><MessageCircle size={16}/>{contactBusy[item.user_id]?(ar?"جارٍ التحميل…":"Loading…"):t.contact}</button>}
  </article>)}</div>}
  {tab==="services"&&<div className="directory-grid">{visibleServices.length===0?<div className="directory-state">{t.emptyServices}</div>:visibleServices.map(item=>{const trader=traders.find(x=>x.user_id===item.owner_id);return <article className="directory-card" key={item.id}><div className="directory-card-top"><div className="directory-logo"><BriefcaseBusiness size={27}/></div><div><h3>{item.title}</h3><span>{trader?.business_name||t.services}</span></div></div><p>{item.description||t.services}</p><div className="directory-card-meta"><span>{t[item.service_type as keyof typeof t]||item.service_type}</span><span><MapPin size={13}/>{item.governorate||"—"}</span></div>{contacts[item.owner_id]?<div className="directory-contact-details">{contacts[item.owner_id].phone&&<span dir="ltr">{contacts[item.owner_id].phone}</span>}{contacts[item.owner_id].whatsapp&&<a href={wa(contacts[item.owner_id].whatsapp!)} target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/>{t.whatsapp}</a>}</div>:<button className="directory-contact" type="button" disabled={contactBusy[item.owner_id]} onClick={()=>void revealContact(item.owner_id)}><MessageCircle size={16}/>{contactBusy[item.owner_id]?(ar?"جارٍ التحميل…":"Loading…"):t.contact}</button>}</article>})}</div>}
 </section>;
}
