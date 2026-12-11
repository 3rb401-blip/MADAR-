import { useEffect, useState } from "react";
import { CalendarDays, ExternalLink, ImagePlus, Loader2, Pencil, Pause, Play, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { supabase } from "../lib/supabase";

type Ad = { id:string; title:string; image_url:string; target_url:string; starts_at:string|null; ends_at:string|null; is_active:boolean; created_at:string };
type Props = { language:"AR"|"EN" };
const words = {
 AR:{title:"لوحة الإعلان",subtitle:"إدارة مساحة «ضع إعلانك» دون تعديل الأكواد",add:"إضافة إعلان",edit:"تعديل الإعلان",empty:"لا توجد إعلانات بعد",name:"اسم الإعلان أو الجهة",image:"رابط صورة الإعلان",link:"رابط الوجهة (https)",start:"بداية العرض",end:"نهاية العرض",active:"تفعيل الإعلان",save:"حفظ ونشر",cancel:"إلغاء",delete:"حذف",pause:"إيقاف",resume:"تشغيل",loading:"جارٍ تحميل الإعلانات…",saving:"جارٍ الحفظ…",success:"تم حفظ الإعلان.",failed:"تعذر تنفيذ العملية. تحقق من البيانات والصلاحيات.",confirm:"هل تريد حذف الإعلان نهائيًا؟",slot:"مساحة الصفحة الرئيسية",preview:"معاينة الإعلان",current:"الإعلانات المسجلة",on:"نشط",off:"متوقف",noEnd:"بدون تاريخ انتهاء"},
 EN:{title:"Advertising Center",subtitle:"Manage the “Place your ad” space without code changes",add:"Add advertisement",edit:"Edit advertisement",empty:"No advertisements yet",name:"Ad or advertiser name",image:"Advertisement image URL",link:"Destination URL (https)",start:"Start date",end:"End date",active:"Activate advertisement",save:"Save & publish",cancel:"Cancel",delete:"Delete",pause:"Pause",resume:"Activate",loading:"Loading advertisements…",saving:"Saving…",success:"Advertisement saved.",failed:"The action failed. Check the data and permissions.",confirm:"Delete this advertisement permanently?",slot:"Homepage advertising slot",preview:"Advertisement preview",current:"Saved advertisements",on:"Active",off:"Paused",noEnd:"No end date"}
};

export default function AdvertisingPanel({language}:Props){
 const ar=language==="AR",t=words[language];
 const [items,setItems]=useState<Ad[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [editing,setEditing]=useState<Ad|null>(null),[formOpen,setFormOpen]=useState(false);
 const [title,setTitle]=useState(""),[image,setImage]=useState(""),[url,setUrl]=useState(""),[start,setStart]=useState(""),[end,setEnd]=useState(""),[active,setActive]=useState(true),[uploading,setUploading]=useState(false);
 async function load(){
  if(!supabase){setError(t.failed);setLoading(false);return;}
  setLoading(true);
  const {data,error:e}=await supabase.from("hf_advertisements").select("*").order("created_at",{ascending:false}).limit(100);
  if(e){console.error("MADAR ads load",e);setError(t.failed);}else setItems((data||[]) as Ad[]);
  setLoading(false);
 }
 useEffect(()=>{void load();},[]);
 function open(item?:Ad){
  setEditing(item||null);setTitle(item?.title||"");setImage(item?.image_url||"");setUrl(item?.target_url||"");
  setStart(item?.starts_at?new Date(item.starts_at).toISOString().slice(0,16):"");
  setEnd(item?.ends_at?new Date(item.ends_at).toISOString().slice(0,16):"");
  setActive(item?.is_active??true);setError("");setNotice("");setFormOpen(true);
 }
 async function uploadImage(file:File){
  if(!supabase)return;
  if(!file.type.startsWith("image/")||file.size>8*1024*1024){setError(ar?"اختر صورة لا يتجاوز حجمها 8 ميجابايت.":"Choose an image no larger than 8 MB.");return;}
  setUploading(true);setError("");
  try{
   const {data:signature,error:signError}=await supabase.functions.invoke("madar-cloudinary-media",{body:{action:"sign_ad"}});
   if(signError||!signature?.signature)throw new Error(signError?.message||"Could not prepare secure image upload.");
   const form=new FormData();form.append("file",file);form.append("api_key",signature.api_key);form.append("timestamp",String(signature.timestamp));form.append("folder",signature.folder);form.append("public_id",signature.public_id);form.append("signature",signature.signature);
   const response=await fetch(`https://api.cloudinary.com/v1_1/${signature.cloud_name}/image/upload`,{method:"POST",body:form});
   const result=await response.json();if(!response.ok||!result.secure_url)throw new Error(result.error?.message||"Image upload failed.");
   setImage(result.secure_url);
  }catch(uploadError){console.error("MADAR ad image upload",uploadError);setError(ar?"تعذر رفع الصورة. تحقق من إعدادات Cloudinary.":"Image upload failed. Check Cloudinary configuration.");}
  finally{setUploading(false);}
 }
 async function save(){
  if(!supabase)return;
  if(!title.trim()||!image.startsWith("https://")||!url.startsWith("https://")||(start&&end&&new Date(end)<=new Date(start))){setError(t.failed);return;}
  setBusy(true);setError("");setNotice("");
  const {error:e}=await supabase.rpc("hf_admin_save_advertisement",{p_id:editing?.id??null,p_title:title.trim(),p_image_url:image.trim(),p_target_url:url.trim(),p_starts_at:start?new Date(start).toISOString():null,p_ends_at:end?new Date(end).toISOString():null,p_is_active:active});
  setBusy(false);
  if(e){console.error("MADAR ad save",e);setError(t.failed);return;}
  setFormOpen(false);setNotice(t.success);await load();
 }
 async function toggle(item:Ad){
  if(!supabase)return;setBusy(true);setError("");
  const {error:e}=await supabase.rpc("hf_admin_save_advertisement",{p_id:item.id,p_title:item.title,p_image_url:item.image_url,p_target_url:item.target_url,p_starts_at:item.starts_at,p_ends_at:item.ends_at,p_is_active:!item.is_active});
  setBusy(false);if(e){setError(t.failed);return;}await load();
 }
 async function remove(item:Ad){
  if(!supabase||!window.confirm(t.confirm))return;setBusy(true);setError("");
  const {error:e}=await supabase.rpc("hf_admin_delete_advertisement",{p_id:item.id});
  setBusy(false);if(e){setError(t.failed);return;}await load();
 }
 const field:React.CSSProperties={display:"grid",gap:7,color:"var(--text)",fontSize:13,fontWeight:650};
 const input:React.CSSProperties={width:"100%",minWidth:0,boxSizing:"border-box",padding:"12px 13px",borderRadius:12,border:"1px solid var(--border)",background:"var(--surface)",color:"var(--text)",font:"inherit"};
 return <section dir={ar?"rtl":"ltr"} style={{display:"grid",gap:18}}>
  <header style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
   <div><span className="eyebrow">MADAR / ADVERTISING</span><h2 style={{margin:"7px 0"}}>{t.title}</h2><p style={{margin:0,color:"var(--muted)"}}>{t.subtitle}</p></div>
   <button className="admin-refresh-button" onClick={()=>open()}><Plus size={16}/>{t.add}</button>
  </header>
  <div style={{padding:15,border:"1px solid var(--border)",borderRadius:16,background:"var(--surface-2)"}}><strong>{t.slot}</strong><p style={{margin:"5px 0 0",color:"var(--muted)",fontSize:13}}>{ar?"عند عدم وجود إعلان نشط، يعود المربع إلى عبارة «ضع إعلانك هنا».":"When no ad is active, the slot returns to “Place your ad here”."}</p></div>
  {notice&&<p className="admin-notice" role="status">{notice}</p>}{error&&<p className="admin-error" role="alert">{error}</p>}
  {loading?<p className="services-state"><Loader2 className="workspace-spin"/>{t.loading}</p>:items.length===0?<p className="services-state">{t.empty}</p>:<div style={{display:"grid",gap:12}}>
   {items.map(item=><article key={item.id} style={{display:"grid",gridTemplateColumns:"minmax(90px,150px) minmax(0,1fr)",gap:14,padding:12,border:"1px solid var(--border)",borderRadius:16,background:"var(--surface)"}}>
    <img src={item.image_url} alt="" style={{width:"100%",height:100,objectFit:"cover",borderRadius:10,background:"var(--surface-2)"}}/>
    <div style={{minWidth:0,display:"grid",alignContent:"center",gap:6}}><strong>{item.title}</strong><small style={{color:"var(--muted)",overflowWrap:"anywhere"}}>{item.target_url}</small><small style={{color:"var(--muted)"}}>{item.is_active?t.on:t.off} · {item.ends_at?new Date(item.ends_at).toLocaleDateString(ar?"ar-EG":"en-US"):t.noEnd}</small>
     <div style={{display:"flex",gap:7,flexWrap:"wrap",marginTop:4}}><button className="admin-listing-manage-button" disabled={busy} onClick={()=>open(item)}><Pencil size={14}/>{t.edit}</button><button className="admin-listing-manage-button" disabled={busy} onClick={()=>void toggle(item)}>{item.is_active?<Pause size={14}/>:<Play size={14}/ >}{item.is_active?t.pause:t.resume}</button><button className="admin-listing-manage-button danger" disabled={busy} onClick={()=>void remove(item)}><Trash2 size={14}/>{t.delete}</button><a href={item.target_url} target="_blank" rel="noreferrer" aria-label={t.preview}><ExternalLink size={15}/></a></div>
    </div>
   </article>)}
  </div>}
  {formOpen&&<div className="madar-confirm-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)setFormOpen(false);}}><section className="madar-confirm-dialog" role="dialog" aria-modal="true" style={{width:"min(620px,100%)",maxHeight:"90vh",overflowY:"auto"}} dir={ar?"rtl":"ltr"}>
   <header style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><span className="madar-confirm-eyebrow">MADAR / ADVERTISING</span><h2>{editing?t.edit:t.add}</h2></div><button className="admin-listing-close" onClick={()=>setFormOpen(false)}><X size={20}/></button></header>
   <div style={{display:"grid",gap:13,marginTop:16}}>
    <label style={field}>{t.name}<input style={input} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} /></label>
    <label style={field}>{t.image}<input style={input} type="url" placeholder="https://…" value={image} onChange={e=>setImage(e.target.value)} /><span style={{fontSize:12,color:"var(--muted)"}}>{ar?"أو ارفع صورة من جهازك (حتى 8 ميجابايت)":"Or upload an image from your device (up to 8 MB)"}</span><input type="file" accept="image/*" disabled={uploading||busy} onChange={e=>{const file=e.target.files?.[0];if(file)void uploadImage(file);e.currentTarget.value="";}} />{uploading&&<small><Loader2 className="workspace-spin" size={14}/> {ar?"جارٍ رفع الصورة…":"Uploading image…"}</small>}</label>
    <label style={field}>{t.link}<input style={input} type="url" placeholder="https://…" value={url} onChange={e=>setUrl(e.target.value)} /></label>
    <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10}}><label style={field}><CalendarDays size={15}/>{t.start}<input style={input} type="datetime-local" value={start} onChange={e=>setStart(e.target.value)} /></label><label style={field}><CalendarDays size={15}/>{t.end}<input style={input} type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)} /></label></div>
    <label style={{display:"flex",alignItems:"center",gap:9}}><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/>{t.active}</label>
    {image.startsWith("https://")&&<div><small>{t.preview}</small><img src={image} alt="" style={{display:"block",width:"100%",maxHeight:180,objectFit:"contain",borderRadius:12,marginTop:7,background:"var(--surface-2)"}}/></div>}
   </div>
   <div className="madar-confirm-actions"><button className="madar-confirm-cancel" disabled={busy} onClick={()=>setFormOpen(false)}>{t.cancel}</button><button className="madar-confirm-delete" disabled={busy||uploading} onClick={()=>void save()}>{busy?<Loader2 className="workspace-spin" size={16}/>:<ImagePlus size={15}/ >}{busy?t.saving:t.save}</button></div>
  </section></div>}
 </section>;
}
