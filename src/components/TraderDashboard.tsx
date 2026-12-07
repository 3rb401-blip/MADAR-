import { useCallback, useEffect, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type StoneType = { id: number; name_ar: string; name_en: string | null };
type Listing = {
  id: number; title: string; description: string | null; price: number | null;
  currency: string | null; unit: string | null; quantity: number | null;
  governorate: string | null; finish: string | null; dimensions: string | null;
  image_url: string | null; status: string | null; created_at: string;
};
type Service = { id: number; title: string; service_type: string; governorate: string | null; status: string };

const copy = {
  AR: {
    title: "مساحة التاجر", subtitle: "إدارة معرضك وإعلاناتك وخدماتك من مكان واحد",
    loading: "جارٍ تحميل بيانات حسابك…", denied: "هذه المساحة متاحة لحسابات التجار فقط.",
    setup: "بيانات المعرض", business: "اسم المعرض أو النشاط", city: "المدينة", governorate: "المحافظة",
    description: "نبذة عن نشاطك", saveProfile: "حفظ بيانات المعرض", listing: "إضافة إعلان خامة",
    stone: "نوع الخامة", listingTitle: "عنوان الإعلان", price: "السعر", currency: "العملة",
    unit: "وحدة البيع", quantity: "الكمية المتاحة", finish: "التشطيب", dimensions: "الأبعاد / التخانة",
    image: "رابط صورة الإعلان", details: "الوصف والتفاصيل", publish: "إرسال الإعلان للمراجعة",
    noStones: "لا توجد خامات في الكتالوج بعد. أضف أنواع الخامات من إدارة الكتالوج أولًا.",
    listings: "إعلاناتي", noListings: "لم تضف إعلانات بعد.", pending: "قيد المراجعة", active: "نشط",
    paused: "متوقف", sold: "تم البيع", remove: "حذف", pause: "إيقاف", resume: "إعادة تنشيط",
    services: "إضافة خدمة", serviceTitle: "اسم الخدمة", serviceType: "نوع الخدمة",
    serviceDesc: "وصف الخدمة", addService: "إضافة الخدمة", myServices: "خدماتي",
    save: "حفظ", saved: "تم حفظ البيانات بنجاح.", created: "تم إرسال الإعلان للمراجعة.",
    serviceCreated: "تمت إضافة الخدمة.", failed: "تعذر تنفيذ العملية. تحقق من البيانات والصلاحيات.",
    priceOptional: "اتركه فارغًا إذا كان السعر عند التواصل", imageOptional: "رابط صورة اختياري",
    EGP: "جنيه مصري", USD: "دولار أمريكي", EUR: "يورو",
    units: ["بلوك","لوح","طاولة","م²","متر طولي","قطعة","طن","م³","وحدة أخرى"],
    serviceTypes: [["fabrication","تصنيع"],["cutting","قص وتقطيع"],["installation","تركيب"],["finishing","تشطيب"],["polishing","جلي وتلميع"],["restoration","ترميم"],["other","خدمات أخرى"]],
    typeLabel: "نوع النشاط", inquiry: "استفسارات العملاء", noInquiries: "لا توجد استفسارات حتى الآن.",
    response: "ردك على العميل", sendResponse: "إرسال الرد", logoutHint: "بيانات الإعلانات لا تُنشر إلا بعد مراجعة الإدارة."
  },
  EN: {
    title: "Trader Workspace", subtitle: "Manage your storefront, listings, and services in one place",
    loading: "Loading your account…", denied: "This workspace is available to trader accounts only.",
    setup: "Storefront profile", business: "Store or business name", city: "City", governorate: "Governorate",
    description: "About your business", saveProfile: "Save storefront", listing: "Add a stone listing",
    stone: "Stone type", listingTitle: "Listing title", price: "Price", currency: "Currency",
    unit: "Sale unit", quantity: "Available quantity", finish: "Finish", dimensions: "Dimensions / thickness",
    image: "Listing image URL", details: "Description and details", publish: "Submit listing for review",
    noStones: "No stone types are available yet. Add stone types to the catalog first.",
    listings: "My listings", noListings: "You have not added any listings yet.", pending: "Under review", active: "Active",
    paused: "Paused", sold: "Sold", remove: "Delete", pause: "Pause", resume: "Resume",
    services: "Add a service", serviceTitle: "Service title", serviceType: "Service type",
    serviceDesc: "Service description", addService: "Add service", myServices: "My services",
    save: "Save", saved: "Your details were saved.", created: "Listing submitted for review.",
    serviceCreated: "Service added.", failed: "The operation failed. Check your data and permissions.",
    priceOptional: "Leave blank for price on request", imageOptional: "Image URL (optional)",
    EGP: "Egyptian pound", USD: "US dollar", EUR: "Euro",
    units: ["Block","Slab","Table","m²","Linear meter","Piece","Ton","m³","Other unit"],
    serviceTypes: [["fabrication","Fabrication"],["cutting","Cutting"],["installation","Installation"],["finishing","Finishing"],["polishing","Polishing"],["restoration","Restoration"],["other","Other services"]],
    typeLabel: "Business type", inquiry: "Customer inquiries", noInquiries: "No inquiries yet.",
    response: "Your response", sendResponse: "Send response", logoutHint: "Listings are published only after admin review."
  }
};

const inputStyle: CSSProperties = { width: "100%", minWidth: 0, minHeight: 44, padding: "10px 12px", border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--input)", color: "var(--text)", font: "inherit", boxSizing: "border-box" };
const labelStyle: React.CSSProperties = { display: "grid", gap: 7, color: "var(--text-soft)", fontSize: 13 };

export default function TraderDashboard({ userId, language }: { userId: string; language: Language }) {
  const t = copy[language];
  const ar = language === "AR";
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stones, setStones] = useState<StoneType[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [profile, setProfile] = useState({ business_name: "", city: "", governorate: "", description: "" });
  const [listing, setListing] = useState({ stone_type_id: "", title: "", description: "", price: "", currency: "EGP", unit: "م²", quantity: "", governorate: "", finish: "", dimensions: "", image_url: "" });
  const [service, setService] = useState({ title: "", service_type: "fabrication", description: "", governorate: "" });
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [responses, setResponses] = useState<Record<number,string>>({});

  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const role = await supabase.from("hf_account_roles").select("account_type").eq("user_id", userId).eq("account_type", "trader").maybeSingle();
    if (role.error || !role.data) { setAllowed(false); setLoading(false); return; }
    setAllowed(true);
    const [p,l,s,st,q] = await Promise.all([
      supabase.from("hf_business_profiles").select("business_name,city,governorate,description").eq("user_id",userId).eq("business_type","trader").maybeSingle(),
      supabase.from("hf_listings").select("id,title,description,price,currency,unit,quantity,governorate,finish,dimensions,image_url,status,created_at").eq("seller_id",userId).order("created_at",{ascending:false}),
      supabase.from("hf_services").select("id,title,service_type,governorate,status").eq("owner_id",userId).order("created_at",{ascending:false}),
      supabase.from("hf_stone_types").select("id,name_ar,name_en").eq("is_active",true).order("name_ar"),
      supabase.from("hf_inquiries").select("id,message,status,response,created_at,listing_id,buyer_id").eq("seller_id",userId).order("created_at",{ascending:false})
    ]);
    if (p.data) setProfile({ business_name:p.data.business_name || "", city:p.data.city || "", governorate:p.data.governorate || "", description:p.data.description || "" });
    if (l.data) setListings(l.data as Listing[]);
    if (s.data) setServices(s.data as Service[]);
    if (st.data) setStones(st.data as StoneType[]);
    if (q.data) setInquiries(q.data);
    setLoading(false);
  },[userId]);

  useEffect(() => { void load(); },[load]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setMessage("");
    const { error } = await supabase.from("hf_business_profiles").upsert({ user_id:userId, business_type:"trader", business_name:profile.business_name.trim(), city:profile.city.trim() || null, governorate:profile.governorate.trim() || null, description:profile.description.trim() || null },{ onConflict:"user_id,business_type" });
    setMessage(error ? t.failed : t.saved); setBusy(false);
  }

  async function createListing(e: React.FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setMessage("");
    const { error } = await supabase.from("hf_listings").insert({
      seller_id:userId, stone_type_id:Number(listing.stone_type_id), title:listing.title.trim(),
      description:listing.description.trim() || null, price:listing.price === "" ? null : Number(listing.price),
      currency:listing.currency, unit:listing.unit, quantity:listing.quantity === "" ? null : Number(listing.quantity),
      governorate:listing.governorate.trim() || null, finish:listing.finish.trim() || null,
      dimensions:listing.dimensions.trim() || null, image_url:listing.image_url.trim() || null, status:"pending"
    });
    setMessage(error ? t.failed : t.created);
    if (!error) { setListing({ stone_type_id:"", title:"", description:"", price:"", currency:"EGP", unit:"م²", quantity:"", governorate:"", finish:"", dimensions:"", image_url:"" }); await load(); }
    setBusy(false);
  }

  async function createService(e: React.FormEvent) {
    e.preventDefault(); if (!supabase) return; setBusy(true); setMessage("");
    const { error } = await supabase.from("hf_services").insert({ owner_id:userId, title:service.title.trim(), service_type:service.service_type, description:service.description.trim() || null, governorate:service.governorate.trim() || null, status:"active" });
    setMessage(error ? t.failed : t.serviceCreated);
    if (!error) { setService({title:"",service_type:"fabrication",description:"",governorate:""}); await load(); }
    setBusy(false);
  }

  async function changeListingStatus(item: Listing, status: "paused"|"active") {
    if (!supabase) return; setBusy(true);
    const { error } = await supabase.from("hf_listings").update({status}).eq("id",item.id).eq("seller_id",userId);
    setMessage(error ? t.failed : ""); await load(); setBusy(false);
  }

  async function deleteListing(id:number) {
    if (!supabase || !window.confirm(ar ? "هل تريد حذف الإعلان نهائيًا؟" : "Delete this listing permanently?")) return;
    setBusy(true); const {error}=await supabase.from("hf_listings").delete().eq("id",id).eq("seller_id",userId);
    setMessage(error?t.failed:""); await load(); setBusy(false);
  }

  async function replyToInquiry(id:number) {
    if (!supabase || !responses[id]?.trim()) return; setBusy(true);
    const {error}=await supabase.from("hf_inquiries").update({response:responses[id].trim(),status:"answered",responded_at:new Date().toISOString()}).eq("id",id).eq("seller_id",userId);
    setMessage(error?t.failed:""); await load(); setBusy(false);
  }

  if (loading) return <section className="stone-catalog"><div className="catalog-status">{t.loading}</div></section>;
  if (!allowed) return <section className="stone-catalog"><div className="catalog-heading"><h2>{t.title}</h2><p>{t.denied}</p></div></section>;

  const field = (label:string, value:string, onChange:(v:string)=>void, placeholder="", type="text") => <label style={labelStyle}>{label}<input style={inputStyle} type={type} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)} /></label>;
  const select = (label:string,value:string,onChange:(v:string)=>void,options:{value:string;label:string}[]) => <label style={labelStyle}>{label}<select style={inputStyle} value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
  const panel:React.CSSProperties = { background:"var(--surface)", border:"1px solid var(--border)", borderRadius:14, padding:22, marginBottom:22 };
  const grid:React.CSSProperties = { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:14 };
  const button:React.CSSProperties = { border:0, borderRadius:8, padding:"11px 16px", background:"var(--gold)", color:"#17130c", fontWeight:800, cursor:"pointer", font:"inherit" };

  return <section className="stone-catalog" dir={ar?"rtl":"ltr"}>
    <div className="catalog-heading"><span className="catalog-eyebrow">MADAR / TRADER</span><h2>{t.title}</h2><p>{t.subtitle}</p></div>
    {message && <p role="status" style={{textAlign:"center",color:"var(--gold-light)",marginBottom:18}}>{message}</p>}
    <form onSubmit={saveProfile} style={panel}>
      <h3 style={{marginTop:0,color:"var(--gold-light)"}}>{t.setup}</h3>
      <div style={grid}>
        {field(t.business,profile.business_name,v=>setProfile(p=>({...p,business_name:v})))}
        {field(t.city,profile.city,v=>setProfile(p=>({...p,city:v})))}
        {field(t.governorate,profile.governorate,v=>setProfile(p=>({...p,governorate:v})))}
      </div>
      <label style={{...labelStyle,marginTop:14}}>{t.description}<textarea style={{...inputStyle,minHeight:90}} value={profile.description} onChange={e=>setProfile(p=>({...p,description:e.target.value}))}/></label>
      <button style={{...button,marginTop:15}} disabled={busy||!profile.business_name.trim()}>{t.saveProfile}</button>
    </form>
    <form onSubmit={createListing} style={panel}>
      <h3 style={{marginTop:0,color:"var(--gold-light)"}}>{t.listing}</h3>
      {stones.length===0 ? <p>{t.noStones}</p> : <>
        <div style={grid}>
          {select(t.stone,listing.stone_type_id,v=>setListing(p=>({...p,stone_type_id:v})),stones.map(s=>({value:String(s.id),label:ar?s.name_ar:(s.name_en||s.name_ar)})))}
          {field(t.listingTitle,listing.title,v=>setListing(p=>({...p,title:v})))}
          {field(t.price,listing.price,v=>setListing(p=>({...p,price:v})),"","number")}
          {select(t.currency,listing.currency,v=>setListing(p=>({...p,currency:v})),["EGP","USD","EUR"].map(x=>({value:x,label:x})))}
          {select(t.unit,listing.unit,v=>setListing(p=>({...p,unit:v})),t.units.map(x=>({value:x,label:x})))}
          {field(t.quantity,listing.quantity,v=>setListing(p=>({...p,quantity:v})),"","number")}
          {field(t.governorate,listing.governorate,v=>setListing(p=>({...p,governorate:v})))}
          {field(t.finish,listing.finish,v=>setListing(p=>({...p,finish:v})))}
          {field(t.dimensions,listing.dimensions,v=>setListing(p=>({...p,dimensions:v})))}
          {field(t.image,listing.image_url,v=>setListing(p=>({...p,image_url:v})),t.imageOptional,"url")}
        </div>
        <label style={{...labelStyle,marginTop:14}}>{t.details}<textarea style={{...inputStyle,minHeight:90}} value={listing.description} onChange={e=>setListing(p=>({...p,description:e.target.value}))}/></label>
        <p style={{color:"var(--muted)",fontSize:12}}>{t.priceOptional} · {t.logoutHint}</p>
        <button style={button} disabled={busy||!listing.stone_type_id||listing.title.trim().length<3}>{t.publish}</button>
      </>}
    </form>
    <div style={panel}>
      <h3 style={{marginTop:0,color:"var(--gold-light)"}}>{t.listings}</h3>
      {listings.length===0?<p>{t.noListings}</p>:<div style={{display:"grid",gap:12}}>{listings.map(item=><article key={item.id} style={{display:"flex",gap:14,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",padding:"12px 0",borderBottom:"1px solid var(--border)"}}>
        <div style={{minWidth:180,flex:1}}><strong>{item.title}</strong><div style={{color:"var(--muted)",fontSize:12,marginTop:5}}>{item.price===null?(ar?"السعر عند التواصل":"Price on request"):`${Number(item.price).toLocaleString(ar?"ar-EG":"en-US")} ${item.currency||"EGP"} / ${item.unit||""}`} · {item.quantity??"—"} {item.unit||""}</div></div>
        <span style={{fontSize:12,color:"var(--gold-light)"}}>{item.status==="pending"?t.pending:item.status==="active"?t.active:item.status==="paused"?t.paused:t.sold}</span>
        <div style={{display:"flex",gap:8}}>{item.status==="active"&&<button style={button} type="button" disabled={busy} onClick={()=>void changeListingStatus(item,"paused")}>{t.pause}</button>}{item.status==="paused"&&<button style={button} type="button" disabled={busy} onClick={()=>void changeListingStatus(item,"active")}>{t.resume}</button>}<button style={{...button,background:"transparent",border:"1px solid var(--border-strong)",color:"var(--text)"}} type="button" disabled={busy} onClick={()=>void deleteListing(item.id)}>{t.remove}</button></div>
      </article>)}</div>}
    </div>
    <form onSubmit={createService} style={panel}>
      <h3 style={{marginTop:0,color:"var(--gold-light)"}}>{t.services}</h3><div style={grid}>
        {field(t.serviceTitle,service.title,v=>setService(p=>({...p,title:v})))}
        {select(t.serviceType,service.service_type,v=>setService(p=>({...p,service_type:v})),t.serviceTypes.map(([value,label])=>({value,label})))}
        {field(t.governorate,service.governorate,v=>setService(p=>({...p,governorate:v})))}
      </div>
      <label style={{...labelStyle,marginTop:14}}>{t.serviceDesc}<textarea style={{...inputStyle,minHeight:80}} value={service.description} onChange={e=>setService(p=>({...p,description:e.target.value}))}/></label>
      <button style={{...button,marginTop:14}} disabled={busy||service.title.trim().length<3}>{t.addService}</button>
      <h3 style={{color:"var(--gold-light)",marginTop:25}}>{t.myServices}</h3>
      {services.length===0?<p>{t.noListings}</p>:services.map(s=><p key={s.id}>{s.title} · {s.governorate||"—"}</p>)}
    </form>
    <div style={panel}>
      <h3 style={{marginTop:0,color:"var(--gold-light)"}}>{t.inquiry}</h3>
      {inquiries.length===0?<p>{t.noInquiries}</p>:inquiries.map(q=><article key={q.id} style={{padding:"12px 0",borderBottom:"1px solid var(--border)"}}>
        <p>{q.message}</p><small>{q.status}</small><div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}><input style={{...inputStyle,flex:1}} value={responses[q.id]??q.response??""} onChange={e=>setResponses(p=>({...p,[q.id]:e.target.value}))} placeholder={t.response}/><button type="button" style={button} disabled={busy||!(responses[q.id]??"").trim()} onClick={()=>void replyToInquiry(q.id)}>{t.sendResponse}</button></div>
      </article>)}
    </div>
  </section>;
}
