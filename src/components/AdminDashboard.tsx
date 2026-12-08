import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ShieldCheck, RefreshCw, Check, X, Plus, Eye, EyeOff } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language="AR"|"EN";
type Listing={id:number;title:string;status:string;seller_id:string;created_at:string;price:number|null;currency:string|null;unit:string|null};
type Review={id:number;rating:number;comment:string|null;status:string;seller_id:string;created_at:string};
type Report={id:number;target_type:string;target_id:number;reason:string;status:string;created_at:string};
type Service={id:number;title:string;service_type:string;status:string;owner_id:string;governorate:string|null};
type Category={id:number;name_ar:string;name_en:string;slug:string;parent_id:number|null;is_active:boolean;sort_order:number};
type Stone={id:number;category_id:number;name_ar:string;name_en:string|null;slug:string;origin_country:string|null;is_active:boolean;origin_verified:boolean};
type Account={user_id:string;email:string;full_name:string|null;phone:string|null;governorate:string|null;business_name:string|null;is_verified:boolean;created_at:string;roles:string[]};

const copy={AR:{title:"إدارة MADAR",loading:"جارٍ التحقق من الصلاحيات…",denied:"ليس لديك صلاحية دخول لوحة الإدارة.",retry:"إعادة المحاولة",pending:"إعلانات قيد المراجعة",reviews:"التقييمات",reports:"البلاغات",services:"الخدمات",categories:"التصنيفات",stones:"كتالوج الخامات",accounts:"إدارة الحسابات",searchAccounts:"ابحث بالبريد أو الاسم أو الهاتف",grantTrader:"تفعيل حساب تاجر",revokeTrader:"إلغاء صلاحية التاجر",accountCount:"حساب",noAccounts:"لا توجد حسابات.",approve:"اعتماد",reject:"رفض",hide:"إخفاء",show:"إظهار",resolve:"تم الحل",dismiss:"إغلاق البلاغ",addCategory:"إضافة تصنيف",nameAr:"الاسم بالعربية",nameEn:"الاسم بالإنجليزية",slug:"الرابط المختصر",parent:"التصنيف الأب",addStone:"إضافة خامة",stoneAr:"اسم الخامة بالعربية",stoneEn:"اسم الخامة بالإنجليزية",origin:"بلد المنشأ",category:"التصنيف",save:"حفظ",success:"تم الحفظ.",failed:"تعذر تنفيذ العملية.",empty:"لا توجد عناصر.",active:"نشط",inactive:"موقوف"},
EN:{title:"MADAR Admin",loading:"Checking permissions…",denied:"You do not have access to the admin console.",retry:"Retry",pending:"Pending listings",reviews:"Reviews",reports:"Reports",services:"Services",categories:"Categories",stones:"Stone catalog",accounts:"Accounts",searchAccounts:"Search email, name or phone",grantTrader:"Enable trader access",revokeTrader:"Remove trader access",accountCount:"accounts",noAccounts:"No accounts found.",approve:"Approve",reject:"Reject",hide:"Hide",show:"Publish",resolve:"Resolved",dismiss:"Dismiss",addCategory:"Add category",nameAr:"Arabic name",nameEn:"English name",slug:"Slug",parent:"Parent category",addStone:"Add stone type",stoneAr:"Arabic stone name",stoneEn:"English stone name",origin:"Origin country",category:"Category",save:"Save",success:"Saved.",failed:"The operation failed.",empty:"Nothing here yet.",active:"Active",inactive:"Inactive"}};

export default function AdminDashboard({language}:{language:Language}){
 const ar=language==="AR",t=copy[language];const [allowed,setAllowed]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [tab,setTab]=useState<"listings"|"services"|"reviews"|"reports"|"categories"|"stones"|"accounts">("listings");
 const [listings,setListings]=useState<Listing[]>([]),[reviews,setReviews]=useState<Review[]>([]),[reports,setReports]=useState<Report[]>([]),[services,setServices]=useState<Service[]>([]),[categories,setCategories]=useState<Category[]>([]),[stones,setStones]=useState<Stone[]>([]);
 const [category,setCategory]=useState({name_ar:"",name_en:"",slug:"",parent_id:""});
 const [stone,setStone]=useState({category_id:"",name_ar:"",name_en:"",slug:"",origin_country:""});
 const [adminId,setAdminId]=useState("");\n const [accounts,setAccounts]=useState<Account[]>([]);\n const [accountSearch,setAccountSearch]=useState("");

 const load=useCallback(async()=>{
  if(!supabase){setLoading(false);setError(t.failed);return;}setLoading(true);setError("");
  try {
  const {data:{user}}=await supabase.auth.getUser();if(!user){setAllowed(false);setLoading(false);return;}setAdminId(user.id);
  const {data:isAdmin,error:roleError}=await supabase.rpc("hf_is_admin");
  if(roleError||!isAdmin){setAllowed(false);setLoading(false);return;}
  setAllowed(true);
  const [l,r,rep,sv,c,s]=await Promise.all([
   supabase.from("hf_listings").select("id,title,status,seller_id,created_at,price,currency,unit").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_reviews").select("id,rating,comment,status,seller_id,created_at").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_reports").select("id,target_type,target_id,reason,status,created_at").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_services").select("id,title,service_type,status,owner_id,governorate").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_categories").select("id,name_ar,name_en,slug,parent_id,is_active,sort_order").order("sort_order"),
   supabase.from("hf_stone_types").select("id,category_id,name_ar,name_en,slug,origin_country,is_active,origin_verified").order("name_ar")
  ]);
  if(l.error||r.error||rep.error||sv.error||c.error||s.error){setError(t.failed);}else{setListings(l.data??[]);setReviews(r.data??[]);setReports(rep.data??[]);setServices(sv.data??[]);setCategories(c.data??[]);setStones(s.data??[]);}
  } catch (loadError) {
   console.error("MADAR admin loading failed",loadError);
   setAllowed(false);setError(t.failed);
  } finally {
   setLoading(false);
  }
 },[t.failed]);

 useEffect(()=>{void load();},[load]);
 async function loadAccounts(){
  if(!supabase)return;
  setBusy(true);setError("");
  const {data,error:rpcError}=await supabase.rpc("hf_admin_list_accounts");
  setBusy(false);
  if(rpcError){console.error("MADAR account list",rpcError);setError(t.failed);return;}
  setAccounts((data??[]) as Account[]);
 }
 async function setTraderAccess(account:Account,enabled:boolean){
  if(!supabase)return;
  setBusy(true);setError("");setNotice("");
  const {error:rpcError}=await supabase.rpc("hf_admin_set_trader_access",{p_user_id:account.user_id,p_enabled:enabled});
  setBusy(false);
  if(rpcError){console.error("MADAR trader access update",rpcError);setError(t.failed);return;}
  setNotice(t.success);await loadAccounts();
 }
 async function updateRow(table:string,id:number,values:Record<string,unknown>){
  if(!supabase)return;setBusy(true);setError("");setNotice("");
  const {error:e}=await (supabase as any).from(table).update(values).eq("id",id);
  setBusy(false);if(e){setError(t.failed);return;}setNotice(t.success);await load();
 }
 async function addCategory(e:FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);const {error:e2}=await supabase.from("hf_categories").insert({name_ar:category.name_ar.trim(),name_en:category.name_en.trim(),slug:category.slug.trim(),parent_id:category.parent_id?Number(category.parent_id):null,sort_order:categories.length+1,is_active:true});setBusy(false);if(e2){setError(t.failed);return;}setCategory({name_ar:"",name_en:"",slug:"",parent_id:""});setNotice(t.success);await load();}
 async function addStone(e:FormEvent){e.preventDefault();if(!supabase)return;setBusy(true);const {error:e2}=await supabase.from("hf_stone_types").insert({category_id:Number(stone.category_id),name_ar:stone.name_ar.trim(),name_en:stone.name_en.trim()||null,slug:stone.slug.trim(),origin_country:stone.origin_country.trim()||null,is_active:true,origin_verified:false});setBusy(false);if(e2){setError(t.failed);return;}setStone({category_id:"",name_ar:"",name_en:"",slug:"",origin_country:""});setNotice(t.success);await load();}

 if(loading)return <section className="admin-console"><div className="services-state"><RefreshCw className="workspace-spin"/>{t.loading}</div></section>;
 if(!allowed)return <section className="admin-console"><div className="admin-denied"><ShieldCheck size={36}/><h2>{t.title}</h2><p>{t.denied}</p><button onClick={()=>void load()}>{t.retry}</button></div></section>;
 const tabs=[["accounts",t.accounts],["listings",t.pending],["services",t.services],["reviews",t.reviews],["reports",t.reports],["categories",t.categories],["stones",t.stones]] as const;
 return <section className="admin-console" dir={ar?"rtl":"ltr"}>
  <div className="admin-heading"><span className="eyebrow">MADAR / CONTROL CENTER</span><h1>{t.title}</h1><p>{ar?"مراجعة المحتوى وإدارة الكتالوج والبلاغات":"Moderate content and manage the catalog and reports"}</p></div>
  <div className="admin-tabs">{tabs.map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}<span>{id==="listings"?listings.filter(x=>x.status==="pending").length:id==="reviews"?reviews.length:id==="reports"?reports.filter(x=>x.status==="open"||x.status==="reviewing").length:id==="services"?services.length:id==="categories"?categories.length:stones.length}</span></button>)}</div>
  {notice&&<p className="admin-notice" role="status">{notice}</p>}{error&&<p className="admin-error" role="alert">{error}</p>}
  {tab==="accounts"&&<div className="admin-accounts">
   <div className="admin-accounts-toolbar"><input type="search" value={accountSearch} onChange={e=>setAccountSearch(e.target.value)} placeholder={t.searchAccounts}/><button disabled={busy} onClick={()=>void loadAccounts()}><RefreshCw size={15}/>{t.retry}</button><span>{accounts.length} {t.accountCount}</span></div>
   <div className="admin-accounts-list">{accounts.filter(a=>[a.email,a.full_name||"",a.phone||"",a.business_name||""].join(" ").toLowerCase().includes(accountSearch.toLowerCase())).map(a=><article className="admin-account-card" key={a.user_id}>
    <div className="admin-account-main"><div className="admin-account-avatar">{(a.full_name||a.email||"M").slice(0,1).toUpperCase()}</div><div><strong>{a.full_name||a.business_name||"—"}</strong><small>{a.email}</small><small>{a.phone||"—"} · {a.governorate||"—"}</small><small>{ar?"تاريخ التسجيل: ":"Joined: "}{new Date(a.created_at).toLocaleDateString(ar?"ar-EG":"en-GB")}</small></div></div>
    <div className="admin-account-meta"><span className="admin-account-roles">{a.roles.length?a.roles.join(" · "):(ar?"بدون دور":"No role")}</span>{a.business_name&&<small>{a.business_name}</small>}{a.is_verified&&<small>{ar?"حساب موثّق":"Verified"}</small>}</div>
    <div className="admin-actions"><button disabled={busy} className={a.roles.includes("trader")?"danger":""} onClick={()=>void setTraderAccess(a,!a.roles.includes("trader"))}>{a.roles.includes("trader")?t.revokeTrader:t.grantTrader}</button></div>
   </article>)}
   {accounts.length===0&&<p className="services-state">{busy?t.loading:t.noAccounts}</p>}
   </div>
  </div>}
  {tab==="listings"&&<div className="admin-list">{listings.filter(x=>x.status==="pending").map(x=><article key={x.id}><div><strong>{x.title}</strong><small>{x.price===null?"—":String(x.price)+" "+(x.currency||"EGP")+" / "+(x.unit||"")} · {x.seller_id.slice(0,8)}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_listings",x.id,{status:"active"})}><Check size={15}/>{t.approve}</button><button className="danger" disabled={busy} onClick={()=>void updateRow("hf_listings",x.id,{status:"rejected"})}><X size={15}/>{t.reject}</button></div></article>)}{listings.every(x=>x.status!=="pending")&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="services"&&<div className="admin-list">{services.map(x=><article key={x.id}><div><strong>{x.title}</strong><small>{x.service_type} · {x.governorate||"—"} · {x.status}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_services",x.id,{status:x.status==="active"?"hidden":"active"})}>{x.status==="active"?t.hide:t.show}</button></div></article>)}{services.length===0&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="reviews"&&<div className="admin-list">{reviews.map(x=><article key={x.id}><div><strong>{"★".repeat(x.rating)} · {x.comment||"—"}</strong><small>{x.seller_id.slice(0,8)} · {x.status}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_reviews",x.id,{status:x.status==="published"?"hidden":"published",moderated_by:adminId,moderated_at:new Date().toISOString()})}>{x.status==="published"?<EyeOff size={15}/>:<Eye size={15}/ >}{x.status==="published"?t.hide:t.show}</button></div></article>)}{reviews.length===0&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="reports"&&<div className="admin-list">{reports.filter(x=>x.status==="open"||x.status==="reviewing").map(x=><article key={x.id}><div><strong>{x.target_type} #{x.target_id}</strong><p>{x.reason}</p><small>{x.status}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_reports",x.id,{status:"resolved"})}>{t.resolve}</button><button className="danger" disabled={busy} onClick={()=>void updateRow("hf_reports",x.id,{status:"dismissed"})}>{t.dismiss}</button></div></article>)}{reports.every(x=>!["open","reviewing"].includes(x.status))&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="categories"&&<div className="admin-columns"><form className="admin-panel" onSubmit={addCategory}><h3>{t.addCategory}</h3><input required placeholder={t.nameAr} value={category.name_ar} onChange={e=>setCategory(v=>({...v,name_ar:e.target.value}))}/><input required placeholder={t.nameEn} value={category.name_en} onChange={e=>setCategory(v=>({...v,name_en:e.target.value}))}/><input required placeholder={t.slug} value={category.slug} onChange={e=>setCategory(v=>({...v,slug:e.target.value}))}/><select value={category.parent_id} onChange={e=>setCategory(v=>({...v,parent_id:e.target.value}))}><option value="">{t.parent} —</option>{categories.map(c=><option key={c.id} value={c.id}>{ar?c.name_ar:c.name_en}</option>)}</select><button disabled={busy||!category.name_ar.trim()||!category.name_en.trim()||!category.slug.trim()}><Plus size={16}/>{t.save}</button></form><div className="admin-list">{categories.map(c=><article key={c.id}><div><strong>{ar?c.name_ar:c.name_en}</strong><small>{c.slug} · {c.parent_id?"#"+c.parent_id:"—"}</small></div><button onClick={()=>void updateRow("hf_categories",c.id,{is_active:!c.is_active})}>{c.is_active?t.active:t.inactive}</button></article>)}</div></div>}
  {tab==="stones"&&<div className="admin-columns"><form className="admin-panel" onSubmit={addStone}><h3>{t.addStone}</h3><select required value={stone.category_id} onChange={e=>setStone(v=>({...v,category_id:e.target.value}))}><option value="">{t.category}</option>{categories.map(c=><option key={c.id} value={c.id}>{ar?c.name_ar:c.name_en}</option>)}</select><input required placeholder={t.stoneAr} value={stone.name_ar} onChange={e=>setStone(v=>({...v,name_ar:e.target.value}))}/><input placeholder={t.stoneEn} value={stone.name_en} onChange={e=>setStone(v=>({...v,name_en:e.target.value}))}/><input required placeholder={t.slug} value={stone.slug} onChange={e=>setStone(v=>({...v,slug:e.target.value}))}/><input placeholder={t.origin} value={stone.origin_country} onChange={e=>setStone(v=>({...v,origin_country:e.target.value}))}/><button disabled={busy||!stone.category_id||!stone.name_ar.trim()||!stone.slug.trim()}><Plus size={16}/>{t.save}</button></form><div className="admin-list">{stones.map(s=><article key={s.id}><div><strong>{ar?s.name_ar:s.name_en||s.name_ar}</strong><small>{s.origin_country||"—"} · {s.origin_verified?"✓":""}</small></div><button onClick={()=>void updateRow("hf_stone_types",s.id,{is_active:!s.is_active})}>{s.is_active?t.active:t.inactive}</button></article>)}</div></div>}
 </section>;
}
