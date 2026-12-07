import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, MapPin, Search, MessageCircle, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type ServiceRow = { id:number; owner_id:string; title:string; service_type:string; description:string|null; governorate:string|null; service_areas:string[]; images:string[]; created_at:string };
type BusinessRow = { user_id:string; business_name:string; city:string|null; governorate:string|null; logo_url:string|null; description:string|null };
type Contact = { business_name:string|null; phone:string|null; whatsapp:string|null };

const text = {
 AR:{title:"الخدمات والصناعة",sub:"اكتشف الورش والمصانع ومقدمي خدمات الأحجار",search:"ابحث عن خدمة أو نشاط",all:"كل الخدمات",empty:"لا توجد خدمات منشورة حاليًا.",loading:"جارٍ تحميل الخدمات…",contact:"تواصل مع مقدم الخدمة",signIn:"سجّل الدخول لعرض بيانات التواصل",error:"تعذر تحميل بيانات التواصل.",types:{fabrication:"تصنيع",cutting:"قص وتقطيع",installation:"تركيب",finishing:"تشطيب",polishing:"جلي وتلميع",restoration:"ترميم",other:"خدمات أخرى"}},
 EN:{title:"Services & Industry",sub:"Discover workshops, factories and stone specialists",search:"Search services or businesses",all:"All services",empty:"No services have been published yet.",loading:"Loading services…",contact:"Contact provider",signIn:"Sign in to reveal contact details",error:"Unable to load contact details.",types:{fabrication:"Fabrication",cutting:"Cutting",installation:"Installation",finishing:"Finishing",polishing:"Polishing",restoration:"Restoration",other:"Other services"}}
};

export default function ServicesDirectory({language,onSignIn}:{language:Language;onSignIn:()=>void}) {
 const ar=language==="AR",t=text[language];
 const [items,setItems]=useState<ServiceRow[]>([]);
 const [businesses,setBusinesses]=useState<Record<string,BusinessRow>>({});
 const [contacts,setContacts]=useState<Record<string,Contact>>({});
 const [busy,setBusy]=useState<Record<string,boolean>>({});
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("all");

 useEffect(()=>{let active=true; (async()=>{
  if(!supabase){setLoading(false);return;}
  const {data,error:e}=await supabase.from("hf_services").select("id,owner_id,title,service_type,description,governorate,service_areas,images,created_at").eq("status","active").order("created_at",{ascending:false});
  if(!active)return;
  if(e){setError(e.message);setLoading(false);return;}
  const rows=(data??[]) as ServiceRow[];setItems(rows);
  const ids=[...new Set(rows.map(x=>x.owner_id))];
  if(ids.length){const {data:profiles}=await supabase.from("hf_business_profiles").select("user_id,business_name,city,governorate,logo_url,description").in("user_id",ids);if(active)setBusinesses(Object.fromEntries((profiles??[]).map((p:BusinessRow)=>[p.user_id,p])));}
  setLoading(false);
 })();return()=>{active=false;};},[]);

 const visible=useMemo(()=>items.filter(x=>(kind==="all"||x.service_type===kind)&&[x.title,x.description||"",x.governorate||"",businesses[x.owner_id]?.business_name||""].join(" ").toLowerCase().includes(query.trim().toLowerCase())),[items,businesses,kind,query]);

 async function reveal(ownerId:string){
  if(!supabase)return;const {data:{user}}=await supabase.auth.getUser();if(!user){onSignIn();return;}
  setBusy(v=>({...v,[ownerId]:true}));setError("");
  const {data,error:e}=await supabase.rpc("hf_get_supplier_contact",{p_seller_id:ownerId});
  setBusy(v=>({...v,[ownerId]:false}));
  if(e||!data?.length){setError(t.error);return;}
  setContacts(v=>({...v,[ownerId]:data[0] as Contact}));
 }

 return <section className="services-directory" dir={ar?"rtl":"ltr"}>
  <div className="services-directory-heading"><span className="eyebrow">MADAR / {ar?"الخدمات والصناعة":"SERVICES & INDUSTRY"}</span><h2>{t.title}</h2><p>{t.sub}</p></div>
  <div className="services-directory-tools"><label className="services-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></label><select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">{t.all}</option>{Object.entries(t.types).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
  {error&&<p role="alert" className="services-error">{error}</p>}
  {loading?<div className="services-state"><RefreshCw className="workspace-spin"/>{t.loading}</div>:visible.length===0?<div className="services-state">{t.empty}</div>:<div className="services-grid">{visible.map(item=>{const business=businesses[item.owner_id];const contact=contacts[item.owner_id];return <article className="service-card" key={item.id}>
   <div className="service-card-icon">{business?.logo_url?<img src={business.logo_url} alt=""/>:<BriefcaseBusiness size={26}/>}</div>
   <div className="service-card-body"><span className="service-type">{t.types[item.service_type as keyof typeof t.types]||item.service_type}</span><h3>{item.title}</h3><p>{item.description||business?.description||""}</p><div className="service-provider">{business?.business_name|| (ar?"مقدم خدمة":"Service provider")}</div><small><MapPin size={14}/>{item.governorate||business?.governorate||"—"}{business?.city?" · "+business.city:""}</small>
   {contact?.whatsapp||contact?.phone?<div className="service-contact-links">{contact.whatsapp&&<a href={"https://wa.me/"+contact.whatsapp.replace(/\D/g,"")} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/> WhatsApp</a>}{contact.phone&&<a href={"tel:"+contact.phone}>{contact.phone}</a>}</div>:<button className="service-contact-button" type="button" disabled={!!busy[item.owner_id]} onClick={()=>void reveal(item.owner_id)}><MessageCircle size={16}/>{busy[item.owner_id]?t.loading:t.contact}</button>}
   </div></article>})}</div>}
 </section>;
}
