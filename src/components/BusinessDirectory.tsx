import { useCallback,useEffect,useMemo,useState } from "react";
import { Search,Store,MessageCircle,RefreshCw,ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
import { matchesMadarSearch } from "../lib/search";
import MadarImageFallback from "./MadarImageFallback";
type Language="AR"|"EN";
type Trader={id:string;user_id:string;business_name:string;business_type:"trader";description:string|null;city:string|null;governorate:string|null;logo_url:string|null;is_verified:boolean};
type Contact={phone:string|null;whatsapp:string|null;facebook_url:string|null};
export default function BusinessDirectory({language,onSignIn,tradersOnly=false,initialQuery="",onProfile,onMessage}:{language:Language;onSignIn:()=>void;tradersOnly?:boolean;initialQuery?:string;onProfile?:(id:string)=>void;onMessage?:(id:string)=>void}){
 const ar=language==="AR";
 const [sort,setSort]=useState<"name"|"listings"|"rating_high"|"rating_low">("name");
 const [directoryFilter,setDirectoryFilter]=useState<"all"|"verified"|"active">("all");
 const [traders,setTraders]=useState<Trader[]>([]);
 const [listingCounts,setListingCounts]=useState<Record<string,number>>({});
 const [ratings,setRatings]=useState<Record<string,{average:number;count:number}>>({});
 const [contacts,setContacts]=useState<Record<string,Contact>>({});
 const [contactBusy,setContactBusy]=useState<Record<string,boolean>>({});
 const [query,setQuery]=useState(initialQuery);
 const [governorate,setGovernorate]=useState("all");
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const t=ar?{title:"اكتشف التجار والمعارض",sub:"ابحث عن التاجر بالاسم، واستكشف معرضه وموقعه وإعلاناته النشطة قبل التواصل.",search:"اكتب اسم التاجر أو المعرض أو المدينة",all:"كل المحافظات",emptyTraders:"لا توجد معارض منشورة حاليًا.",retry:"إعادة المحاولة",clearFilters:"مسح البحث والفلاتر",listings:"إعلانات نشطة",ratingHigh:"الأعلى تقييمًا",ratingLow:"الأقل تقييمًا",verified:"ملف موثق",contact:"عرض بيانات التواصل",whatsapp:"واتساب",facebook:"صفحة فيسبوك",contactError:"تعذر عرض بيانات التواصل. سجّل الدخول وحاول مرة أخرى.",contactEmpty:"التاجر لم يضف بيانات تواصل بعد.",city:"الموقع",fabrication:"تصنيع",cutting:"قص وتقطيع",installation:"تركيب",finishing:"تشطيب",polishing:"جلي وتلميع",restoration:"ترميم",other:"خدمات أخرى"}:{title:"Find traders & showrooms",sub:"Search a trader by name, explore their showroom, location and active listings before contacting them.",search:"Search trader, showroom or city",all:"All governorates",emptyTraders:"No trader storefronts have been published yet.",retry:"Try again",clearFilters:"Clear search and filters",listings:"Active listings",ratingHigh:"Highest rated",ratingLow:"Lowest rated",verified:"Verified profile",contact:"Reveal contact details",whatsapp:"WhatsApp",facebook:"Facebook page",contactError:"Unable to reveal contact details. Sign in and try again.",contactEmpty:"This trader has not added contact details yet.",city:"Location",fabrication:"Fabrication",cutting:"Cutting",installation:"Installation",finishing:"Finishing",polishing:"Polishing",restoration:"Restoration",other:"Other services"};
 const govs=["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الغربية","المنوفية","الدقهلية","البحيرة","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح"];
 const load=useCallback(async()=>{
  if(!supabase){setError("Database connection unavailable");setLoading(false);return;}
  setLoading(true);setError("");
  try {
  // The public profile is created as soon as a trader role is registered.
  // A business/showroom profile is optional and may be completed later.
  const [p,l]=await Promise.all([
   supabase.from("hf_public_profiles").select("user_id,full_name,avatar_url,bio,city,governorate,account_type,business_name,business_description,business_logo_url,is_verified").eq("account_type","trader"),
   supabase.from("hf_listings").select("seller_id").eq("status","active")
  ]);
  if(p.error||l.error){console.error("MADAR trader directory",p.error,l.error);setError("Unable to load the trader directory");setLoading(false);return;}
  const traderRows:Trader[]=(p.data??[]).map(row=>({id:row.user_id,user_id:row.user_id,business_name:row.business_name?.trim()||row.full_name?.trim()||(ar?"تاجر MADAR":"MADAR Trader"),business_type:"trader",description:row.business_description||row.bio,city:row.city,governorate:row.governorate,logo_url:row.business_logo_url||row.avatar_url,is_verified:Boolean(row.is_verified)}));
  setTraders(traderRows);
  const counts:Record<string,number>={};for(const row of l.data??[]){if(row.seller_id)counts[row.seller_id]=(counts[row.seller_id]??0)+1;}
  setListingCounts(counts);
  const client=supabase;
  const ratingResults=await Promise.all(traderRows.map(async trader=>{const {data,error}=await client.rpc("hf_seller_rating_summary",{p_seller:trader.user_id});if(error){console.warn("MADAR trader rating summary",trader.user_id,error);return [trader.user_id,{average:0,count:0}] as const;}const summary=data?.[0];return [trader.user_id,{average:Number(summary?.avg_rating??0),count:Number(summary?.review_count??0)}] as const;}));
  const ratingMap:Record<string,{average:number;count:number}>={};for(const [id,value] of ratingResults)ratingMap[id]=value;setRatings(ratingMap);
  } catch (loadError) {
   console.error("MADAR trader directory loading failed",loadError);
   setError(ar?"تعذر تحميل دليل التجار. تحقق من الاتصال ثم أعد المحاولة.":"Could not load the trader directory. Check your connection and retry.");
  } finally {
   setLoading(false);
  }
 },[ar]);
 useEffect(()=>{void load();},[load]);
 const visibleTraders=useMemo(()=>{const q=query.trim().toLocaleLowerCase();const rows=traders.filter(x=>(governorate==="all"||x.governorate===governorate)&&(directoryFilter!=="verified"||x.is_verified)&&(directoryFilter!=="active"||(listingCounts[x.user_id]??0)>0)&&(!q||matchesMadarSearch(q,[x.business_name,x.city??"",x.governorate??""].join(" "))));return rows.sort((a,b)=>{if(sort==="listings")return (listingCounts[b.user_id]??0)-(listingCounts[a.user_id]??0);if(sort==="rating_high"||sort==="rating_low"){const ar=ratings[a.user_id]??{average:0,count:0};const br=ratings[b.user_id]??{average:0,count:0};if(!ar.count&&!br.count)return a.business_name.localeCompare(b.business_name,"ar");if(!ar.count)return 1;if(!br.count)return -1;return sort==="rating_high"?br.average-ar.average:ar.average-br.average;}return a.business_name.localeCompare(b.business_name,"ar");});},[traders,governorate,query,sort,listingCounts,ratings,directoryFilter]);
 async function revealContact(userId:string){if(!supabase)return;const {data:{session},error:sessionError}=await supabase.auth.getSession();if(sessionError){console.error("MADAR directory session",sessionError);setError(t.contactError);return;}if(!session){onSignIn();return;}setContactBusy(v=>({...v,[userId]:true}));const {data,error:e}=await supabase.rpc("hf_get_seller_contact",{p_seller:userId});setContactBusy(v=>({...v,[userId]:false}));if(e||!data?.length){console.error("MADAR directory contact",e);setError(t.contactError);return;}setContacts(v=>({...v,[userId]:data[0] as Contact}));}
 const wa=(number:string)=>{const digits=number.replace(/\D/g,"");const international=digits.startsWith("00")?digits.slice(2):digits.startsWith("0")?"20"+digits.slice(1):digits;return international?"https://wa.me/"+international:"";};
 if(loading)return <section className="business-directory" dir={ar?"rtl":"ltr"}><div className="directory-state"><RefreshCw className="workspace-spin"/> {ar?"جارٍ تحميل الدليل…":"Loading directory…"}</div></section>;
 return <section className="business-directory" dir={ar?"rtl":"ltr"} lang={ar?"ar":"en"}>
  <header className="directory-heading"><span>MADAR / {ar?"شبكة القطاع":"INDUSTRY NETWORK"}</span><h1>{t.title}</h1><p>{t.sub}</p></header>
  <div className="trader-directory-intro"><div><strong>{ar?"دليل التجار المعتمد على ملفات الأعمال":"Business-profile trader directory"}</strong><span>{ar?"نتائج من حسابات التجار المنشورة فقط — لا تظهر حسابات المشترين هنا.":"Only published trader business profiles appear here — buyer accounts are excluded."}</span></div><b>{visibleTraders.length} / {traders.length}</b></div>
  
  <div className="directory-quick-filters" role="group" aria-label={ar?"تصفية التجار":"Trader filters"}>
   <button type="button" className={directoryFilter==="all"?"active":""} aria-pressed={directoryFilter==="all"} onClick={()=>setDirectoryFilter("all")}>{ar?"كل التجار":"All traders"} <span>{traders.length}</span></button>
   <button type="button" className={directoryFilter==="verified"?"active":""} aria-pressed={directoryFilter==="verified"} onClick={()=>setDirectoryFilter("verified")}><ShieldCheck size={14}/>{ar?"موثقون":"Verified"} <span>{traders.filter(x=>x.is_verified).length}</span></button>
   <button type="button" className={directoryFilter==="active"?"active":""} aria-pressed={directoryFilter==="active"} onClick={()=>{setDirectoryFilter("active");setSort("listings");}}>{ar?"لديهم إعلانات نشطة":"With active listings"}</button>
  </div>
  <div className="directory-filters"><div><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div><select value={governorate} onChange={e=>setGovernorate(e.target.value)}><option value="all">{t.all}</option>{govs.map(g=><option key={g}>{g}</option>)}</select>
   <select value={sort} onChange={e=>setSort(e.target.value as "name"|"listings"|"rating_high"|"rating_low")} aria-label={ar?"ترتيب النتائج":"Sort results"}><option value="name">{ar?"الاسم: أ إلى ي":"Name: A to Z"}</option><option value="rating_high">{t.ratingHigh}</option><option value="rating_low">{t.ratingLow}</option><option value="listings">{ar?"الأكثر إعلانات":"Most active listings"}</option></select></div>
  {error&&<div className="workspace-error-banner" role="alert">{error}<button onClick={()=>void load()}>{t.retry}</button></div>}
  <div className="directory-grid">{visibleTraders.length===0?<div className="directory-state">{t.emptyTraders}{tradersOnly&&<button className="directory-profile" type="button" onClick={()=>{setQuery("");setGovernorate("all");setSort("name");setDirectoryFilter("all");}}>{t.clearFilters}</button>}</div>:visibleTraders.map(item=><article className="directory-card" key={item.id}>
   <div className="directory-card-top"><MadarImageFallback src={item.logo_url} variant="trader" alt={item.business_name} className="directory-logo" /><div><h3>{item.business_name}</h3><span>{[item.city,item.governorate].filter(Boolean).join("، ")||"—"}</span></div>{item.is_verified&&<ShieldCheck size={18} className="directory-verified" aria-label={t.verified}/>}</div>
   {item.description&&<p>{item.description}</p>}<div className="directory-card-meta"><span>{listingCounts[item.user_id]??0} {t.listings}</span><span aria-label={ar?"متوسط تقييم التاجر":"Trader average rating"}>{(ratings[item.user_id]?.count??0)>0?`★ ${(ratings[item.user_id].average).toFixed(1)} (${ratings[item.user_id].count})`:(ar?"لا توجد تقييمات":"Not yet rated")}</span></div>
   {tradersOnly&&<div className="directory-card-actions"><button className="directory-profile" type="button" onClick={()=>onProfile?.(item.user_id)}>{ar?"عرض ملف التاجر والمعرض":"View trader profile & showroom"}</button><button className="directory-message is-coming-soon" type="button" disabled><MessageCircle size={16}/>{ar?"المحادثات قريبًا":"Messaging soon"}</button></div> }
   {contacts[item.user_id] ? ((contacts[item.user_id].phone || contacts[item.user_id].whatsapp || contacts[item.user_id].facebook_url) ? <div className="directory-contact-details">{contacts[item.user_id].phone ? <a href={"tel:"+(contacts[item.user_id].phone || "").replace(/[^+0-9]/g,"")} dir="ltr">{contacts[item.user_id].phone}</a> : null}{contacts[item.user_id].whatsapp && wa(contacts[item.user_id].whatsapp || "") ? <a href={wa(contacts[item.user_id].whatsapp || "")} target="_blank" rel="noopener noreferrer"><MessageCircle size={15}/>{t.whatsapp}</a> : null}{contacts[item.user_id].facebook_url && /^https?:\/\//i.test(contacts[item.user_id].facebook_url || "") ? <a href={contacts[item.user_id].facebook_url || "#"} target="_blank" rel="noopener noreferrer"><Store size={15}/>{t.facebook}</a> : null}</div> : <small className="directory-contact-empty">{t.contactEmpty}</small>) : <button className="directory-contact" type="button" disabled={contactBusy[item.user_id]} onClick={()=>void revealContact(item.user_id)}><MessageCircle size={16}/>{contactBusy[item.user_id]?(ar?"جارٍ التحميل…":"Loading…"):t.contact}</button>}
  </article>)}</div>
</section>;
}
