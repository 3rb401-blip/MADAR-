import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ShieldCheck, RefreshCw, Check, X, Plus, Eye, EyeOff, Trash2, Loader2, Users, Store, BadgeCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language="AR"|"EN";
type Listing={id:number;title:string;status:string;seller_id:string;created_at:string;price:number|null;currency:string|null;unit:string|null};
type Review={id:number;rating:number;comment:string|null;status:string;seller_id:string;created_at:string};
type Report={id:number;target_type:string;target_id:number;reason:string;status:string;created_at:string};
type Account={user_id:string;email:string|null;full_name:string|null;phone:string|null;governorate:string|null;business_name:string|null;is_verified:boolean;created_at:string;roles:string[]};

const copy={AR:{title:"إدارة MADAR",loading:"جارٍ التحقق من الصلاحيات…",denied:"ليس لديك صلاحية دخول لوحة الإدارة.",retry:"إعادة المحاولة",pending:"إعلانات قيد المراجعة",reviews:"التقييمات",reports:"البلاغات",accounts:"الحسابات",searchAccounts:"ابحث بالبريد أو الاسم أو اسم النشاط",enableTrader:"تفعيل التاجر",disableTrader:"إيقاف صفة التاجر",deleteAccount:"حذف الحساب",confirmDeleteTitle:"تأكيد حذف الحساب",confirmDeleteText:"سيتم حذف الحساب نهائيًا مع منتجاته وبياناته المرتبطة به. لا يمكن التراجع عن هذه العملية.",cancel:"إلغاء",deleting:"جارٍ حذف الحساب...",deleted:"تم حذف الحساب بنجاح.",verifyAccount:"توثيق الحساب",unverifyAccount:"إلغاء التوثيق",verified:"موثّق",unverified:"غير موثّق",approve:"اعتماد",reject:"رفض",hide:"إخفاء",show:"إظهار",resolve:"تم الحل",dismiss:"إغلاق البلاغ",nameAr:"الاسم بالعربية",nameEn:"الاسم بالإنجليزية",slug:"الرابط المختصر",save:"حفظ",success:"تم الحفظ.",failed:"تعذر تنفيذ العملية.",empty:"لا توجد عناصر.",active:"نشط",inactive:"موقوف",totalAccounts:"إجمالي الحسابات",tradersCount:"حسابات التجار",verifiedCount:"حسابات موثّقة",refresh:"تحديث البيانات",noMatches:"لا توجد حسابات مطابقة للبحث.",selfProtected:"لا يمكن حذف حساب الإدارة الحالي"},
EN:{title:"MADAR Admin",loading:"Checking permissions…",denied:"You do not have access to the admin console.",retry:"Retry",pending:"Pending listings",reviews:"Reviews",reports:"Reports",accounts:"Accounts",searchAccounts:"Search email, name or business",enableTrader:"Enable trader",disableTrader:"Disable trader access",deleteAccount:"Delete account",confirmDeleteTitle:"Confirm account deletion",confirmDeleteText:"This account, its listings and related data will be permanently deleted. This action cannot be undone.",cancel:"Cancel",deleting:"Deleting account...",deleted:"Account deleted successfully.",verifyAccount:"Verify account",unverifyAccount:"Remove verification",verified:"Verified",unverified:"Not verified",approve:"Approve",reject:"Reject",hide:"Hide",show:"Publish",resolve:"Resolved",dismiss:"Dismiss",nameAr:"Arabic name",nameEn:"English name",slug:"Slug",save:"Save",success:"Saved.",failed:"The operation failed.",empty:"Nothing here yet.",active:"Active",inactive:"Inactive",totalAccounts:"Total accounts",tradersCount:"Trader accounts",verifiedCount:"Verified accounts",refresh:"Refresh data",noMatches:"No accounts match your search.",selfProtected:"The current administrator account cannot be deleted"}};

export default function AdminDashboard({language}:{language:Language}){
 const ar=language==="AR",t=copy[language];const [allowed,setAllowed]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [tab,setTab]=useState<"listings"|"services"|"reviews"|"reports"|"categories"|"stones"|"accounts">("listings");
 const [listings,setListings]=useState<Listing[]>([]),[reviews,setReviews]=useState<Review[]>([]),[reports,setReports]=useState<Report[]>([]),[accounts,setAccounts]=useState<Account[]>([]);
 const [accountSearch,setAccountSearch]=useState("");
 const [accountToDelete,setAccountToDelete]=useState<Account|null>(null);
 const [adminId,setAdminId]=useState("");

 const load=useCallback(async()=>{
  if(!supabase){setLoading(false);setError(t.failed);return;}setLoading(true);setError("");
  try {
  const {data:{user}}=await supabase.auth.getUser();if(!user){setAllowed(false);setLoading(false);return;}setAdminId(user.id);
  const {data:isAdmin,error:roleError}=await supabase.rpc("hf_is_admin");
  if(roleError||!isAdmin){setAllowed(false);setLoading(false);return;}
  setAllowed(true);
  const [l,r,rep,ac]=await Promise.all([
   supabase.from("hf_listings").select("id,title,status,seller_id,created_at,price,currency,unit").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_reviews").select("id,rating,comment,status,seller_id,created_at").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_reports").select("id,target_type,target_id,reason,status,created_at").order("created_at",{ascending:false}).limit(100),
   supabase.rpc("hf_admin_list_accounts")
  ]);
  if(l.error||r.error||rep.error||ac.error){setError(t.failed);}else{setListings(l.data??[]);setReviews(r.data??[]);setReports(rep.data??[]);setAccounts((ac.data??[]) as Account[]);}
  } catch (loadError) {
   console.error("MADAR admin loading failed",loadError);
   setAllowed(false);setError(t.failed);
  } finally {
   setLoading(false);
  }
 },[t.failed]);

 useEffect(()=>{void load();},[load]);
 async function updateRow(table:string,id:number,values:Record<string,unknown>){
  if(!supabase)return;setBusy(true);setError("");setNotice("");
  const {error:e}=await (supabase as any).from(table).update(values).eq("id",id);
  setBusy(false);if(e){setError(t.failed);return;}setNotice(t.success);await load();
 }
 async function toggleTraderAccess(account:Account){if(!supabase)return;setBusy(true);setError("");setNotice("");const {error:e}=await supabase.rpc("hf_admin_set_trader_access",{p_user_id:account.user_id,p_enabled:!account.roles.includes("trader")});setBusy(false);if(e){console.error("MADAR admin trader access",e);setError(t.failed);return;}setNotice(t.success);await load();}
 async function toggleAccountVerification(account:Account){if(!supabase)return;setBusy(true);setError("");setNotice("");const {error:e}=await supabase.rpc("hf_admin_set_account_verification",{p_user_id:account.user_id,p_verified:!account.is_verified});setBusy(false);if(e){console.error("MADAR admin account verification",e);setError(t.failed);return;}setNotice(t.success);await load();}
 async function deleteAccount(account:Account){
  if(!supabase)return;
  setBusy(true);setError("");setNotice("");
  try{
   const {data,error:e}=await supabase.functions.invoke("hf-admin-delete-user",{body:{user_id:account.user_id}});
   if(e||!data?.success){
    let detail=typeof data?.details==="string"?data.details:typeof data?.error==="string"?data.error:"";
    if(!detail&&e){
     try{
      const response=(e as any).context;
      const payload=await response?.clone?.().json?.();
      detail=typeof payload?.details==="string"?payload.details:typeof payload?.error==="string"?payload.error:"";
     }catch{/* Keep the SDK error message as a fallback. */}
    }
    console.error("MADAR admin account deletion",e||data);
    setError(detail||e?.message||t.failed);
    return;
   }
   setAccountToDelete(null);setNotice(t.deleted);
   if(account.email)window.dispatchEvent(new CustomEvent("madar:account-deleted",{detail:{email:account.email}}));
   setAccounts(current=>current.filter(item=>item.user_id!==account.user_id));
   await load();
  }catch(deleteError){
   console.error("MADAR admin account deletion threw",deleteError);
   setError(deleteError instanceof Error?deleteError.message:t.failed);
  }finally{setBusy(false);}
 }

 if(loading)return <section className="admin-console"><div className="services-state"><RefreshCw className="workspace-spin"/>{t.loading}</div></section>;
 if(!allowed)return <section className="admin-console"><div className="admin-denied"><ShieldCheck size={36}/><h2>{t.title}</h2><p>{t.denied}</p><button onClick={()=>void load()}>{t.retry}</button></div></section>;
  const filteredAccounts=accounts.filter(a=>[a.email||"",a.full_name||"",a.business_name||"",a.phone||""].join(" ").toLocaleLowerCase().includes(accountSearch.trim().toLocaleLowerCase()));\n  const tabs=[["listings",t.pending],["reviews",t.reviews],["reports",t.reports],["accounts",t.accounts]] as const;
 return <section className="admin-console" dir={ar?"rtl":"ltr"}>
  <div className="admin-heading"><div><span className="eyebrow">MADAR / CONTROL CENTER</span><h1>{t.title}</h1><p>{ar?"مراجعة المنتجات والتقييمات والبلاغات والحسابات":"Review listings, reviews, reports and accounts"}</p></div><button className="admin-refresh-button" disabled={busy||loading} onClick={()=>void load()}><RefreshCw size={16}/>{t.refresh}</button></div>\n  <div className="admin-overview" aria-label={ar?"ملخص الإدارة":"Admin overview"}><article><span className="admin-overview-icon"><Users size={19}/></span><div><small>{t.totalAccounts}</small><strong>{accounts.length}</strong></div></article><article><span className="admin-overview-icon"><Store size={19}/></span><div><small>{t.tradersCount}</small><strong>{accounts.filter(a=>a.roles.includes("trader")).length}</strong></div></article><article><span className="admin-overview-icon"><BadgeCheck size={19}/></span><div><small>{t.verifiedCount}</small><strong>{accounts.filter(a=>a.is_verified).length}</strong></div></article></div>
  <div className="admin-tabs">{tabs.map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}<span>{id==="listings"?listings.filter(x=>x.status==="pending").length:id==="reviews"?reviews.length:id==="reports"?reports.filter(x=>x.status==="open"||x.status==="reviewing").length:accounts.length}</span></button>)}</div>
  {notice&&<p className="admin-notice" role="status">{notice}</p>}{error&&<p className="admin-error" role="alert">{error}</p>}
  {tab==="accounts"&&<div className="admin-account-panel"><div className="admin-account-toolbar"><div><strong>{t.accounts}</strong><small>{ar?`عرض ${filteredAccounts.length} من ${accounts.length} حساب`:`Showing ${filteredAccounts.length} of ${accounts.length} accounts`}</small></div><div className="admin-panel"><input type="search" value={accountSearch} onChange={e=>setAccountSearch(e.target.value)} placeholder={t.searchAccounts}/></div></div><div className="admin-list">{filteredAccounts.map(a=><article key={a.user_id} className="admin-account-card"><div className="admin-account-details"><strong>{a.business_name||a.full_name||a.email||a.user_id.slice(0,8)}</strong><small>{a.email||"—"} · {a.phone||"—"} · {a.governorate||"—"}</small><small>{a.roles.join(" · ")||"—"} · {new Date(a.created_at).toLocaleDateString(ar?"ar-EG":"en-US")}</small><small className={a.is_verified?"admin-account-verified":"admin-account-unverified"}>{a.is_verified?t.verified:t.unverified}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void toggleAccountVerification(a)}>{a.is_verified?t.unverifyAccount:t.verifyAccount}</button><button disabled={busy} onClick={()=>void toggleTraderAccess(a)}>{a.roles.includes("trader")?t.disableTrader:t.enableTrader}</button><button className="danger" disabled={busy||a.user_id===adminId} title={a.user_id===adminId?t.selfProtected:t.deleteAccount} onClick={()=>setAccountToDelete(a)}><Trash2 size={15}/>{t.deleteAccount}</button></div></article>)}{filteredAccounts.length===0&&<p className="services-state">{accounts.length===0?t.empty:t.noMatches}</p>}</div></div>}
  {tab==="listings"&&<div className="admin-list">{listings.filter(x=>x.status==="pending").map(x=><article key={x.id}><div><strong>{x.title}</strong><small>{x.price===null?"—":String(x.price)+" "+(x.currency||"EGP")+" / "+(x.unit||"")} · {x.seller_id.slice(0,8)}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_listings",x.id,{status:"active"})}><Check size={15}/>{t.approve}</button><button className="danger" disabled={busy} onClick={()=>void updateRow("hf_listings",x.id,{status:"rejected"})}><X size={15}/>{t.reject}</button></div></article>)}{listings.every(x=>x.status!=="pending")&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="reviews"&&<div className="admin-list">{reviews.map(x=><article key={x.id}><div><strong>{"★".repeat(x.rating)} · {x.comment||"—"}</strong><small>{x.seller_id.slice(0,8)} · {x.status}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_reviews",x.id,{status:x.status==="published"?"hidden":"published",moderated_by:adminId,moderated_at:new Date().toISOString()})}>{x.status==="published"?<EyeOff size={15}/>:<Eye size={15}/ >}{x.status==="published"?t.hide:t.show}</button></div></article>)}{reviews.length===0&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="reports"&&<div className="admin-list">{reports.filter(x=>x.status==="open"||x.status==="reviewing").map(x=><article key={x.id}><div><strong>{x.target_type} #{x.target_id}</strong><p>{x.reason}</p><small>{x.status}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_reports",x.id,{status:"resolved"})}>{t.resolve}</button><button className="danger" disabled={busy} onClick={()=>void updateRow("hf_reports",x.id,{status:"dismissed"})}>{t.dismiss}</button></div></article>)}{reports.every(x=>!["open","reviewing"].includes(x.status))&&<p className="services-state">{t.empty}</p>}</div>}
  {accountToDelete&&<div className="madar-confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setAccountToDelete(null);}}><section className="madar-confirm-dialog" role="alertdialog" aria-modal="true" dir={ar?"rtl":"ltr"}><div className="madar-confirm-icon"><Trash2 size={26}/></div><span className="madar-confirm-eyebrow">MADAR / ADMIN</span><h2>{t.confirmDeleteTitle}</h2><p>{t.confirmDeleteText}</p><strong className="madar-confirm-item">{accountToDelete.full_name||accountToDelete.business_name||accountToDelete.email||accountToDelete.user_id}<br/>{accountToDelete.email||""}</strong><div className="madar-confirm-actions"><button className="madar-confirm-cancel" disabled={busy} onClick={()=>setAccountToDelete(null)}>{t.cancel}</button><button className="madar-confirm-delete" disabled={busy} onClick={()=>void deleteAccount(accountToDelete)}>{busy?<Loader2 className="workspace-spin" size={16}/>:<Trash2 size={15}/>}{busy?t.deleting:t.deleteAccount}</button></div></section></div>}
 </section>;
}
