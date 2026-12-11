import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ShieldCheck, RefreshCw, Check, Eye, EyeOff, Trash2, Loader2, Users, Store, BadgeCheck, Pencil, Package, Megaphone } from "lucide-react";
import { supabase } from "../lib/supabase";
import AdminListingsPanel from "./AdminListingsPanel";

type Language="AR"|"EN";
type Listing={id:number;title:string;status:string;seller_id:string;created_at:string;price:number|string|null;currency:string|null;unit:string|null;quantity?:number|string|null;image_url?:string|null;description?:string|null;finish?:string|null};
type Review={id:number;rating:number;comment:string|null;status:string;seller_id:string;created_at:string};
type Advertisement={id:string;title:string;image_url:string;target_url:string;placement:string;starts_at:string|null;ends_at:string|null;is_active:boolean;created_by:string;created_at:string};
type Account={user_id:string;email:string|null;full_name:string|null;phone:string|null;governorate:string|null;business_name:string|null;is_verified:boolean;created_at:string;roles:string[];city?:string|null;bio?:string|null;website?:string|null;business_description?:string|null;business_type?:string|null;factory_name?:string|null;country?:string|null};

const copy={AR:{title:"إدارة MADAR",loading:"جارٍ التحقق من الصلاحيات…",denied:"ليس لديك صلاحية دخول لوحة الإدارة.",retry:"إعادة المحاولة",pending:"إدارة المنتجات والإعلانات",reviews:"التقييمات",ads:"إدارة مربع الإعلانات",accounts:"الحسابات",searchAccounts:"ابحث بالبريد أو الاسم أو اسم النشاط",enableTrader:"تفعيل التاجر",disableTrader:"إيقاف صفة التاجر",deleteAccount:"حذف الحساب",confirmDeleteTitle:"تأكيد حذف الحساب",confirmDeleteText:"سيتم حذف الحساب نهائيًا مع منتجاته وبياناته المرتبطة به. لا يمكن التراجع عن هذه العملية.",cancel:"إلغاء",deleteReview:"حذف التقييم",confirmDeleteReview:"تأكيد حذف التقييم",confirmDeleteReviewText:"سيتم حذف التقييم نهائيًا ولن يظهر للمستخدمين مرة أخرى. لا يمكن التراجع عن هذا الإجراء.",deletingReview:"جارٍ حذف التقييم...",reviewDeleted:"تم حذف التقييم بنجاح.",deleting:"جارٍ حذف الحساب...",deleted:"تم حذف الحساب بنجاح.",verifyAccount:"توثيق الحساب",unverifyAccount:"إلغاء التوثيق",verified:"موثّق",unverified:"غير موثّق",approve:"اعتماد",reject:"رفض",hide:"إخفاء",show:"إظهار",resolve:"تم الحل",dismiss:"إغلاق البلاغ",nameAr:"الاسم بالعربية",nameEn:"الاسم بالإنجليزية",slug:"الرابط المختصر",save:"حفظ",success:"تم الحفظ.",failed:"تعذر تنفيذ العملية.",empty:"لا توجد عناصر.",active:"نشط",inactive:"موقوف",totalAccounts:"إجمالي الحسابات",tradersCount:"حسابات التجار",verifiedCount:"حسابات موثّقة",pendingListings:"إعلانات قيد المراجعة",activeAds:"الإعلانات النشطة",adTitle:"عنوان الإعلان",adImage:"رابط صورة الإعلان",adTarget:"رابط الوجهة",adStart:"بداية العرض",adEnd:"نهاية العرض",adActive:"تفعيل الإعلان",addAd:"إضافة إعلان",editAd:"تعديل الإعلان",deleteAd:"حذف الإعلان",noAds:"لا توجد إعلانات مضافة حتى الآن.",saveAd:"حفظ الإعلان",cancel:"إلغاء",refresh:"تحديث البيانات",noMatches:"لا توجد حسابات مطابقة للبحث.",selfProtected:"لا يمكن حذف حساب الإدارة الحالي",makeAdmin:"تعيين كمدير",removeAdmin:"إلغاء صفة المدير",editAccount:"تعديل الحساب",editTitle:"تعديل بيانات الحساب",emailReadonly:"البريد الإلكتروني لا يتغير من هنا",fullName:"الاسم",phone:"رقم الهاتف",city:"المدينة",governorate:"المحافظة",bio:"نبذة الحساب",website:"الموقع الإلكتروني",businessName:"اسم النشاط",businessDescription:"وصف النشاط",businessType:"نوع النشاط",factoryName:"اسم المصنع",country:"الدولة"},
EN:{title:"MADAR Admin",loading:"Checking permissions…",denied:"You do not have access to the admin console.",retry:"Retry",pending:"Products & listings",reviews:"Reviews",ads:"Ad space",accounts:"Accounts",searchAccounts:"Search email, name or business",enableTrader:"Enable trader",disableTrader:"Disable trader access",deleteAccount:"Delete account",confirmDeleteTitle:"Confirm account deletion",confirmDeleteText:"This account, its listings and related data will be permanently deleted. This action cannot be undone.",cancel:"Cancel",deleteReview:"Delete review",confirmDeleteReview:"Confirm review deletion",confirmDeleteReviewText:"This review will be permanently deleted and will no longer be visible. This action cannot be undone.",deletingReview:"Deleting review...",reviewDeleted:"Review deleted successfully.",deleting:"Deleting account...",deleted:"Account deleted successfully.",verifyAccount:"Verify account",unverifyAccount:"Remove verification",verified:"Verified",unverified:"Not verified",approve:"Approve",reject:"Reject",hide:"Hide",show:"Publish",resolve:"Resolved",dismiss:"Dismiss",nameAr:"Arabic name",nameEn:"English name",slug:"Slug",save:"Save",success:"Saved.",failed:"The operation failed.",empty:"Nothing here yet.",active:"Active",inactive:"Inactive",totalAccounts:"Total accounts",tradersCount:"Trader accounts",verifiedCount:"Verified accounts",pendingListings:"Pending listings",activeAds:"Active ads",adTitle:"Ad title",adImage:"Image URL",adTarget:"Destination URL",adStart:"Starts at",adEnd:"Ends at",adActive:"Enable ad",addAd:"Add advertisement",editAd:"Edit advertisement",deleteAd:"Delete advertisement",noAds:"No advertisements have been added yet.",saveAd:"Save advertisement",cancel:"Cancel",refresh:"Refresh data",noMatches:"No accounts match your search.",selfProtected:"The current administrator account cannot be deleted",makeAdmin:"Make administrator",removeAdmin:"Remove administrator",editAccount:"Edit account",editTitle:"Edit account details",emailReadonly:"Email cannot be changed here",fullName:"Name",phone:"Phone",city:"City",governorate:"Governorate",bio:"Account bio",website:"Website",businessName:"Business name",businessDescription:"Business description",businessType:"Business type",factoryName:"Factory name",country:"Country"}};

export default function AdminDashboard({language}:{language:Language}){
 const ar=language==="AR",t=copy[language];const [allowed,setAllowed]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [tab,setTab]=useState<"listings"|"reviews"|"ads"|"accounts">("listings");
 const [listings,setListings]=useState<Listing[]>([]),[reviews,setReviews]=useState<Review[]>([]),[ads,setAds]=useState<Advertisement[]>([]),[accounts,setAccounts]=useState<Account[]>([]);
 const [accountSearch,setAccountSearch]=useState("");
 const [accountToDelete,setAccountToDelete]=useState<Account|null>(null);
 const [reviewToDelete,setReviewToDelete]=useState<Review|null>(null);
 const [accountToEdit,setAccountToEdit]=useState<Account|null>(null);
 const [accountDraft,setAccountDraft]=useState({full_name:"",phone:"",governorate:"",city:"",bio:"",website:"",business_name:"",business_description:"",business_type:"",factory_name:"",country:""});
 const [adminId,setAdminId]=useState("");const [isSuperAdmin,setIsSuperAdmin]=useState(false);\n const [adEditing,setAdEditing]=useState<string|null>(null);const [adDraft,setAdDraft]=useState({title:"",image_url:"",target_url:"",starts_at:"",ends_at:"",is_active:true});

 const load=useCallback(async()=>{
  if(!supabase){setLoading(false);setError(t.failed);return;}setLoading(true);setError("");
  try {
  const {data:{user}}=await supabase.auth.getUser();if(!user){setAllowed(false);setLoading(false);return;}setAdminId(user.id);
  const {data:superAdmin}=await supabase.rpc("hf_is_super_admin");setIsSuperAdmin(Boolean(superAdmin));
  const {data:isAdmin,error:roleError}=await supabase.rpc("hf_is_admin");
  if(roleError||!isAdmin){setAllowed(false);setLoading(false);return;}
  setAllowed(true);
  const [l,r,ad,ac]=await Promise.all([
   supabase.from("hf_listings").select("*").order("created_at",{ascending:false}).limit(500),
   supabase.from("hf_reviews").select("id,rating,comment,status,seller_id,created_at").order("created_at",{ascending:false}).limit(100),
   supabase.from("hf_advertisements").select("*").eq("placement","home_featured").order("created_at",{ascending:false}),
   supabase.rpc("hf_admin_list_accounts")
  ]);
  if(l.error||r.error||ad.error||ac.error){setError(t.failed);}else{setListings(l.data??[]);setReviews(r.data??[]);setAds((ad.data??[]) as Advertisement[]);setAccounts((ac.data??[]) as Account[]);}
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
 async function deleteReview(review:Review){
  if(!supabase)return;setBusy(true);setError("");setNotice("");
  try{
   const {data,error:e}=await supabase.from("hf_reviews").delete().eq("id",review.id).select("id").maybeSingle();
   if(e||!data){console.error("MADAR admin review deletion",e);setError(e?.message||t.failed);return;}
   setReviewToDelete(null);setReviews(current=>current.filter(item=>item.id!==review.id));setNotice(t.reviewDeleted);
  }catch(deleteError){console.error("MADAR admin review deletion failed",deleteError);setError(deleteError instanceof Error?deleteError.message:t.failed);}
  finally{setBusy(false);}
 }

 async function toggleTraderAccess(account:Account){if(!supabase)return;setBusy(true);setError("");setNotice("");const {error:e}=await supabase.rpc("hf_admin_set_trader_access",{p_user_id:account.user_id,p_enabled:!account.roles.includes("trader")});setBusy(false);if(e){console.error("MADAR admin trader access",e);setError(t.failed);return;}setNotice(t.success);await load();}
 async function toggleAccountVerification(account:Account){if(!supabase)return;setBusy(true);setError("");setNotice("");const {error:e}=await supabase.rpc("hf_admin_set_account_verification",{p_user_id:account.user_id,p_verified:!account.is_verified});setBusy(false);if(e){console.error("MADAR admin account verification",e);setError(t.failed);return;}setNotice(t.success);await load();}
 async function toggleAdminAccess(account:Account){if(!supabase||!isSuperAdmin)return;setBusy(true);setError("");setNotice("");const {error:e}=await supabase.rpc("hf_admin_set_admin",{p_user_id:account.user_id,p_enabled:!account.roles.includes("admin")});setBusy(false);if(e){console.error("MADAR super admin delegation",e);setError(e.message||t.failed);return;}setNotice(t.success);await load();}

 function openAccountEditor(account:Account){
  setAccountToEdit(account);
  setAccountDraft({full_name:account.full_name||"",phone:account.phone||"",governorate:account.governorate||"",city:account.city||"",bio:account.bio||"",website:account.website||"",business_name:account.business_name||"",business_description:account.business_description||"",business_type:account.business_type||"",factory_name:account.factory_name||"",country:account.country||""});
 }
 async function saveAccount(){
  if(!supabase||!accountToEdit)return;
  setBusy(true);setError("");setNotice("");
  try{
   const {error:e}=await supabase.rpc("hf_admin_update_account",{p_user_id:accountToEdit.user_id,p_full_name:accountDraft.full_name,p_phone:accountDraft.phone,p_governorate:accountDraft.governorate,p_city:accountDraft.city,p_bio:accountDraft.bio,p_website:accountDraft.website,p_business_name:accountDraft.business_name,p_business_description:accountDraft.business_description,p_business_type:accountDraft.business_type,p_factory_name:accountDraft.factory_name,p_country:accountDraft.country});
   if(e){console.error("MADAR admin account edit",e);setError(e.message||t.failed);return;}
   setAccountToEdit(null);setNotice(t.success);await load();
  }finally{setBusy(false);}
 }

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
  const filteredAccounts=accounts.filter(a=>[a.email||"",a.full_name||"",a.business_name||"",a.phone||""].join(" ").toLocaleLowerCase().includes(accountSearch.trim().toLocaleLowerCase()));
  const tabs=[["listings",t.pending],["reviews",t.reviews],["ads",t.ads],["accounts",t.accounts]] as const;
  const roleLabel=(role:string)=>ar?({buyer:"مشتري",trader:"تاجر",admin:"مدير"}[role]||role):role;
  const reviewStatusLabel=(status:string)=>ar?({published:"منشور",hidden:"مخفي",pending:"قيد المراجعة",rejected:"مرفوض"}[status]||status):status;
  const reportStatusLabel=(status:string)=>ar?({open:"مفتوح",reviewing:"قيد المراجعة",resolved:"تم الحل",dismissed:"مغلق"}[status]||status):status;
  const reportTypeLabel=(type:string)=>ar?({listing:"منتج",review:"تقييم",account:"حساب",seller:"تاجر"}[type]||type):type;
 return <section className="admin-console" dir={ar?"rtl":"ltr"}>
  <div className="admin-heading"><div><span className="eyebrow">{ar?"مركز تحكم مدار":"MADAR CONTROL CENTER"}</span><h1>{t.title}</h1><p>{ar?"إدارة المنصة ومراقبة النشاط والمحتوى من مكان واحد":"Manage platform activity, content and users from one place"}</p></div><button className="admin-refresh-button" disabled={busy||loading} onClick={()=>void load()}><RefreshCw size={16}/>{t.refresh}</button></div>
  <div className="admin-overview" aria-label={ar?"ملخص الإدارة":"Admin overview"}><article><span className="admin-overview-icon"><Users size={19}/></span><div><small>{t.totalAccounts}</small><strong>{accounts.length}</strong></div></article><article><span className="admin-overview-icon"><Store size={19}/></span><div><small>{t.tradersCount}</small><strong>{accounts.filter(a=>a.roles.includes("trader")).length}</strong></div></article><article><span className="admin-overview-icon"><BadgeCheck size={19}/></span><div><small>{t.verifiedCount}</small><strong>{accounts.filter(a=>a.is_verified).length}</strong></div></article><article><span className="admin-overview-icon"><Package size={19}/></span><div><small>{t.pendingListings}</small><strong>{listings.filter(x=>x.status==="pending").length}</strong></div></article><article><span className="admin-overview-icon"><Megaphone size={19}/></span><div><small>{t.activeAds}</small><strong>{ads.filter(x=>x.is_active).length}</strong></div></article></div>
  <div className="admin-tabs">{tabs.map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}<span>{id==="listings"?listings.length:id==="reviews"?reviews.length:id==="reports"?reports.filter(x=>x.status==="open"||x.status==="reviewing").length:accounts.length}</span></button>)}</div>
  {notice&&<p className="admin-notice" role="status">{notice}</p>}{error&&<p className="admin-error" role="alert">{error}</p>}
  {tab==="accounts"&&<div className="admin-account-panel"><div className="admin-account-toolbar"><div><strong>{t.accounts}</strong><small>{ar?`عرض ${filteredAccounts.length} من ${accounts.length} حساب`:`Showing ${filteredAccounts.length} of ${accounts.length} accounts`}</small></div><div className="admin-panel"><input type="search" value={accountSearch} onChange={e=>setAccountSearch(e.target.value)} placeholder={t.searchAccounts}/></div></div><div className="admin-list">{filteredAccounts.map(a=><article key={a.user_id} className="admin-account-card"><div className="admin-account-details"><strong>{a.business_name||a.full_name||a.email||a.user_id.slice(0,8)}</strong><small>{a.email||"—"} · {a.phone||"—"} · {a.governorate||"—"}</small><small>{(a.roles.map(roleLabel).join(" · "))||"—"} · {new Date(a.created_at).toLocaleDateString(ar?"ar-EG":"en-US")}</small><small className={a.is_verified?"admin-account-verified":"admin-account-unverified"}>{a.is_verified?t.verified:t.unverified}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>openAccountEditor(a)}><Pencil size={15}/>{t.editAccount}</button><button disabled={busy} onClick={()=>void toggleAccountVerification(a)}>{a.is_verified?t.unverifyAccount:t.verifyAccount}</button>{isSuperAdmin&&<button disabled={busy||a.user_id===adminId} onClick={()=>void toggleAdminAccess(a)}><ShieldCheck size={15}/>{a.roles.includes("admin")?t.removeAdmin:t.makeAdmin}</button>}<button disabled={busy} onClick={()=>void toggleTraderAccess(a)}>{a.roles.includes("trader")?t.disableTrader:t.enableTrader}</button><button className="danger" disabled={busy||a.user_id===adminId} title={a.user_id===adminId?t.selfProtected:t.deleteAccount} onClick={()=>setAccountToDelete(a)}><Trash2 size={15}/>{t.deleteAccount}</button></div></article>)}{filteredAccounts.length===0&&<p className="services-state">{accounts.length===0?t.empty:t.noMatches}</p>}</div></div>}
  {tab==="listings"&&<AdminListingsPanel listings={listings} language={language} onRefresh={load}/>}{tab==="reviews"&&<div className="admin-list">{reviews.map(x=><article key={x.id}><div><strong>{"★".repeat(x.rating)} · {x.comment||"—"}</strong><small>{x.seller_id.slice(0,8)} · {reviewStatusLabel(x.status)}</small></div><div className="admin-actions"><button disabled={busy} onClick={()=>void updateRow("hf_reviews",x.id,{status:x.status==="published"?"hidden":"published",moderated_by:adminId,moderated_at:new Date().toISOString()})}>{x.status==="published"?<EyeOff size={15}/>:<Eye size={15}/ >}{x.status==="published"?t.hide:t.show}</button><button className="danger" disabled={busy} onClick={()=>setReviewToDelete(x)}><Trash2 size={15}/>{t.deleteReview}</button></div></article>)}{reviews.length===0&&<p className="services-state">{t.empty}</p>}</div>}
  {tab==="ads"&&<section className="admin-account-panel admin-ads-panel">
   <div className="admin-account-toolbar"><div><strong>{t.ads}</strong><small>{ar?"تحكم في الإعلان الذي يظهر داخل مربع ضع إعلانك هنا في الصفحة الرئيسية.":"Control the advertisement shown in the homepage featured ad space."}</small></div><button type="button" disabled={busy} onClick={()=>{setAdEditing(null);setAdDraft({title:"",image_url:"",target_url:"",starts_at:"",ends_at:"",is_active:true});}}>{t.addAd}</button></div>
   <div className="admin-ad-editor">
    <label>{t.adTitle}<input maxLength={160} value={adDraft.title} onChange={e=>setAdDraft(d=>({...d,title:e.target.value}))} placeholder={ar?"اسم الشركة أو عنوان الإعلان":"Company or campaign name"}/></label>
    <label>{t.adImage}<input type="url" value={adDraft.image_url} onChange={e=>setAdDraft(d=>({...d,image_url:e.target.value}))} placeholder="https://..."/></label>
    <label>{t.adTarget}<input type="url" value={adDraft.target_url} onChange={e=>setAdDraft(d=>({...d,target_url:e.target.value}))} placeholder="https://..."/></label>
    <label>{t.adStart}<input type="datetime-local" value={adDraft.starts_at} onChange={e=>setAdDraft(d=>({...d,starts_at:e.target.value}))}/></label>
    <label>{t.adEnd}<input type="datetime-local" value={adDraft.ends_at} onChange={e=>setAdDraft(d=>({...d,ends_at:e.target.value}))}/></label>
    <label className="admin-ad-active"><input type="checkbox" checked={adDraft.is_active} onChange={e=>setAdDraft(d=>({...d,is_active:e.target.checked}))}/>{t.adActive}</label>
    <div className="admin-actions"><button type="button" disabled={busy||!adDraft.title.trim()||!adDraft.image_url.startsWith("https://")||!adDraft.target_url.startsWith("https://")} onClick={async()=>{if(!supabase)return;setBusy(true);setError("");setNotice("");const payload={title:adDraft.title.trim(),image_url:adDraft.image_url.trim(),target_url:adDraft.target_url.trim(),placement:"home_featured",starts_at:adDraft.starts_at?new Date(adDraft.starts_at).toISOString():null,ends_at:adDraft.ends_at?new Date(adDraft.ends_at).toISOString():null,is_active:adDraft.is_active,created_by:adminId,updated_at:new Date().toISOString()};const result=adEditing?await supabase.from("hf_advertisements").update(payload).eq("id",adEditing):await supabase.from("hf_advertisements").insert(payload);setBusy(false);if(result.error){setError(result.error.message||t.failed);return;}setNotice(t.success);setAdEditing(null);setAdDraft({title:"",image_url:"",target_url:"",starts_at:"",ends_at:"",is_active:true});await load();}}>{busy?<Loader2 size={15} className="workspace-spin"/>:<Check size={15}/ >}{t.saveAd}</button><button type="button" className="admin-ad-cancel" disabled={busy} onClick={()=>{setAdEditing(null);setAdDraft({title:"",image_url:"",target_url:"",starts_at:"",ends_at:"",is_active:true});}}>{t.cancel}</button></div>
   </div>
   <div className="admin-ad-list">{ads.map(ad=><article className="admin-ad-card" key={ad.id}><img src={ad.image_url} alt="" loading="lazy"/><div className="admin-ad-info"><strong>{ad.title}</strong><small>{ad.is_active?(ar?"مفعّل":"Enabled"):(ar?"متوقف":"Paused")} · {ad.starts_at?new Date(ad.starts_at).toLocaleString(ar?"ar-EG":"en-US"):(ar?"دون تاريخ بداية":"No start date")}</small><a href={ad.target_url} target="_blank" rel="noreferrer">{ad.target_url}</a></div><div className="admin-actions"><button type="button" disabled={busy} onClick={()=>{setAdEditing(ad.id);setAdDraft({title:ad.title,image_url:ad.image_url,target_url:ad.target_url,starts_at:ad.starts_at?new Date(ad.starts_at).toISOString().slice(0,16):"",ends_at:ad.ends_at?new Date(ad.ends_at).toISOString().slice(0,16):"",is_active:ad.is_active});}}><Pencil size={15}/>{t.editAd}</button><button type="button" disabled={busy} onClick={async()=>{if(!supabase)return;setBusy(true);const {error:e}=await supabase.from("hf_advertisements").delete().eq("id",ad.id);setBusy(false);if(e){setError(e.message||t.failed);return;}setNotice(t.success);await load();}} className="danger"><Trash2 size={15}/>{t.deleteAd}</button></div></article>)}{ads.length===0&&<p className="services-state">{t.noAds}</p>}</div>
  </section>}

  {reviewToDelete&&<div className="madar-confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setReviewToDelete(null);}}><section className="madar-confirm-dialog" role="alertdialog" aria-modal="true" dir={ar?"rtl":"ltr"}><div className="madar-confirm-icon"><Trash2 size={26}/></div><span className="madar-confirm-eyebrow">MADAR / {ar?"الإدارة":"ADMIN"}</span><h2>{t.confirmDeleteReview}</h2><p>{t.confirmDeleteReviewText}</p><strong className="madar-confirm-item">{"★".repeat(reviewToDelete.rating)} · {reviewToDelete.comment||"—"}</strong><div className="madar-confirm-actions"><button className="madar-confirm-cancel" disabled={busy} onClick={()=>setReviewToDelete(null)}>{t.cancel}</button><button className="madar-confirm-delete" disabled={busy} onClick={()=>void deleteReview(reviewToDelete)}>{busy?<Loader2 className="workspace-spin" size={16}/>:<Trash2 size={15}/ >}{busy?t.deletingReview:t.deleteReview}</button></div></section></div>}
  {accountToEdit&&<div className="madar-confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setAccountToEdit(null);}}><section className="madar-confirm-dialog admin-account-edit-dialog" role="dialog" aria-modal="true" dir={ar?"rtl":"ltr"}><span className="madar-confirm-eyebrow">MADAR / ADMIN</span><h2>{t.editTitle}</h2><p>{accountToEdit.email||"—"} · {t.emailReadonly}</p><div className="admin-account-edit-fields">
   {([["full_name",t.fullName],["phone",t.phone],["city",t.city],["governorate",t.governorate],["bio",t.bio],["website",t.website],["business_name",t.businessName],["business_description",t.businessDescription],["business_type",t.businessType],["factory_name",t.factoryName],["country",t.country]] as const).map(([key,label])=><label key={key} className={key==="bio"||key==="business_description"?"wide":""}>{label}{key==="bio"||key==="business_description"?<textarea rows={3} maxLength={key==="bio"?1200:2000} value={accountDraft[key]} onChange={e=>setAccountDraft(d=>({...d,[key]:e.target.value}))}/>:<input maxLength={key==="full_name"?100:key==="phone"?40:240} value={accountDraft[key]} onChange={e=>setAccountDraft(d=>({...d,[key]:e.target.value}))}/>}</label>)}
  </div><div className="madar-confirm-actions"><button className="madar-confirm-cancel" disabled={busy} onClick={()=>setAccountToEdit(null)}>{t.cancel}</button><button className="madar-confirm-delete" disabled={busy} onClick={()=>void saveAccount()}>{busy?<Loader2 className="workspace-spin" size={16}/>:<Check size={15}/>}{t.save}</button></div></section></div>}
  {accountToDelete&&<div className="madar-confirm-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setAccountToDelete(null);}}><section className="madar-confirm-dialog" role="alertdialog" aria-modal="true" dir={ar?"rtl":"ltr"}><div className="madar-confirm-icon"><Trash2 size={26}/></div><span className="madar-confirm-eyebrow">MADAR / ADMIN</span><h2>{t.confirmDeleteTitle}</h2><p>{t.confirmDeleteText}</p><strong className="madar-confirm-item">{accountToDelete.full_name||accountToDelete.business_name||accountToDelete.email||accountToDelete.user_id}<br/>{accountToDelete.email||""}</strong><div className="madar-confirm-actions"><button className="madar-confirm-cancel" disabled={busy} onClick={()=>setAccountToDelete(null)}>{t.cancel}</button><button className="madar-confirm-delete" disabled={busy} onClick={()=>void deleteAccount(accountToDelete)}>{busy?<Loader2 className="workspace-spin" size={16}/>:<Trash2 size={15}/>}{busy?t.deleting:t.deleteAccount}</button></div></section></div>}
 </section>;
}
