import { useEffect, useState } from "react";
import { X, Copy, Share2, MessageCircle, Send, Facebook, Linkedin, Mail, MessageSquare, Link2, Check, Smartphone } from "lucide-react";

type Props = { open:boolean; onClose:()=>void; title:string; url:string; language:"AR"|"EN"; image?:string|null };
export default function ShareDialog({open,onClose,title,url,language,image}:Props) {
 const ar=language==="AR";
 const [copied,setCopied]=useState(false);
 useEffect(()=>{ if(!open)return; const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose();}; window.addEventListener("keydown",onKey); document.body.style.overflow="hidden"; return()=>{window.removeEventListener("keydown",onKey);document.body.style.overflow="";};},[open,onClose]);
 if(!open)return null;
 const link=url.startsWith("http")?url:window.location.origin+url;
 const text=ar? title+" — اكتشف المنتج على MADAR":title+" — Discover this product on MADAR";
 const encoded=encodeURIComponent(link), msg=encodeURIComponent(text+" "+link);
 const options=[
  {name:"WhatsApp",icon:MessageCircle,href:"https://wa.me/?text="+msg},
  {name:"Facebook",icon:Facebook,href:"https://www.facebook.com/sharer/sharer.php?u="+encoded},
  {name:"Messenger",icon:Send,href:"https://www.facebook.com/dialog/send?link="+encoded},
  {name:"Telegram",icon:Send,href:"https://t.me/share/url?url="+encoded+"&text="+encodeURIComponent(text)},
  {name:"X",icon:Share2,href:"https://twitter.com/intent/tweet?text="+encodeURIComponent(text)+"&url="+encoded},
  {name:"LinkedIn",icon:Linkedin,href:"https://www.linkedin.com/sharing/share-offsite/?url="+encoded},
  {name:"Email",icon:Mail,href:"mailto:?subject="+encodeURIComponent(title)+"&body="+msg},
  {name:"SMS",icon:MessageSquare,href:"sms:?body="+msg}
 ];
 const copy=async()=>{try{await navigator.clipboard.writeText(link);setCopied(true);window.setTimeout(()=>setCopied(false),2200);}catch{const field=document.createElement("textarea");field.value=link;document.body.appendChild(field);field.select();document.execCommand("copy");field.remove();setCopied(true);}};
 const native=async()=>{if(navigator.share){try{await navigator.share({title,text,url:link});}catch(e){if((e as DOMException)?.name!=="AbortError")console.error("MADAR share:",e);}}else await copy();};
 return <div className="madar-share-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <section className="madar-share-dialog" role="dialog" aria-modal="true" aria-labelledby="madar-share-title" dir={ar?"rtl":"ltr"}>
   <header className="madar-share-header"><div><span className="madar-share-kicker">MADAR / SHARE</span><h2 id="madar-share-title">{ar?"مشاركة المنتج":"Share product"}</h2><p>{ar?"اختَر الوسيلة المناسبة لمشاركة هذا المنتج":"Choose how you would like to share this product"}</p></div><button type="button" onClick={onClose} aria-label={ar?"إغلاق":"Close"}><X/></button></header>
   <div className="madar-share-preview">{image?<img src={image} alt=""/>:<span className="madar-share-preview-icon"><Share2/></span>}<div><strong>{title}</strong><small>{ar?"منتج منشور على منصة MADAR":"Product published on MADAR"}</small></div></div>
   <div className="madar-share-label">{ar?"شارك عبر":"Share via"}</div>
   <div className="madar-share-grid">{options.map(({name,icon:Icon,href})=><a key={name} href={href} target={name==="Email"||name==="SMS"?"_self":"_blank"} rel="noopener noreferrer"><span><Icon size={21}/></span><small>{name}</small></a>)}</div>
   <button type="button" className="madar-share-native" onClick={()=>void native()}><Smartphone size={18}/>{ar?"المزيد من تطبيقات المشاركة على جهازك":"More apps on your device"}</button>
   <div className="madar-share-copy"><span><Link2 size={16}/><bdi>{link}</bdi></span><button type="button" onClick={()=>void copy()}>{copied?<><Check size={16}/>{ar?"تم النسخ":"Copied"}</>:<><Copy size={16}/>{ar?"نسخ الرابط":"Copy link"}</>}</button></div>
  </section>
 </div>;
}
