import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Building2, PackagePlus, BriefcaseBusiness, Save, Trash2, RefreshCw, MapPin, CircleCheck, Clock3, MessageCircle, UserRound, Star, Pencil, ImagePlus, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import TraderReviews from "./TraderReviews";
type Language = "AR" | "EN";
type Listing = { id:number; title:string; status:string; price:number|string|null; currency:string; unit:string; quantity:number|string|null; thickness_cm:number|string|null; created_at:string; image_url:string|null; image_urls?:string[]|null; stone_type_id?:number|null; material_name?:string|null; material_type?:string|null; color?:string|null; pattern?:string|null; origin?:string|null; origin_country?:string|null; grade?:string|null; description?:string|null; finish?:string|null; dimensions?:string|null; availability?:string|null };
type Service = { id:number; title:string; service_type:string; governorate:string|null; status:string; created_at:string };
type Inquiry = { id:number; listing_id:number; buyer_id:string; message:string; quantity:number|string|null; status:string; response:string|null; created_at:string; listing:{title:string;unit:string|null}|null };
type Business = { business_name:string; factory_name:string; description:string; governorate:string; city:string; logo_url:string };
type Contact = { phone:string; whatsapp:string; facebook_url:string };
function getListingStoragePath(url:string,userId:string,bucket="listing-images"):string|null{
 try{
  const parsed=new URL(url);
  const marker=`/storage/v1/object/public/${bucket}/`;
  const markerIndex=parsed.pathname.indexOf(marker);
  if(markerIndex<0)return null;
  const path=decodeURIComponent(parsed.pathname.slice(markerIndex+marker.length));
  return path.split("/")[0]===userId?path:null;
 }catch{return null;}
}
async function removeListingMedia(urls:string[],userId:string,bucket:"listing-images"|"listing-videos"){
 if(!supabase||!urls.length)return;
 const resourceType=bucket==="listing-videos"?"video":"image";
 const groups=new Map<number,string[]>();
 const legacyPaths=[...new Set(urls.map(url=>getListingStoragePath(url,userId,bucket)).filter((path):path is string=>Boolean(path)))];
 for(const url of urls){
  try{
   const parsed=new URL(url);
   const marker="/upload/";
   const index=parsed.pathname.indexOf(marker);
   if(index<0||!parsed.hostname.endsWith("res.cloudinary.com"))continue;
   const parts=parsed.pathname.slice(index+marker.length).split("/");
   if(parts[0]?.match(/^v\d+$/))parts.shift();
   const folder=parts.slice(0,-1).join("/");
   const match=folder.match(new RegExp("^madar/traders/"+userId+"/listings/(\\d+)$"));
   if(!match)continue;
   const listingId=Number(match[1]);
   const list=groups.get(listingId)||[];
   list.push(url);groups.set(listingId,list);
  }catch{/* Ignore URLs not owned by this Cloudinary integration. */}
 }
 for(const [listingId,assets] of groups){
  const {error}=await supabase.functions.invoke("madar-cloudinary-media",{body:{action:"delete",listing_id:listingId,resource_type:resourceType,urls:assets}});
  if(error)throw error;
 }
 if(legacyPaths.length){
  const {error}=await supabase.storage.from(bucket).remove(legacyPaths);
  if(error)throw error;
 }
}
async function compressListingImage(file:File):Promise<File>{
 if(!file.type.startsWith("image/"))throw new Error("Unsupported image file.");
 if(typeof createImageBitmap!=="function")return file;
 const bitmap=await createImageBitmap(file);
 try{
  const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext("2d");if(!context)throw new Error("Image compression is unavailable.");
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error("Image compression failed.")),"image/webp",0.78));
  if(blob.size>=file.size&&file.size<=4*1024*1024)return file;
  return new File([blob],file.name.replace(/\.[^.]+$/,"")+".webp",{type:"image/webp",lastModified:Date.now()});
 }finally{bitmap.close();}
}

const copy = {
 AR:{title:"مساحة التاجر",subtitle:"أدر معرضك وإعلاناتك وخدماتك من مكان واحد.",loading:"جارٍ تحميل بيانات حسابك…",setup:"تعذر الاتصال بقاعدة البيانات.",noTrader:"هذه المساحة مخصصة لحسابات التجار.",profile:"بيانات المعرض",businessName:"اسم المعرض / النشاط",description:"نبذة عن نشاطك",governorate:"المحافظة",city:"المدينة",logo:"رابط الشعار",phone:"رقم الهاتف",whatsapp:"رقم واتساب",facebook:"رابط صفحة فيسبوك",saveProfile:"حفظ بيانات المعرض",saved:"تم حفظ البيانات.",failed:"تعذر الحفظ. راجع البيانات وحاول مرة أخرى.",listings:"إعلانات الخامات",addListing:"إضافة إعلان",titleField:"عنوان الإعلان",stone:"نوع الخامة",chooseStone:"اختر الخامة",price:"السعر للوحدة (اختياري)",currency:"العملة",unit:"وحدة البيع",quantity:"الكمية المتاحة",finish:"التشطيب",dimensions:"المقاسات",thickness:"التخانة (سم)",chooseThickness:"اختر التخانة",thicknessHelp:"اختار الخامة أولًا؛ التخانات المعروضة مرتبطة بمواصفات كل خامة. التخانة الخاصة يمكن إدخالها يدويًا.",customThickness:"تخانة أخرى (سم)",image:"صور الإعلان",availability:"التوفر",inStock:"متاح",limited:"كمية محدودة",onOrder:"حسب الطلب",publish:"إرسال للمراجعة",pending:"قيد المراجعة",active:"نشط",paused:"متوقف",rejected:"مرفوض",sold:"تم البيع",noListings:"لم تنشر إعلانات بعد.",created:"تم نشر المنتج بنجاح وأصبح ظاهرًا للعملاء.",delete:"حذف",edit:"تعديل",cancelEdit:"إلغاء التعديل",removeImage:"إزالة الصورة",uploadHelp:"ارفع حتى 5 صور للمنتج بصيغ JPG أو PNG أو WebP.",saveEdit:"حفظ التعديلات",pause:"إيقاف",resume:"إعادة تفعيل",services:"الخدمات والصناعة",serviceTitle:"اسم الخدمة",serviceType:"نوع الخدمة",serviceDescription:"وصف الخدمة",addService:"إضافة خدمة",serviceCreated:"تم نشر الخدمة.",noServices:"لا توجد خدمات منشورة.",fabrication:"تصنيع",cutting:"قص وتقطيع",installation:"تركيب",finishing:"تشطيب",polishing:"جلي وتلميع",restoration:"ترميم",other:"أخرى",block:"بلوك",slab:"لوح",table:"طاولة",sqm:"متر مربع",linear:"متر طولي",piece:"قطعة",ton:"طن",cubic:"متر مكعب",otherUnit:"وحدة أخرى",note:"لا يتم تحويل أو مقارنة الأسعار بين وحدات البيع المختلفة. الإعلانات الجديدة تُرسل للمراجعة قبل ظهورها.",errorLoad:"تعذر تحميل البيانات.",retry:"إعادة المحاولة",trader:"تاجر",missing:"أكمل اسم المعرض وبيانات التواصل ليظهر ملفك بصورة أفضل."},
 EN:{title:"Trader workspace",subtitle:"Manage your storefront, listings and services in one place.",loading:"Loading your account…",setup:"Database connection is unavailable.",noTrader:"This workspace is for trader accounts.",profile:"Storefront profile",businessName:"Store / business name",description:"About your business",governorate:"Governorate",city:"City",logo:"Logo URL",phone:"Phone number",whatsapp:"WhatsApp number",facebook:"Facebook page URL",saveProfile:"Save storefront",saved:"Your details have been saved.",failed:"Unable to save. Check the details and try again.",listings:"Stone listings",addListing:"Add listing",titleField:"Listing title",stone:"Stone type",chooseStone:"Choose a stone",price:"Price per unit (optional)",currency:"Currency",unit:"Sale unit",quantity:"Available quantity",finish:"Finish",dimensions:"Dimensions",thickness:"Thickness (cm)",chooseThickness:"Choose thickness",thicknessHelp:"Choose the stone first; thickness choices are based on that material’s specifications. Custom thickness can be entered manually.",customThickness:"Other thickness (cm)",image:"Listing images",availability:"Availability",inStock:"In stock",limited:"Limited quantity",onOrder:"Made to order",publish:"Submit for review",pending:"Pending review",active:"Active",paused:"Paused",rejected:"Rejected",sold:"Sold",noListings:"You have not published any listings yet.",created:"Your product is published and visible to customers.",delete:"Delete",edit:"Edit",cancelEdit:"Cancel edit",removeImage:"Remove image",uploadHelp:"Upload up to 5 JPG, PNG or WebP images per product.",saveEdit:"Save changes",pause:"Pause",resume:"Resume",services:"Services & fabrication",serviceTitle:"Service title",serviceType:"Service type",serviceDescription:"Service description",addService:"Add service",serviceCreated:"Service published.",noServices:"No services published yet.",fabrication:"Fabrication",cutting:"Cutting",installation:"Installation",finishing:"Finishing",polishing:"Polishing",restoration:"Restoration",other:"Other",block:"Block",slab:"Slab",table:"Table",sqm:"m²",linear:"Linear meter",piece:"Piece",ton:"Ton",cubic:"m³",otherUnit:"Other unit",note:"Prices are never converted or compared across different sale units. New listings are reviewed before appearing publicly.",errorLoad:"Unable to load your data.",retry:"Try again",trader:"Trader",missing:"Complete your storefront name and contact details to improve your public profile."}
};
const governorates=["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الغربية","المنوفية","الدقهلية","البحيرة","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","شمال سيناء","جنوب سيناء","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح"];
export default function TraderDashboard({language,onOpenProfile,initialTab="profile",focusListingForm=false,listingRequestId=0}:{language:Language;onOpenProfile:()=>void;initialTab?:"profile"|"listings";focusListingForm?:boolean;listingRequestId?:number}){
 const t=copy[language],ar=language==="AR";
 const [userId,setUserId]=useState(""); const [isTrader,setIsTrader]=useState(false); const [isBuyer,setIsBuyer]=useState(false); const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false); const [notice,setNotice]=useState(""); const [error,setError]=useState("");
 const [listings,setListings]=useState<Listing[]>([]); const [services,setServices]=useState<Service[]>([]); const [inquiries,setInquiries]=useState<Inquiry[]>([]); const [buyerInquiries,setBuyerInquiries]=useState<Inquiry[]>([]); const [replyDrafts,setReplyDrafts]=useState<Record<number,string>>({});
 const [traderName,setTraderName]=useState(""); const [business,setBusiness]=useState<Business>({business_name:"",factory_name:"",description:"",governorate:"",city:"",logo_url:""}); const [contact,setContact]=useState<Contact>({phone:"",whatsapp:"",facebook_url:""});
 const [editingListingId,setEditingListingId]=useState<number|null>(null); const [listingStep,setListingStep]=useState(0); const [listingFiles,setListingFiles]=useState<File[]>([]); const [existingListingImages,setExistingListingImages]=useState<string[]>([]);
 const filePreviewUrls=useMemo(()=>listingFiles.map(file=>URL.createObjectURL(file)),[listingFiles]);
 useEffect(()=>()=>filePreviewUrls.forEach(url=>URL.revokeObjectURL(url)),[filePreviewUrls]);
 const [listing,setListing]=useState({title:"",material_name:"",material_type:"",color:"",pattern:"",origin:"",origin_country:"",grade:"",description:"",price:"",currency:"EGP",unit:"متر مربع",quantity:"",finish:"",thickness_cm:"",dimensions:"",image_url:"",availability:"in_stock"});
 const [service,setService]=useState({title:"",service_type:"fabrication",description:"",governorate:""});
 const [profileEditing,setProfileEditing]=useState(false);
 const [activeTab,setActiveTab]=useState<"profile"|"listings"|"services"|"inquiries"|"reviews">(initialTab); const [listingPage,setListingPage]=useState<"showroom"|"form">(focusListingForm?"form":"showroom");
 const load=useCallback(async()=>{
  if(!supabase){setError(t.setup);setLoading(false);return;}
  setLoading(true);setError("");
  try {
  const {data:{user},error:authError}=await supabase.auth.getUser();
  if(authError||!user){setError(t.noTrader);setLoading(false);return;}
  setUserId(user.id);
  const [roles,bp,sc,li,se,profile,sellerInquiries,ownInquiries]=await Promise.all([
   supabase.from("hf_account_roles").select("account_type").eq("user_id",user.id),
   supabase.from("hf_business_profiles").select("id,business_name,factory_name,description,governorate,city,logo_url").eq("user_id",user.id).maybeSingle(),
   supabase.from("hf_seller_contacts").select("phone,whatsapp,facebook_url").eq("user_id",user.id).maybeSingle(),
   supabase.from("hf_listings").select("id,title,status,price,currency,unit,quantity,thickness_cm,created_at,image_url,image_urls,stone_type_id,material_name,material_type,color,pattern,origin,origin_country,grade,description,finish,dimensions,availability").eq("seller_id",user.id).order("created_at",{ascending:false}),
   supabase.from("hf_services").select("id,title,service_type,governorate,status,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}),
   supabase.from("hf_profiles").select("full_name,phone,whatsapp").eq("user_id",user.id).maybeSingle(),
   supabase.from("hf_inquiries").select("id,listing_id,buyer_id,message,quantity,status,response,created_at,listing:hf_listings(title,unit)").eq("seller_id",user.id).order("created_at",{ascending:false}),
   supabase.from("hf_inquiries").select("id,listing_id,buyer_id,message,quantity,status,response,created_at,listing:hf_listings(title,unit)").eq("buyer_id",user.id).order("created_at",{ascending:false})
  ]);
  if(roles.error){console.error("MADAR account role lookup failed",roles.error);throw roles.error;}
  const traderRole=(roles.data??[]).some(x=>x.account_type==="trader");
  setIsTrader(traderRole);
  setIsBuyer((roles.data??[]).some(x=>x.account_type==="buyer"));
  // A secondary workspace query must never hide a valid trader account or
  // prevent the product form from opening. Keep the workspace usable and
  // report partial data failures without treating the user as a non-trader.
  const optionalErrors=[li.error,se.error,sellerInquiries.error,ownInquiries.error].filter(Boolean);
  if(optionalErrors.length){console.error("MADAR workspace partial data load",optionalErrors);setError(t.errorLoad);}
  setListings(li.data??[]);setServices(se.data??[]);setInquiries((sellerInquiries.data??[]) as unknown as Inquiry[]);setBuyerInquiries((ownInquiries.data??[]) as unknown as Inquiry[]);
  setTraderName(profile.data?.full_name??user.user_metadata?.full_name??"");setBusiness({business_name:bp.data?.business_name??"",factory_name:bp.data?.factory_name??"",description:bp.data?.description??"",governorate:bp.data?.governorate??"",city:bp.data?.city??"",logo_url:bp.data?.logo_url??""});
  setContact({phone:sc.data?.phone??profile.data?.phone??"",whatsapp:sc.data?.whatsapp??profile.data?.whatsapp??"",facebook_url:sc.data?.facebook_url??""});
  } catch (loadError) {
   console.error("MADAR workspace loading failed",loadError);
   setError(ar?"تعذر تحميل بيانات الحساب. تحقق من الاتصال وأعد المحاولة.":"Could not load account data. Check your connection and retry.");
  } finally {
   setLoading(false);
  }
 },[t.setup,t.noTrader,t.errorLoad,ar]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{setActiveTab(focusListingForm ? "listings" : initialTab);setListingPage(focusListingForm?"form":"showroom");if(focusListingForm)resetListingForm();},[initialTab,focusListingForm]);
 useEffect(()=>{if(listingRequestId>0){setActiveTab("listings");setListingPage("form");resetListingForm();}},[listingRequestId]);
 async function saveProfile(e:FormEvent){e.preventDefault();if(!supabase||!userId)return;setSaving(true);setNotice("");setError("");
  const {data:existing,error:readError}=await supabase.from("hf_business_profiles").select("id").eq("user_id",userId).maybeSingle();
  let businessError=readError;
  if(!businessError){const payload={user_id:userId,business_name:business.business_name.trim(),factory_name:business.factory_name.trim(),business_type:"trader",description:business.description.trim()||null,governorate:business.governorate||null,city:business.city.trim()||null,logo_url:business.logo_url.trim()||null,updated_at:new Date().toISOString()};
   const result=existing?await supabase.from("hf_business_profiles").update(payload).eq("id",existing.id):await supabase.from("hf_business_profiles").insert(payload);businessError=result.error;}
  const contactPayload={user_id:userId,phone:contact.phone.trim()||null,whatsapp:contact.whatsapp.trim()||null,facebook_url:contact.facebook_url.trim()||null,updated_at:new Date().toISOString()};
  const {error:contactError}=await supabase.from("hf_seller_contacts").upsert(contactPayload,{onConflict:"user_id"});
  const {data:profileRow,error:profileReadError}=await supabase.from("hf_profiles").select("user_id").eq("user_id",userId).maybeSingle();
  let profileError=profileReadError;
  if(!profileError){const profileResult=profileRow?await supabase.from("hf_profiles").update({full_name:traderName.trim(),phone:contactPayload.phone,whatsapp:contactPayload.whatsapp,updated_at:new Date().toISOString()}).eq("user_id",userId):await supabase.from("hf_profiles").insert({...contactPayload,full_name:traderName.trim()});profileError=profileResult.error;}
  setSaving(false);if(businessError||contactError||profileError){console.error("MADAR profile save",businessError,contactError,profileError);setError(t.failed);return;}setNotice(t.saved);setProfileEditing(false);
 }
 async function uploadListingImages(files:File[],listingId:number){
  if(!supabase||!userId)return [];
  const uploaded:string[]=[];
  try{
   for(const original of files){
    const file=await compressListingImage(original);
    if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type))throw new Error(ar?"صيغة الصورة غير مدعومة.":"Unsupported image format.");
    if(file.size>4*1024*1024)throw new Error(ar?"حجم الصورة بعد الضغط يجب ألا يتجاوز 4 ميجابايت.":"Each optimized image must be 4 MB or smaller.");
    const {data:signature,error:signError}=await supabase.functions.invoke("madar-cloudinary-media",{body:{action:"sign",listing_id:listingId,resource_type:"image"}});
    if(signError||!signature)throw signError||new Error("Cloudinary signing is unavailable. Configure the secure Cloudinary secrets first.");
    const form=new FormData();
    form.append("file",file);
    form.append("api_key",signature.api_key);
    form.append("timestamp",String(signature.timestamp));
    form.append("folder",signature.folder);
    form.append("public_id",signature.public_id);
    form.append("signature",signature.signature);
    const response=await fetch(`https://api.cloudinary.com/v1_1/${signature.cloud_name}/image/upload`,{method:"POST",body:form});
    const result=await response.json();
    if(!response.ok||!result.secure_url)throw new Error(result.error?.message||"Cloudinary image upload failed.");
    uploaded.push(result.secure_url);
   }
   return uploaded;
  }catch(error){
   try{await removeListingMedia(uploaded,userId,"listing-images");}catch(cleanupError){console.warn("MADAR partial Cloudinary image cleanup",cleanupError);}
   throw error;
  }
 }
 function resetListingForm(){
  setEditingListingId(null);setListingStep(0);setListingFiles([]);setExistingListingImages([]);
  setListing({title:"",material_name:"",material_type:"",color:"",pattern:"",origin:"",origin_country:"",grade:"",description:"",price:"",currency:"EGP",unit:"متر مربع",quantity:"",finish:"",thickness_cm:"",dimensions:"",image_url:"",availability:"in_stock"});
 }
 function editListing(item:Listing){
  const images=item.image_urls?.length?item.image_urls:(item.image_url?[item.image_url]:[]);
  setExistingListingImages(images);
  setListingFiles([]);
  setEditingListingId(item.id);setListingStep(0);
  setListing({title:item.title,material_name:item.material_name||"",material_type:item.material_type||"",color:item.color||"",pattern:item.pattern||"",origin:item.origin||"",origin_country:item.origin_country||"",grade:item.grade||"",description:item.description||"",price:item.price===null?"":String(item.price),currency:item.currency||"EGP",unit:item.unit||"متر مربع",quantity:item.quantity===null?"":String(item.quantity),finish:item.finish||"",thickness_cm:item.thickness_cm===null?"":String(item.thickness_cm),dimensions:item.dimensions||"",image_url:item.image_url||"",availability:item.availability||"in_stock"});
  setActiveTab("listings");setListingPage("form");
  window.scrollTo({top:0,behavior:"smooth"});
 }
 async function createListing(e:FormEvent){
  e.preventDefault();if(!supabase||!userId||!listing.title.trim()||!listing.material_name.trim())return;
  if(listingFiles.length+existingListingImages.length>5){setError(ar?"الحد الأقصى 5 صور لكل منتج.":"A product can have up to five images.");return;}
  setSaving(true);setNotice("");setError("");
  const payload={seller_id:userId,stone_type_id:null,material_name:listing.material_name.trim(),material_type:listing.material_type.trim()||null,color:listing.color.trim()||null,pattern:listing.pattern.trim()||null,origin:listing.origin||null,origin_country:listing.origin==="imported"?(listing.origin_country.trim()||null):null,grade:listing.grade.trim()||null,description:listing.description.trim()||null,title:listing.title.trim(),price:listing.price.trim()?Number(listing.price):null,currency:listing.currency,unit:listing.unit,quantity:listing.quantity.trim()?Number(listing.quantity):null,governorate:business.governorate||null,finish:listing.finish.trim()||null,thickness_cm:Number(listing.thickness_cm)||null,dimensions:listing.dimensions.trim()||null,availability:listing.availability};
  try{
   if(editingListingId!==null){
    const previousItem=listings.find(item=>item.id===editingListingId);
    const previousImages=previousItem?.image_urls?.length?previousItem.image_urls:(previousItem?.image_url?[previousItem.image_url]:[]);
    const newImages=await uploadListingImages(listingFiles,editingListingId);
    const imageUrls=[...existingListingImages,...newImages];
    const {error:updateError}=await supabase.from("hf_listings").update({...payload,image_urls:imageUrls,image_url:imageUrls[0]||null}).eq("id",editingListingId).eq("seller_id",userId);
    if(updateError){try{await removeListingMedia(newImages,userId,"listing-images");}catch(cleanupError){console.warn("MADAR edit media cleanup",cleanupError);}throw updateError;}
    const removedImages=previousImages.filter(url=>!imageUrls.includes(url));
    if(removedImages.length){try{await removeListingMedia(removedImages,userId,"listing-images");}catch(cleanupError){console.warn("MADAR removed image cleanup",cleanupError);}}
    setNotice(ar?"تم حفظ تعديلات الإعلان بنجاح.":"Listing changes saved successfully.");
   }else{
    const {data:newListing,error:insertError}=await supabase.from("hf_listings").insert({...payload,image_url:null,image_urls:[],status:"active"}).select("id").single();
    if(insertError)throw insertError;
    let uploaded:string[]=[];
    try{
     uploaded=await uploadListingImages(listingFiles,newListing.id);
     const {error:mediaSaveError}=await supabase.from("hf_listings").update({image_urls:uploaded,image_url:uploaded[0]||null}).eq("id",newListing.id).eq("seller_id",userId);
     if(mediaSaveError)throw mediaSaveError;
    }catch(imageError){
     try{await removeListingMedia(uploaded,userId,"listing-images");}catch(cleanupError){console.warn("MADAR listing media rollback cleanup",cleanupError);}
     await supabase.from("hf_listings").delete().eq("id",newListing.id).eq("seller_id",userId);
     throw imageError;
    }
    setNotice(t.created);
   }
   resetListingForm();setListingPage("showroom");await load();
  }catch(err){console.error("MADAR listing save",err);setError(err instanceof Error&&err.message?err.message:t.failed);}
  finally{setSaving(false);}
 }
 async function createService(e:FormEvent){e.preventDefault();if(!supabase||!userId)return;setSaving(true);setNotice("");setError("");
  const {error:insertError}=await supabase.from("hf_services").insert({owner_id:userId,title:service.title.trim(),service_type:service.service_type,description:service.description.trim()||null,governorate:service.governorate||business.governorate||null,status:"active"});
  setSaving(false);if(insertError){console.error("MADAR service create",insertError);setError(t.failed);return;}setService({title:"",service_type:"fabrication",description:"",governorate:""});setNotice(t.serviceCreated);await load();
 }
 async function removeListing(id:number){
  if(!supabase||!window.confirm(ar?"هل تريد حذف الإعلان؟":"Delete this listing?"))return;
  const item=listings.find(row=>row.id===id);
  const images=item?.image_urls?.length?item.image_urls:(item?.image_url?[item.image_url]:[]);
  let cleanupFailed=false;
  try{await removeListingMedia(images,userId,"listing-images");}catch(cleanupError){console.warn("MADAR listing media cleanup",cleanupError);cleanupFailed=true;}
  const {error:deleteError}=await supabase.from("hf_listings").delete().eq("id",id).eq("seller_id",userId);
  if(deleteError){setError(t.failed);return;}
  await load();
  if(cleanupFailed)setError(ar?"تم حذف الإعلان، لكن تعذر حذف بعض الصور من التخزين.":"Listing deleted, but some stored images could not be removed.");
 }
 async function changeListingStatus(item:Listing){if(!supabase||!["active","paused"].includes(item.status))return;const {error:e}=await supabase.from("hf_listings").update({status:item.status==="active"?"paused":"active"}).eq("id",item.id);if(e){setError(t.failed);return;}await load();}
 async function changeServiceStatus(item:Service){if(!supabase)return;const {error:e}=await supabase.from("hf_services").update({status:item.status==="active"?"paused":"active"}).eq("id",item.id);if(e){setError(t.failed);return;}await load();}
 async function saveInquiryReply(id:number){if(!supabase)return;const response=(replyDrafts[id]??"").trim();if(!response)return;const {error:e}=await supabase.from("hf_inquiries").update({response}).eq("id",id);if(e){console.error("MADAR inquiry reply",e);setError(t.failed);return;}setReplyDrafts(v=>({...v,[id]:""}));await load();}
 async function removeService(id:number){if(!supabase||!window.confirm(ar?"حذف هذه الخدمة؟":"Delete this service?"))return;const {error:e}=await supabase.from("hf_services").delete().eq("id",id);if(e){setError(t.failed);return;}await load();}
 if(loading)return <section className="trader-workspace" dir={ar?"rtl":"ltr"}><div className="workspace-state"><RefreshCw className="workspace-spin"/>{t.loading}</div></section>;
 if(error&&!isTrader&&!isBuyer)return <section className="trader-workspace" dir={ar?"rtl":"ltr"}><div className="workspace-state workspace-error">{error}<button onClick={()=>void load()}>{t.retry}</button></div></section>;
 if(!isTrader && isBuyer)return <section className="trader-workspace" dir={ar?"rtl":"ltr"}><div className="workspace-heading"><div><span className="workspace-kicker">MADAR / {ar?"حساب المشتري":"BUYER ACCOUNT"}</span><h1>{ar?"طلباتي":"My inquiries"}</h1><p>{ar?"تابع استفساراتك وردود التجار.":"Track your inquiries and trader responses."}</p></div><button type="button" className="secondary-button" onClick={onOpenProfile}><UserRound size={16}/>{ar?"ملفي الشخصي":"My profile"}</button></div><div className="workspace-panel workspace-list-panel">{buyerInquiries.length===0?<div className="workspace-empty">{ar?"لم ترسل استفسارات بعد.":"You have not sent any inquiries yet."}</div>:<div className="workspace-records">{buyerInquiries.map(item=><article className="workspace-inquiry" key={item.id}><strong>{item.listing?.title||("Listing #"+item.listing_id)}</strong><p>{item.message}</p><small>{ar?"الحالة:":"Status:"} {item.status==="answered"?(ar?"تم الرد":"Answered"):(ar?"بانتظار الرد":"Awaiting response")}</small>{item.response&&<div className="workspace-inquiry-reply"><b>{ar?"رد التاجر":"Trader response"}</b><p>{item.response}</p></div>}</article>)}</div>}</div></section>;
 if(!isTrader)return <section className="trader-workspace" dir={ar?"rtl":"ltr"}><div className="workspace-state">{t.noTrader}</div></section>;
 const accountComplete=Boolean(traderName.trim()&&business.business_name.trim()&&business.factory_name.trim()&&contact.phone.trim()&&contact.whatsapp.trim()&&listings.some(item=>item.title.trim()&&item.material_name?.trim()));
  const completionItems=[{label:ar?"اسم التاجر":"Trader name",done:Boolean(traderName.trim())},{label:ar?"اسم المصنع":"Factory name",done:Boolean(business.factory_name.trim())},{label:ar?"اسم المعرض / النشاط":"Business name",done:Boolean(business.business_name.trim())},{label:ar?"رقم الهاتف":"Phone number",done:Boolean(contact.phone.trim())},{label:ar?"رقم واتساب":"WhatsApp number",done:Boolean(contact.whatsapp.trim())},{label:ar?"إضافة أول منتج":"First product",done:listings.some(item=>item.title.trim()&&item.material_name?.trim())}];
  const units=[["بلوك","block"],["لوح","slab"],["طاولة","table"],["متر مربع","sqm"],["متر طولي","linear"],["قطعة","piece"],["طن","ton"],["متر مكعب","cubic"],["وحدة أخرى","otherUnit"]];
 const serviceTypes=["fabrication","cutting","installation","finishing","polishing","restoration","other"];
 const statusLabel=(s:string)=>t[s as keyof typeof t]??s;
 return <section className="trader-workspace" dir={ar?"rtl":"ltr"} lang={ar?"ar":"en"}>
  <div className="workspace-heading"><div><span className="workspace-kicker">MADAR / {ar?"لوحة التاجر":"TRADER DASHBOARD"}</span><h1>{t.title}</h1><p>{ar?"أنشئ معرضك، أضف منتجاتك، وتحكم في كل ما يظهر للزوار من مكان واحد.": "Build your storefront, add products and manage everything visitors see from one place."}</p></div><div className="workspace-account"><button type="button" className="workspace-primary" onClick={()=>{setActiveTab("listings");resetListingForm();}}><PackagePlus size={17}/>{ar?"إضافة منتج جديد":"Add product"}</button><button type="button" className="secondary-button" onClick={()=>setActiveTab("profile")}><Building2 size={16}/>{ar?"بيانات المعرض":"Storefront details"}</button><a className="secondary-button" href={"/profile/"+userId} target="_blank" rel="noreferrer">{ar?"معاينة معرضي":"Preview my storefront"}</a></div></div>
  <div className="workspace-overview" aria-label={ar?"ملخص مساحة التاجر":"Trader workspace overview"}>
   <article className="workspace-metric"><span>{ar?"إجمالي المنتجات":"Total listings"}</span><strong>{listings.length}</strong><small>{ar?"كل المنتجات المسجلة في معرضك":"Products in your storefront"}</small></article>
   <article className="workspace-metric"><span>{ar?"منتجات نشطة":"Active listings"}</span><strong>{listings.filter(x=>x.status==="active").length}</strong><small>{ar?"ظاهرة للعملاء":"Visible to customers"}</small></article>
   <article className="workspace-metric"><span>{ar?"قيد المراجعة":"Pending review"}</span><strong>{listings.filter(x=>x.status==="pending").length}</strong><small>{ar?"بانتظار اعتماد الإدارة":"Awaiting approval"}</small></article>
   <article className="workspace-metric"><span>{ar?"الخدمات المنشورة":"Published services"}</span><strong>{services.length}</strong><small>{ar?"خدمات نشاطك التجاري":"Your business services"}</small></article>
  </div>
  <div className="workspace-completion-panel"><div className="workspace-panel-heading"><div><h2>{ar?"اكتمال حساب التاجر":"Trader account completion"}</h2><p>{accountComplete?(ar?"حسابك مكتمل، كل أدوات التاجر متاحة.":"Your account is complete. All trader tools are unlocked."):(ar?"أكمل البيانات لتحسين ظهور معرضك وثقة العملاء.":"Complete these details to improve your storefront and build buyer confidence.")}</p></div><strong>{completionItems.filter(x=>x.done).length}/{completionItems.length}</strong></div><div className="workspace-completion-list">{completionItems.map(item=><span key={item.label} className={item.done?"is-done":"is-pending"}>{item.done?"✓":"○"} {item.label}</span>)}</div><p className="workspace-hint">{ar?"نسبة اكتمال الحساب إرشادية فقط، ولا تمنعك من إضافة المنتجات أو استخدام أدوات التاجر.":"Account completion is informational only and never blocks product listings or trader tools."}</p></div><div className="workspace-tabs"><button className={activeTab==="profile"?"active":""} aria-current={activeTab==="profile"?"page":undefined} type="button" onClick={()=>setActiveTab("profile")}><Building2 size={17}/>{ar?"بيانات الحساب":"Account details"}</button><button className={activeTab==="listings"?"active":""} aria-current={activeTab==="listings"?"page":undefined} type="button" onClick={()=>setActiveTab("listings")}><PackagePlus size={17}/>{ar?"منتجاتي وإعلاناتي":"My products & listings"}<span>{listings.length}</span></button><button className={activeTab==="services"?"active":""} aria-current={activeTab==="services"?"page":undefined} type="button" onClick={()=>setActiveTab("services")}><BriefcaseBusiness size={17}/>{t.services}<span>{services.length}</span></button><button className={activeTab==="inquiries"?"active":""} aria-current={activeTab==="inquiries"?"page":undefined} type="button" onClick={()=>setActiveTab("inquiries")}><MessageCircle size={17}/>{ar?"استفسارات العملاء":"Customer inquiries"}<span>{inquiries.length}</span></button><button className={activeTab==="reviews"?"active":""} aria-current={activeTab==="reviews"?"page":undefined} type="button" onClick={()=>setActiveTab("reviews")}><Star size={17}/>{ar?"التقييمات":"Reviews"}</button></div>
  {notice&&<div className="workspace-notice" role="status"><CircleCheck size={17}/>{notice}</div>}{error&&<div className="workspace-error-banner" role="alert">{error}</div>}
  {activeTab==="profile"&&(!profileEditing?<div className="workspace-panel workspace-profile-summary">
   <div className="workspace-panel-heading"><div><span className="workspace-kicker">MADAR / {ar?"بيانات النشاط التجاري":"BUSINESS PROFILE"}</span><h2>{t.profile}</h2><p>{ar?"بيانات معرضك للزوار والعملاء — للعرض فقط حتى تختار التعديل.":"Your public storefront details. Read-only until you choose to edit."}</p></div><button type="button" className="workspace-primary" onClick={()=>{setNotice("");setError("");setProfileEditing(true);}}><Pencil size={16}/>{ar?"تعديل البيانات":"Edit details"}</button></div>
   <div className="workspace-profile-identity"><div className="workspace-profile-logo">{business.logo_url?<img src={business.logo_url} alt="" />:<Building2 size={26}/>}</div><div><strong>{business.business_name|| (ar?"اسم المعرض غير مضاف":"Store name not added")}</strong><span>{business.factory_name|| (ar?"اسم المصنع غير مضاف":"Factory name not added")}</span></div></div>
   <div className="workspace-profile-grid">
    <div><span>{ar?"اسم التاجر":"Trader name"}</span><strong>{traderName||"—"}</strong></div>
    <div><span>{t.businessName}</span><strong>{business.business_name||"—"}</strong></div>
    <div><span>{ar?"اسم المصنع":"Factory name"}</span><strong>{business.factory_name||"—"}</strong></div>
    <div><span>{t.phone}</span><strong dir="ltr">{contact.phone||"—"}</strong></div>
    <div><span>{t.whatsapp}</span><strong dir="ltr">{contact.whatsapp||"—"}</strong></div>
    <div><span>{t.governorate} / {t.city}</span><strong>{[business.governorate,business.city].filter(Boolean).join(" — ")||"—"}</strong></div>
    <div className="workspace-profile-wide"><span>{t.facebook}</span><strong>{contact.facebook_url||"—"}</strong></div>
    <div className="workspace-profile-wide"><span>{t.description}</span><p>{business.description||"—"}</p></div>
   </div>
   <div className="workspace-profile-footer"><span>{ar?"بياناتك لا تتغير إلا بعد الضغط على حفظ التعديلات.":"Changes are applied only after you save them."}</span><button type="button" className="secondary-button" onClick={()=>window.open("/profile/"+userId,"_blank","noopener,noreferrer")}>{ar?"معاينة المعرض":"Preview storefront"}</button></div>
  </div>:<form className="workspace-panel workspace-profile-edit" onSubmit={saveProfile}>
   <div className="workspace-panel-heading"><div><span className="workspace-kicker">MADAR / {ar?"تعديل بيانات النشاط":"EDIT BUSINESS PROFILE"}</span><h2>{ar?"تعديل بيانات المعرض":"Edit storefront details"}</h2><p>{t.missing}</p></div><button type="button" className="secondary-button" onClick={()=>{setProfileEditing(false);void load();}}>{ar?"إلغاء":"Cancel"}</button></div>
   <div className="workspace-form-grid">
   <label>{ar?"اسم التاجر":"Trader name"}<input required maxLength={140} value={traderName} onChange={e=>setTraderName(e.target.value)}/></label>
    <label>{t.businessName}<input required maxLength={140} value={business.business_name} onChange={e=>setBusiness(v=>({...v,business_name:e.target.value}))}/></label>
   <label>{ar?"اسم المصنع":"Factory name"}<input required maxLength={140} value={business.factory_name} onChange={e=>setBusiness(v=>({...v,factory_name:e.target.value}))}/></label>
    <label>{t.governorate}<select value={business.governorate} onChange={e=>setBusiness(v=>({...v,governorate:e.target.value}))}><option value="">—</option>{governorates.map(g=><option key={g}>{g}</option>)}</select></label>
   <label>{t.city}<input value={business.city} onChange={e=>setBusiness(v=>({...v,city:e.target.value}))}/></label><label>{t.logo}<input type="url" value={business.logo_url} onChange={e=>setBusiness(v=>({...v,logo_url:e.target.value}))} placeholder="https://…"/></label>
   <label>{t.phone}<input type="tel" value={contact.phone} onChange={e=>setContact(v=>({...v,phone:e.target.value}))} placeholder="+20…"/></label><label>{t.whatsapp}<input type="tel" value={contact.whatsapp} onChange={e=>setContact(v=>({...v,whatsapp:e.target.value}))} placeholder="+20…"/></label><label className="workspace-full">{t.facebook}<input type="url" value={contact.facebook_url} onChange={e=>setContact(v=>({...v,facebook_url:e.target.value}))} placeholder="https://www.facebook.com/…"/></label>
   <label className="workspace-full">{t.description}<textarea rows={4} maxLength={2000} value={business.description} onChange={e=>setBusiness(v=>({...v,description:e.target.value}))}/></label>
  </div><div className="workspace-profile-edit-actions"><button type="button" className="secondary-button" onClick={()=>{setProfileEditing(false);void load();}}>{ar?"إلغاء التعديل":"Discard changes"}</button><button className="workspace-primary" disabled={saving}><Save size={17}/>{saving?t.loading:t.saveProfile}</button></div>
  </form>)}
  {activeTab==="listings"&&<div className={`workspace-columns ${listingPage==="showroom"?"workspace-showroom-page":"workspace-listing-editor-page"}`}>{listingPage==="form"&&<form className="workspace-panel workspace-create-form" onSubmit={createListing}><div className="workspace-listing-form-heading"><div><span className="workspace-kicker">MADAR / {ar?"نشر منتج جديد":"PUBLISH A PRODUCT"}</span><h2>{editingListingId!==null?t.edit:t.addListing}</h2><p>{ar?"قدّم خامتك بشكل احترافي ليصل إليها العملاء بسهولة. أضف التفاصيل والصور ثم راجع إعلانك قبل الإرسال.":"Present your material professionally. Add details and photos, then review your listing before submitting."}</p></div><div className="workspace-listing-heading-meta"><span>{ar?`الخطوة ${listingStep+1} من 3`:`STEP ${listingStep+1} OF 3`}</span>{editingListingId!==null&&<button type="button" className="workspace-edit-cancel" onClick={()=>{resetListingForm();setListingPage("showroom");}}>{t.cancelEdit}</button>}</div></div><div className="workspace-listing-steps" aria-label={ar?"خطوات إضافة الإعلان":"Listing creation steps"}>{(ar?["بيانات المنتج","المواصفات والتسعير","الصور والمراجعة"]:["Product details","Specs & pricing","Photos & review"]).map((label,index)=><button type="button" key={label} className={listingStep===index?"active":listingStep>index?"completed":""} aria-current={listingStep===index?"step":undefined} onClick={()=>{if(index<listingStep)setListingStep(index);else if(index===listingStep+1&&index===1&&listing.title.trim()&&listing.material_name.trim())setListingStep(index);else if(index===listingStep+1&&index===2)setListingStep(index);}}><span>{listingStep>index?"✓":index+1}</span><span className="workspace-listing-step-label">{label}</span></button>)}</div>
   {listingStep===0&&<div className="workspace-listing-step"><label>{t.titleField}<input required maxLength={180} value={listing.title} onChange={e=>setListing(v=>({...v,title:e.target.value}))}/></label>
   <label>{ar?"اسم الخامة / الصنف":"Material name / variety"}<input required maxLength={140} value={listing.material_name} onChange={e=>setListing(v=>({...v,material_name:e.target.value}))} placeholder={ar?"مثال: جلالة فص أو جولدن سينا":"e.g. Galala, Golden Sinai"}/></label>
   <div className="workspace-form-grid workspace-form-grid-two"><label>{ar?"تصنيف الخامة":"Material category"}<select value={listing.material_type} onChange={e=>setListing(v=>({...v,material_type:e.target.value}))}><option value="">{ar?"اختر التصنيف":"Choose category"}</option>{(ar?[["رخام","رخام"],["جرانيت","جرانيت"],["كوارتز","كوارتز"],["ترافرتين","ترافرتين"],["أونيكس","أونيكس"],["حجر جيري","حجر جيري"],["أخرى","أخرى"]]:[["Marble","Marble"],["Granite","Granite"],["Quartz","Quartz"],["Travertine","Travertine"],["Onyx","Onyx"],["Limestone","Limestone"],["Other","Other"]]).map(([label,value])=><option key={value} value={value}>{label}</option>)}</select></label><label>{ar?"اللون":"Color"}<input value={listing.color} onChange={e=>setListing(v=>({...v,color:e.target.value}))}/></label><label>{ar?"النقشة / العروق":"Pattern / veining"}<input value={listing.pattern} onChange={e=>setListing(v=>({...v,pattern:e.target.value}))}/></label><label>{ar?"المنشأ":"Origin"}<select value={listing.origin} onChange={e=>setListing(v=>({...v,origin:e.target.value,origin_country:e.target.value==="imported"?v.origin_country:""}))}><option value="">{ar?"اختر المنشأ":"Choose origin"}</option><option value="egyptian">{ar?"مصري":"Egyptian"}</option><option value="imported">{ar?"مستورد":"Imported"}</option></select></label>{listing.origin==="imported"&&<label>{ar?"بلد المنشأ":"Country of origin"}<input maxLength={100} value={listing.origin_country} onChange={e=>setListing(v=>({...v,origin_country:e.target.value}))} placeholder={ar?"مثال: إيطاليا، تركيا، إسبانيا":"e.g. Italy, Turkey, Spain"}/></label>}<label>{ar?"الفرز":"Grade"}<select value={listing.grade} onChange={e=>setListing(v=>({...v,grade:e.target.value}))}><option value="">{ar?"اختر الفرز":"Choose grade"}</option><option value="الأول">{ar?"فرز أول":"First grade"}</option><option value="الثاني">{ar?"فرز ثاني":"Second grade"}</option><option value="الثالث">{ar?"فرز ثالث":"Third grade"}</option></select></label></div>
   <label>{ar?"وصف المنتج":"Product description"}<textarea rows={3} maxLength={2500} value={listing.description} onChange={e=>setListing(v=>({...v,description:e.target.value}))}/></label></div>}
   {listingStep===1&&<div className="workspace-listing-step"><div className="workspace-form-grid workspace-form-grid-two"><label>{t.price}<input type="number" min="0" step="0.01" value={listing.price} onChange={e=>setListing(v=>({...v,price:e.target.value}))}/></label><label>{t.currency}<select value={listing.currency} onChange={e=>setListing(v=>({...v,currency:e.target.value}))}><option>EGP</option><option>USD</option><option>EUR</option></select></label>
    <label>{t.unit}<select value={listing.unit} onChange={e=>setListing(v=>({...v,unit:e.target.value}))}>{units.map(([v])=><option key={v}>{v}</option>)}</select></label><label>{t.quantity}<input type="number" min="0" step="0.01" value={listing.quantity} onChange={e=>setListing(v=>({...v,quantity:e.target.value}))}/></label>
    <label>{t.finish}<input value={listing.finish} onChange={e=>setListing(v=>({...v,finish:e.target.value}))}/></label><label>{t.thickness}<input type="number" min="0.4" max="100" step="0.1" value={listing.thickness_cm} onChange={e=>setListing(v=>({...v,thickness_cm:e.target.value}))}/></label><label>{ar?"المقاسات المتوفرة (افصل بينها بفاصلة)":"Available sizes (separate with commas)"}<textarea rows={2} value={listing.dimensions} onChange={e=>setListing(v=>({...v,dimensions:e.target.value}))} placeholder={ar?"مثال: 60×60، 120×60، لوح 280×160 سم":"e.g. 60×60, 120×60, slab 280×160 cm"}/></label></div>
   </div>}
   {listingStep===2&&<div className="workspace-listing-step workspace-listing-media-step"><div className="workspace-media-intro"><div><span className="workspace-kicker">{ar?"معرض صور المنتج":"PRODUCT GALLERY"}</span><h3>{ar?"خلّي خامتك تتكلم بالصورة":"Let the material speak for itself"}</h3><p>{ar?"الصورة الواضحة بتساعد العميل يشوف اللون والعروق والتشطيب قبل التواصل معاك.":"Clear photos help buyers assess the color, veining and finish before contacting you."}</p></div><strong>{existingListingImages.length+listingFiles.length}<small> / 5</small></strong></div><div className="workspace-media-upload"><label className="workspace-image-upload"><ImagePlus size={25}/><strong>{ar?"إضافة صور للخامة":"Add product photos"}</strong><span>{ar?"اختار صور من جهازك — حتى 5 صور إجمالًا":"Choose images from your device — up to 5 in total"}</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={existingListingImages.length+listingFiles.length>=5} onChange={e=>{const remaining=Math.max(0,5-existingListingImages.length-listingFiles.length);const picked=Array.from(e.target.files??[]).slice(0,remaining);setListingFiles(v=>[...v,...picked]);e.currentTarget.value="";}}/><small>{ar?"JPG أو PNG أو WebP • يتم تحسين حجم الصور تلقائيًا":"JPG, PNG or WebP • Images are optimized automatically"}</small></label><label className="workspace-camera-upload"><ImagePlus size={18}/><span>{ar?"التقاط صورة بالكاميرا":"Take a photo"}</span><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" disabled={existingListingImages.length+listingFiles.length>=5} onChange={e=>{const picked=Array.from(e.target.files??[]).slice(0,1);setListingFiles(v=>[...v,...picked].slice(0,Math.max(0,5-existingListingImages.length)));e.currentTarget.value="";}}/></label></div>{(existingListingImages.length>0||listingFiles.length>0)&&<div className="workspace-image-previews">{existingListingImages.map((url,index)=><div key={url}><img src={url} alt="" /><button type="button" onClick={()=>setExistingListingImages(v=>v.filter((_,i)=>i!==index))} aria-label={t.removeImage}><X size={14}/></button></div>)}{listingFiles.map((file,index)=><div key={`${file.name}-${file.lastModified}-${index}`}><img src={filePreviewUrls[index]} alt="" /><button type="button" onClick={()=>setListingFiles(v=>v.filter((_,i)=>i!==index))} aria-label={t.removeImage}><X size={14}/></button></div>)}</div>}<label>{t.availability}<select value={listing.availability} onChange={e=>setListing(v=>({...v,availability:e.target.value}))}><option value="in_stock">{t.inStock}</option><option value="limited">{t.limited}</option><option value="on_order">{t.onOrder}</option></select></label><p className="workspace-hint">{ar?"استخدم صورًا واضحة من زوايا مختلفة، وأظهر اللون والعروق والتشطيب الحقيقي للخامة.":"Use clear photos from multiple angles to show the true color, veining and finish."}</p></div>}
   <div className="workspace-listing-step-actions">{listingStep>0&&<button type="button" className="secondary-button" onClick={()=>setListingStep(v=>Math.max(0,v-1))}>{ar?"السابق":"Back"}</button>}{listingStep<2?<button type="button" className="workspace-primary" onClick={()=>{if(listingStep===0&&(!listing.title.trim()||!listing.material_name.trim())){setError(ar?"اكتب عنوان الإعلان واسم الخامة أولًا.":"Enter a listing title and material name first.");return;}setError("");setListingStep(v=>Math.min(2,v+1));}}>{ar?"الخطوة التالية":"Continue"}</button>:<button className="workspace-primary" disabled={saving}><PackagePlus size={17}/>{saving?t.loading:editingListingId!==null?t.saveEdit:t.publish}</button>}</div><p className="workspace-hint">{t.thicknessHelp} {t.note}</p></form>}
   {listingPage==="showroom"&&<div className="workspace-panel workspace-list-panel"><div className="workspace-panel-heading"><div><h2>{ar?"إدارة منتجاتي وإعلاناتي":"Manage my products & listings"} ({listings.length})</h2><p>{ar?"عدّل بيانات أي منتج، أوقف نشره مؤقتًا، أو احذفه من معرضك.":"Edit a product, pause its listing, or remove it from your storefront."}</p></div><button type="button" className="workspace-primary" onClick={()=>{resetListingForm();setActiveTab("listings");setListingPage("form");}}><PackagePlus size={16}/>{ar?"إضافة منتج":"Add product"}</button></div>{listings.length===0?<div className="workspace-empty">{t.noListings}</div>:<div className="workspace-records">{listings.map(item=><article className="workspace-record" key={item.id}>{(item.image_urls?.[0]||item.image_url)?<img src={item.image_urls?.[0]||item.image_url||""} alt="" loading="lazy"/>:<div className="workspace-record-placeholder"><PackagePlus/></div>}
    <div className="workspace-record-main"><strong>{item.title}</strong><span>{item.price===null?"—":Number(item.price).toLocaleString()+" "+item.currency+" / "+(item.unit||"—")}</span><small>{t.quantity}: {item.quantity??"—"}</small>{(item.image_urls?.length||item.image_url)&&<small>{item.image_urls?.length||1} {ar?"صور":"images"}</small>}<small>{t.thickness}: {item.thickness_cm!==null&&item.thickness_cm!==undefined?`${Number(item.thickness_cm).toLocaleString(ar?"ar-EG":"en-US")} سم`:"—"}</small><small className="workspace-status"><Clock3 size={13}/>{statusLabel(item.status)}</small></div>
    <div className="workspace-record-actions"><button type="button" onClick={()=>editListing(item)}><Pencil size={15}/>{t.edit}</button>{["active","paused"].includes(item.status)&&<button type="button" onClick={()=>void changeListingStatus(item)}>{item.status==="active"?t.pause:t.resume}</button>}<button type="button" className="workspace-delete" onClick={()=>void removeListing(item.id)} aria-label={t.delete}><Trash2 size={15}/></button></div></article>)}</div>}</div>}</div>}
  {activeTab==="reviews"&&userId&&<TraderReviews traderId={userId} viewerId={userId} language={language} />}
  {activeTab==="inquiries"&&<div className="workspace-panel workspace-list-panel"><h2>{ar?"استفسارات العملاء":"Customer inquiries"} ({inquiries.length})</h2>{inquiries.length===0?<div className="workspace-empty">{ar?"لا توجد استفسارات واردة حتى الآن.":"No customer inquiries yet."}</div>:<div className="workspace-records">{inquiries.map(item=><article className="workspace-inquiry" key={item.id}><strong>{item.listing?.title||("Listing #"+item.listing_id)}</strong><p>{item.message}</p>{item.quantity!==null&&<small>{ar?"الكمية المطلوبة:":"Requested quantity:"} {item.quantity} {item.listing?.unit||""}</small>}<small>{new Date(item.created_at).toLocaleString(ar?"ar-EG":"en-US")}</small><textarea rows={3} maxLength={2000} placeholder={ar?"اكتب ردك على العميل":"Write your response to the buyer"} value={replyDrafts[item.id]??item.response??""} onChange={e=>setReplyDrafts(v=>({...v,[item.id]:e.target.value}))}/><button type="button" className="workspace-primary" onClick={()=>void saveInquiryReply(item.id)}><MessageCircle size={16}/>{ar?"إرسال الرد":"Send response"}</button><small className="workspace-status">{item.status==="answered"?(ar?"تم الرد":"Answered"):(ar?"جديد":"New")}</small></article>)}</div>}</div>}
  {activeTab==="services"&&<div className="workspace-columns"><form className="workspace-panel workspace-create-form" onSubmit={createService}><h2>{t.addService}</h2>
   <label>{t.serviceTitle}<input required maxLength={140} value={service.title} onChange={e=>setService(v=>({...v,title:e.target.value}))}/></label>
   <label>{t.serviceType}<select value={service.service_type} onChange={e=>setService(v=>({...v,service_type:e.target.value}))}>{serviceTypes.map(s=><option key={s} value={s}>{t[s as keyof typeof t]}</option>)}</select></label>
   <label>{t.governorate}<select value={service.governorate} onChange={e=>setService(v=>({...v,governorate:e.target.value}))}><option value="">—</option>{governorates.map(g=><option key={g}>{g}</option>)}</select></label>
   <label>{t.serviceDescription}<textarea rows={4} maxLength={2000} value={service.description} onChange={e=>setService(v=>({...v,description:e.target.value}))}/></label><button className="workspace-primary" disabled={saving}><BriefcaseBusiness size={17}/>{saving?t.loading:t.addService}</button></form>
   <div className="workspace-panel workspace-list-panel"><div className="workspace-panel-heading"><div><h2>{ar?"إدارة خدماتي":"Manage my services"} ({services.length})</h2><p>{ar?"يمكنك إيقاف الخدمة أو حذفها من المعرض في أي وقت.":"Pause or remove a service from your storefront at any time."}</p></div></div>{services.length===0?<div className="workspace-empty">{t.noServices}</div>:<div className="workspace-records">{services.map(item=><article className="workspace-record workspace-service-record" key={item.id}><div className="workspace-record-placeholder"><BriefcaseBusiness/></div><div className="workspace-record-main"><strong>{item.title}</strong><span>{t[item.service_type as keyof typeof t]||item.service_type}</span><small><MapPin size={13}/>{item.governorate||"—"}</small><small className="workspace-status">{statusLabel(item.status)}</small></div><div className="workspace-record-actions"><button type="button" onClick={()=>void changeServiceStatus(item)}>{item.status==="active"?t.pause:t.resume}</button><button type="button" className="workspace-delete" onClick={()=>void removeService(item.id)}><Trash2 size={15}/></button></div></article>)}</div>}</div></div>}
 </section>;
}
