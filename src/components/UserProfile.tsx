import { useEffect, useState, type ChangeEvent } from "react";
import { Camera, Save, UserRound, BadgeCheck, Building2, MessageCircle, Copy, QrCode, Images, ShieldCheck, PackagePlus, Trash2, Phone } from "lucide-react";
import QRCode from "qrcode";
import { supabase } from "../lib/supabase";
import { optimizeImage } from "../lib/optimizeImage";
import TraderReviews from "./TraderReviews";
import MadarImageFallback from "./MadarImageFallback";

type Language = "AR" | "EN";
const governorates = [
  { ar: "القاهرة", en: "Cairo" }, { ar: "الجيزة", en: "Giza" }, { ar: "الإسكندرية", en: "Alexandria" },
  { ar: "القليوبية", en: "Qalyubia" }, { ar: "الشرقية", en: "Sharqia" }, { ar: "الغربية", en: "Gharbia" },
  { ar: "المنوفية", en: "Monufia" }, { ar: "الدقهلية", en: "Dakahlia" }, { ar: "البحيرة", en: "Beheira" },
  { ar: "كفر الشيخ", en: "Kafr El Sheikh" }, { ar: "دمياط", en: "Damietta" }, { ar: "بورسعيد", en: "Port Said" },
  { ar: "الإسماعيلية", en: "Ismailia" }, { ar: "السويس", en: "Suez" }, { ar: "شمال سيناء", en: "North Sinai" },
  { ar: "جنوب سيناء", en: "South Sinai" }, { ar: "الفيوم", en: "Fayoum" }, { ar: "بني سويف", en: "Beni Suef" },
  { ar: "المنيا", en: "Minya" }, { ar: "أسيوط", en: "Assiut" }, { ar: "سوهاج", en: "Sohag" },
  { ar: "قنا", en: "Qena" }, { ar: "الأقصر", en: "Luxor" }, { ar: "أسوان", en: "Aswan" },
  { ar: "البحر الأحمر", en: "Red Sea" }, { ar: "الوادي الجديد", en: "New Valley" }, { ar: "مطروح", en: "Matrouh" },
];
type Profile = {
  user_id: string; full_name: string | null; avatar_url: string | null; bio: string | null;
  city: string | null; governorate: string | null; phone: string | null; whatsapp: string | null; account_type: string | null;
  business_name: string | null; business_description: string | null; business_logo_url: string | null; is_verified: boolean | null; trader_code: string | null;
};


function formatQrPhone(phone: string): string {
  const normalized = (phone || "").replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabic = "٠١٢٣٤٥٦٧٨٩";
    const persian = "۰۱۲۳۴۵۶۷۸۹";
    const index = arabic.indexOf(digit);
    return String(index >= 0 ? index : persian.indexOf(digit));
  }).trim();
  const digits = normalized.replace(/\D/g, "");
  if (/^01[0125]\d{8}$/.test(digits)) return digits.slice(0, 3) + " " + digits.slice(3, 7) + " " + digits.slice(7);
  if (/^201[0125]\d{8}$/.test(digits)) return "+20 " + digits.slice(2, 4) + " " + digits.slice(4, 8) + " " + digits.slice(8);
  if (/^00201[0125]\d{8}$/.test(digits)) return "+20 " + digits.slice(4, 6) + " " + digits.slice(6, 10) + " " + digits.slice(10);
  return normalized || "";
}

async function createBrandedQr(value: string, kind: "profile" | "gallery", ar: boolean, traderCode: string, traderPhone: string, traderName: string, businessName: string): Promise<string> {
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, value, {
    width: 520, margin: 4, errorCorrectionLevel: "H",
    color: { dark: "#102f2b", light: "#ffffff" },
  });

  // Printer-friendly white trader card.
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 1160;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 760, 1040);
  ctx.strokeStyle = "#c9a96e";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 724, 1124);
  ctx.strokeStyle = "#e8dfcd";
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, 700, 1100);

  const brandLogo = new Image();
  await new Promise<void>((resolve, reject) => {
    brandLogo.onload = () => resolve();
    brandLogo.onerror = () => reject(new Error("Could not load MADAR logo"));
    brandLogo.src = "/madar-icon-light.svg?v=2";
  });

  // Restore the complete platform logo lockup without a colored plaque.
  ctx.drawImage(brandLogo, 290, 30, 180, 84);
  ctx.textAlign = "center";
  ctx.direction = "ltr";
  ctx.fillStyle = "#102f2b";
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText("MADAR", 380, 143);
  ctx.fillStyle = "#102f2b";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.direction = "rtl";
  ctx.fillText("إمبراطورية الأحجار", 380, 166);
  ctx.fillStyle = "#a77d39";
  ctx.font = "bold 12px Arial, sans-serif";
  ctx.direction = "ltr";
  ctx.letterSpacing = "1.5px";
  ctx.fillText("EMPIRE OF STONES", 380, 187);
  ctx.letterSpacing = "0px";

  ctx.fillStyle = "#26352f";
  ctx.font = "bold 21px Arial, sans-serif";
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.fillText(ar ? "بطاقة التاجر" : "TRADER CARD", 380, 218);

  // A clear merchant identity header gives every printed QR card its owner.
  const displayBusinessName = (businessName || traderName || "").trim();
  const displayTraderName = (traderName || "").trim();
  ctx.fillStyle = "#fbfaf7";
  ctx.strokeStyle = "#e7dfd0";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(58, 234, 644, 116, 14); ctx.fill(); ctx.stroke();
  ctx.textAlign = "center";
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.fillStyle = "#94713b";
  ctx.font = "bold 14px Arial, sans-serif";
  ctx.fillText(ar ? "اسم التاجر / المعرض" : "TRADER / BUSINESS NAME", 380, 263);
  ctx.fillStyle = "#18352d";
  ctx.font = "bold 27px Arial, sans-serif";
  ctx.fillText(displayBusinessName || (ar ? "اسم التاجر" : "Trader name"), 380, 302, 590);
  if (displayTraderName && displayBusinessName && displayTraderName !== displayBusinessName) {
    ctx.fillStyle = "#66736c";
    ctx.font = "14px Arial, sans-serif";
    ctx.fillText((ar ? "بواسطة: " : "Managed by: ") + displayTraderName, 380, 330, 590);
  }

  // Balanced contact and trader-code panels follow the merchant identity.
  const phoneLabel = ar ? "رقم التليفون" : "PHONE";
  const traderLabel = ar ? "كود التاجر" : "TRADER CODE";
  ctx.fillStyle = "#fbfaf7";
  ctx.strokeStyle = "#e7dfd0";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(58, 366, 310, 104, 13); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(392, 366, 310, 104, 13); ctx.fill(); ctx.stroke();
  ctx.textAlign = "center";
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.fillStyle = "#94713b";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillText(phoneLabel, 213, 399);
  ctx.fillText(traderLabel, 547, 399);
  ctx.fillStyle = "#18352d";
  ctx.font = "bold 19px Arial, sans-serif";
  ctx.direction = "ltr";
  const formattedPhone = formatQrPhone(traderPhone);
  ctx.fillText(formattedPhone || (ar ? "غير مضاف" : "Not provided"), 213, 438, 280);
  ctx.fillText(traderCode || "—", 547, 438, 280);

  ctx.textAlign = "center";
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.fillStyle = "#26352f";
  ctx.font = "bold 19px Arial, sans-serif";
  ctx.fillText(
    ar ? (kind === "profile" ? "امسح الرمز لزيارة حساب التاجر" : "امسح الرمز لفتح معرض الأحجار")
       : (kind === "profile" ? "SCAN TO VIEW TRADER PROFILE" : "SCAN TO OPEN STONE GALLERY"),
    380, 516, 680
  );

  const qrSize = 440;
  const qrX = (760 - qrSize) / 2;
  const qrY = 538;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 16);
  ctx.fill();
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  // Keep the QR modules completely unobstructed for reliable scanning.

  // Platform website address replaces the repeated trader code at the bottom.
  const platformUrl = window.location.origin;
  ctx.fillStyle = "#f8f7f3";
  ctx.strokeStyle = "#d8c69f";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(58, 994, 644, 82, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = "right";
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.fillStyle = "#94713b";
  ctx.font = "bold 16px Arial, sans-serif";
  ctx.fillText(ar ? "رابط المنصة" : "PLATFORM WEBSITE", 670, 1025);
  ctx.textAlign = "center";
  ctx.direction = "ltr";
  ctx.fillStyle = "#18352d";
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillText(platformUrl, 380, 1059, 590);

  return canvas.toDataURL("image/png");
}

export default function UserProfile({ language, profileId, viewerId, onDashboard, onAddProduct, onMessage }: {
  language: Language; profileId: string | null; viewerId: string | null; onDashboard: () => void; onAddProduct: () => void; onMessage: (traderId: string) => void;
}) {
  const ar = language === "AR";
  const own = Boolean(profileId && viewerId && profileId === viewerId);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [gallery, setGallery] = useState<Array<{id:number;title:string;image_url:string|null;image_urls?:string[]|null;video_urls?:string[]|null;price:number|string|null;currency:string;unit:string}>>([]);
  const [profileQr, setProfileQr] = useState("");
  const [galleryQr, setGalleryQr] = useState("");
  const completionItems = profile?.account_type === "trader"
    ? [
        { key: "traderName", done: Boolean(name.trim()) },
        { key: "factoryName", done: Boolean(businessName.trim()) },
        { key: "photo", done: Boolean(avatar) },
        { key: "phone", done: Boolean(phone.trim()) },
      ]
    : [
        { key: "name", done: Boolean(name.trim()) },
        { key: "bio", done: Boolean(bio.trim()) },
        { key: "location", done: Boolean(city.trim() || governorate.trim()) },
      ];
  const completionDone = completionItems.filter((item) => item.done).length;
  const completionPercent = Math.min(100, Math.round((completionDone / completionItems.length) * 100));

  async function load() {
    if (!supabase || !profileId) { setLoading(false); return; }
    setLoading(true);
    setError("");
    try {
    const publicResult = await supabase.from("hf_public_profiles").select("*").eq("user_id", profileId).maybeSingle();
    if (publicResult.error && !own) {
      setError(ar ? "تعذر تحميل الملف الشخصي." : "Unable to load profile.");
      setLoading(false);
      return;
    }

    let row = publicResult.data as Profile | null;
    // Own-profile fallback: keep a user's page usable even if a legacy account
    // has not yet been backfilled into the public-profile mirror table.
    if (own) {
      const [baseResult, rolesResult, businessResult] = await Promise.all([
        supabase.from("hf_profiles").select("full_name,avatar_url,bio,website,city,governorate,phone,whatsapp").eq("user_id", profileId).maybeSingle(),
        supabase.from("hf_account_roles").select("account_type").eq("user_id", profileId).order("created_at", { ascending: false }),
        supabase.from("hf_business_profiles").select("business_name,description,logo_url,is_verified,city,governorate").eq("user_id", profileId).maybeSingle(),
      ]);
      const base = baseResult.data;
      const role = rolesResult.data?.[0]?.account_type ?? row?.account_type ?? null;
      const business = businessResult.data;
      row = {
        user_id: profileId,
        full_name: row?.full_name ?? base?.full_name ?? null,
        avatar_url: row?.avatar_url ?? base?.avatar_url ?? null,
        bio: row?.bio ?? base?.bio ?? null,
        city: row?.city ?? business?.city ?? base?.city ?? null,
        governorate: row?.governorate ?? business?.governorate ?? base?.governorate ?? null,
        phone: row?.phone ?? base?.phone ?? null,
        whatsapp: row?.whatsapp ?? base?.whatsapp ?? null,
        account_type: role,
        business_name: row?.business_name ?? business?.business_name ?? null,
        business_description: row?.business_description ?? business?.description ?? null,
        business_logo_url: row?.business_logo_url ?? business?.logo_url ?? null,
        is_verified: row?.is_verified ?? business?.is_verified ?? false,
        trader_code: row?.trader_code ?? null,
      };
    }

    if (row?.account_type === "trader") {
      const [contactResult, legacyContactResult, listingsResult] = await Promise.all([
        supabase.from("hf_seller_contacts").select("phone,whatsapp").eq("user_id", profileId).maybeSingle(),
        supabase.from("hf_profiles").select("phone,whatsapp").eq("user_id", profileId).maybeSingle(),
        supabase.from("hf_listings").select("id,title,image_url,image_urls,video_urls,price,currency,unit").eq("seller_id", profileId).eq("status", "active").order("created_at", { ascending: false }),
      ]);
      setPhone(contactResult.data?.phone || legacyContactResult.data?.phone || row?.phone || "");
      setWhatsapp(contactResult.data?.whatsapp || legacyContactResult.data?.whatsapp || row?.whatsapp || "");
      setGallery((listingsResult.data || []) as Array<{id:number;title:string;image_url:string|null;image_urls?:string[]|null;video_urls?:string[]|null;price:number|string|null;currency:string;unit:string}>);
    } else { setPhone(""); setWhatsapp(""); setGallery([]); }
    setProfile(row);
    setName(row?.full_name || "");
    setAvatar(row?.avatar_url || "");
    setBio(row?.bio || "");
    setCity(row?.city || "");
    setGovernorate(row?.governorate || "");
    setBusinessName(row?.business_name || "");
    setBusinessDescription(row?.business_description || "");
    if (!row && !own) setError(ar ? "الملف الشخصي غير متاح." : "Profile not available.");
    } catch (loadError) {
      console.error("MADAR profile loading failed:", loadError);
      setError(ar ? "تعذر تحميل الملف الشخصي بسبب مشكلة اتصال. حاول إعادة المحاولة." : "Profile loading failed due to a connection problem. Please retry.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void load(); }, [profileId, viewerId]);

  const profileUrl = profileId ? `${window.location.origin}/profile/${encodeURIComponent(profileId)}` : "";
  const galleryUrl = profileUrl ? `${profileUrl}#gallery` : "";

  useEffect(() => {
    if (own || profile?.account_type !== "trader" || !profileId) return;
    const publicName = businessName || name || (ar ? "تاجر MADAR" : "MADAR trader");
    const description = (businessDescription || bio || (ar ? "تعرّف على " + publicName + " ومنتجاته المنشورة على منصة MADAR." : "Discover " + publicName + " and published products on MADAR.")).slice(0, 155);
    document.title = publicName + " | MADAR";
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = window.location.origin + "/profile/" + encodeURIComponent(profileId);
    return () => { document.title = "MADAR — Empire of Stones"; };
  }, [own, profile?.account_type, profileId, businessName, name, businessDescription, bio, ar]);

  // Wait until the public trader listings are rendered before jumping to the
  // showroom section from a shared link or QR scan.
  useEffect(() => {
    if (!loading && profile?.account_type === "trader" && window.location.hash === "#gallery") {
      const timer = window.setTimeout(() => {
        document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [loading, profile?.account_type, profileId, gallery.length]);
  useEffect(() => {
    if (profile?.account_type !== "trader" || !profileUrl) { setProfileQr(""); setGalleryQr(""); return; }
    let cancelled = false;
    void Promise.all([
      createBrandedQr(profileUrl, "profile", ar, profile?.trader_code || "", phone || (ar ? "غير مضاف" : "Not provided"), name, businessName),
      createBrandedQr(galleryUrl, "gallery", ar, profile?.trader_code || "", phone || (ar ? "غير مضاف" : "Not provided"), name, businessName),
    ]).then(([accountCode, galleryCode]) => {
      if (!cancelled) { setProfileQr(accountCode); setGalleryQr(galleryCode); }
    }).catch((qrError) => {
      console.error("Branded QR generation failed:", qrError);
      if (!cancelled) setError(ar ? "تعذر إنشاء صورة QR؛ حاول تحديث الصفحة." : "Could not generate QR images. Please refresh.");
    });
    return () => { cancelled = true; };
  }, [profile?.account_type, profile?.trader_code, profile?.business_name, name, phone, whatsapp, profileUrl, galleryUrl, ar]);

  function whatsappHref() {
    const digits = whatsapp.replace(/\D/g, "");
    const international = digits.startsWith("00") ? digits.slice(2) : digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
    return international ? `https://wa.me/${international}` : "";
  }
  function phoneHref() {
    const digits = phone.replace(/\D/g, "");
    const international = digits.startsWith("00") ? digits.slice(2) : digits.startsWith("0") ? `20${digits.slice(1)}` : digits;
    return international ? `tel:+${international}` : "";
  }
  async function copyLink(value: string) {
    try { await navigator.clipboard.writeText(value); setNotice(ar ? "تم نسخ الرابط." : "Link copied."); }
    catch { setError(ar ? "تعذر نسخ الرابط؛ انسخه من شريط العنوان." : "Could not copy the link."); }
  }
  async function copyTraderPhone() {
    const value = phone.trim();
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setNotice(ar ? "تم نسخ رقم الهاتف." : "Phone number copied."); }
    catch { setError(ar ? "تعذر نسخ رقم الهاتف." : "Could not copy the phone number."); }
  }

  async function copyTraderCode() {
    if (!profile?.trader_code) return;
    try { await navigator.clipboard.writeText(profile.trader_code); setNotice(ar ? "تم نسخ كود التاجر." : "Trader code copied."); }
    catch { setError(ar ? "تعذر نسخ الكود." : "Could not copy the code."); }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file || !supabase || !viewerId) return;
    setBusy(true); setError("");
    let optimizedFile: File;
    try {
      optimizedFile = await optimizeImage(file, { maxDimension: 900, maxBytes: 1_200_000 });
    } catch {
      setError(ar ? "تعذر تجهيز الصورة. جرّب صورة JPG أو PNG أو WEBP أصغر." : "Could not optimize this photo. Try a smaller JPG, PNG or WebP image.");
      setBusy(false);
      return;
    }
    const path = viewerId + "/" + crypto.randomUUID() + ".webp";
    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, optimizedFile, { contentType: optimizedFile.type });
    if (uploadError) { setError(ar ? "تعذر رفع الصورة." : "Image upload failed."); setBusy(false); return; }
    const url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    // Update an existing profile first. Some legacy accounts have a profile row
    // but lack the INSERT/UPSERT policy needed by PostgREST's conflict path.
    const { data: updatedProfile, error: updateError } = await supabase
      .from("hf_profiles")
      .update({ avatar_url: url, updated_at: new Date().toISOString() })
      .eq("user_id", viewerId)
      .select("user_id")
      .maybeSingle();

    let saveError = updateError;
    if (!saveError && !updatedProfile) {
      const { error: insertError } = await supabase.from("hf_profiles").insert({
        user_id: viewerId,
        avatar_url: url,
        updated_at: new Date().toISOString(),
      });
      saveError = insertError;
    }

    if (saveError) {
      console.error("Profile avatar save failed:", saveError);
      // Keep the uploaded URL in the editor so the user can retry with Save.
      setAvatar(url);
      setError(ar
        ? "تم رفع الصورة بنجاح، لكن تعذر ربطها بملفك. اضغط «حفظ التغييرات» للمحاولة مرة أخرى."
        : "The image uploaded, but could not be linked to your profile. Use Save changes to retry.");
    } else {
      setAvatar(url);
      window.dispatchEvent(new CustomEvent("madar:profile-avatar-updated", { detail: { userId: viewerId, url } }));
      setNotice(ar ? "تم رفع الصورة وحفظها في ملفك." : "Photo uploaded and saved to your profile.");
      await load();
    }
    setBusy(false);
  }

  async function deleteAvatar() {
    if (!supabase || !viewerId || !own || !avatar || busy) return;
    const confirmed = window.confirm(ar ? "هل تريد حذف صورتك الشخصية؟ سيظهر الشكل الافتراضي بدلًا منها." : "Delete your profile photo? The default profile image will be shown.");
    if (!confirmed) return;
    setBusy(true); setError(""); setNotice("");
    const previousUrl = avatar;
    const { error: updateError } = await supabase
      .from("hf_profiles")
      .update({ avatar_url: null, updated_at: new Date().toISOString() })
      .eq("user_id", viewerId);
    if (updateError) {
      console.error("Profile avatar deletion failed:", updateError);
      setError(ar ? "تعذر حذف الصورة. حاول مرة أخرى." : "Could not delete the photo. Please try again.");
      setBusy(false);
      return;
    }
    // Remove only files owned by the current user in the avatars bucket.
    // External OAuth photos and unrelated business logos are left untouched.
    try {
      const marker = "/storage/v1/object/public/avatars/";
      const markerIndex = previousUrl.indexOf(marker);
      if (markerIndex >= 0) {
        const objectPath = decodeURIComponent(previousUrl.slice(markerIndex + marker.length).split("?")[0]);
        if (objectPath.startsWith(viewerId + "/")) {
          await supabase.storage.from("avatars").remove([objectPath]);
        }
      }
    } catch (storageError) {
      console.warn("Avatar file cleanup was not completed:", storageError);
    }
    setAvatar("");
    window.dispatchEvent(new CustomEvent("madar:profile-avatar-updated", { detail: { userId: viewerId, url: null } }));
    setNotice(ar ? "تم حذف الصورة الشخصية." : "Profile photo deleted.");
    setBusy(false);
    await load();
  }

  async function save() {
    if (!supabase || !viewerId || !own) return;
    setBusy(true); setError(""); setNotice("");
    const { error: profileError } = await supabase.from("hf_profiles").upsert({
      user_id: viewerId, full_name: name.trim() || null, avatar_url: avatar || null,
      bio: bio.trim() || null, city: city.trim() || null,
      governorate: governorate.trim() || null, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    if (profileError) { setError(ar ? "تعذر حفظ الملف الشخصي." : "Could not save profile."); setBusy(false); return; }
    if (profile?.account_type === "trader") {
      if (!businessName.trim()) {
        setError(ar ? "اكتب اسم النشاط التجاري قبل الحفظ." : "Enter your business name before saving.");
        setBusy(false);
        return;
      }
      const payload = {
        user_id: viewerId,
        business_name: businessName.trim(),
        business_type: "trader",
        description: businessDescription.trim() || null,
        city: city.trim() || null,
        governorate: governorate.trim() || null,
        country: "Egypt",
        updated_at: new Date().toISOString(),
      };
      const { error: businessError } = await supabase
        .from("hf_business_profiles")
        .upsert(payload, { onConflict: "user_id,business_type" });
      if (businessError) {
        console.error("Business profile save error:", businessError);
        setError(ar ? "تم حفظ بياناتك الشخصية، لكن تعذر حفظ بيانات النشاط التجاري." : "Personal details were saved, but business details could not be saved.");
        setBusy(false);
        return;
      }
    }
    setBusy(false);
    setEditing(false);
    setNotice(ar ? "تم حفظ التغييرات." : "Changes saved.");
    await load();
  }

  if (loading) return <div className="catalog-status">{ar ? "جارٍ تحميل الملف الشخصي..." : "Loading profile..."}</div>;
  if (!profileId) return <div className="catalog-status">{ar ? "سجّل الدخول لفتح ملفك الشخصي." : "Sign in to open your profile."}</div>;
  return <section className="madar-profile-page" dir={ar ? "rtl" : "ltr"}>
    {own && <header className="madar-account-welcome">
      <div className="madar-account-welcome-copy">
        <span className="madar-account-kicker"><span /> {ar ? "مساحتك الخاصة" : "MADAR PRIVATE SPACE"}</span>
        <h1>{ar ? "مساحتك الخاصة في مدار" : "Your MADAR space"}</h1>
        <p>{ar ? "تحكّم في هويتك، وبياناتك، وحضورك داخل إمبراطورية الأحجار." : "Manage your identity, details and presence across the Empire of Stones."}</p>
      </div>
      <div className="madar-account-completion" aria-label={ar ? "اكتمال الملف الشخصي" : "Profile completion"}>
        <div className="madar-account-completion-ring" style={{ background: `conic-gradient(#e5c48b ${completionPercent * 3.6}deg, rgba(255,255,255,.17) 0deg)` }}><strong>{completionPercent}%</strong><span>{ar ? "اكتمال الملف" : "PROFILE"}</span></div>
        <div className="madar-account-completion-copy"><strong>{ar ? "قوة الملف الشخصي" : "Profile strength"}</strong><span>{ar ? "كل معلومة مكتملة تساعد العملاء على الثقة في حسابك." : "A complete profile helps customers trust your business."}</span><small>{completionDone} / {completionItems.length} {ar ? "بيانات مكتملة" : "details completed"}</small><div className="madar-account-progress"><i style={{ width: `${completionPercent}%` }} /></div></div>
      </div>
    </header>}
    <div className="madar-profile-card">
      <aside className="madar-profile-aside">
        <MadarImageFallback src={avatar || null} variant="profile" className="madar-profile-avatar" alt={name || "MADAR profile"} />
        <h1 className="madar-profile-name">{name || (ar ? "عضو MADAR" : "MADAR Member")}</h1>
        <span className="madar-profile-role">{profile?.account_type === "trader" ? <Building2 size={15} /> : <UserRound size={15} />}{profile?.account_type === "trader" ? (ar ? "تاجر معتمد على MADAR" : "MADAR Trader") : (ar ? "عضو مجتمع MADAR" : "MADAR Community Member")}{profile?.is_verified && <BadgeCheck size={16} />}</span>
        {profile?.account_type === "trader" && profile.business_logo_url && <img className="madar-profile-business-logo" src={profile.business_logo_url} alt="" />}
        {profile?.business_name && <strong>{profile.business_name}</strong>}
        {own && profile?.account_type === "trader" && <div className="madar-profile-workspace-actions"><button className="secondary-button madar-profile-workspace-link" onClick={onDashboard} type="button"><Building2 size={16}/>{ar ? "إدارة المعرض" : "Manage storefront"}</button><button className="primary-button madar-profile-add-product" onClick={onAddProduct} type="button"><PackagePlus size={16}/>{ar ? "إضافة منتج جديد" : "Add new product"}</button></div>}
      </aside>
      <div className="madar-profile-main">
        <div className="madar-profile-main-heading"><div><span className="eyebrow">MADAR / {ar ? "الملف الشخصي" : "PROFILE"}</span><h2>{own ? (ar ? "إدارة حسابك" : "Account settings") : (ar ? "الملف العام" : "Public profile")}</h2></div>{profile?.is_verified && <span className="madar-profile-verified"><BadgeCheck size={16}/>{ar ? "حساب موثّق" : "Verified account"}</span>}</div>
        {error && <p className="madar-profile-notice madar-profile-error" role="alert">{error}</p>}
        {!own ? <>
          <div className="madar-public-profile-title-row"><h2>{profile?.business_name || name || (ar ? "ملف العضو" : "Member profile")}</h2>{profile?.account_type === "trader" && <div className="madar-public-trader-actions">{profile.trader_code && <span className="madar-trader-code-chip"><span>{ar ? "كود التاجر" : "Trader ID"}</span><strong dir="ltr">{profile.trader_code}</strong></span>}{whatsappHref() && <a className="madar-profile-whatsapp-top" href={whatsappHref()} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/><span>{ar ? "واتساب التاجر" : "Trader WhatsApp"}</span></a>}{phoneHref() && <a className="madar-trader-call" href={phoneHref()}><Phone size={17}/><span>{ar ? "اتصال بالتاجر" : "Call trader"}</span></a>}</div>}</div>
          <p className="madar-profile-bio">{profile?.business_description || bio || (ar ? "لم يضف العضو نبذة تعريفية بعد." : "No public description yet.")}</p>
          {(city || governorate) && <p className="madar-profile-bio">{[city, governorate].filter(Boolean).join("، ")}</p>}
          
        </> : <>
          {!editing ? <>
            <p className="madar-profile-bio">{bio || (ar ? "لم تضف نبذة تعريفية بعد." : "No biography added yet.")}</p>
            {(city || governorate) && <p className="madar-profile-bio">{[city, governorate].filter(Boolean).join("، ")}</p>}
            {profile?.account_type === "trader" && businessDescription && <div className="madar-profile-public-business"><h3>{ar ? "عن النشاط التجاري" : "About the business"}</h3><p>{businessDescription}</p></div>}
            <div className="madar-profile-actions">
              <button className="primary-button" type="button" onClick={() => { setEditing(true); setError(""); setNotice(""); }}><UserRound size={17}/>{ar ? "تعديل الملف الشخصي" : "Edit profile"}</button>
            </div>
          </> : <>
            <p className="madar-profile-bio">{ar ? "حدّث بياناتك وصورتك، ثم احفظ التغييرات عند الانتهاء." : "Update your details and photo, then save when you're finished."}</p>
            <div className="madar-profile-editor-note"><ShieldCheck size={17}/><span>{ar ? "بيانات الاتصال الخاصة بك لا تظهر للزوار. تحكّم فيما تريد مشاركته فقط." : "Your private contact details stay hidden. You control what visitors can see."}</span></div>
            <div className="madar-profile-actions"><label className="madar-profile-upload"><Camera size={17} />{ar ? "إضافة أو تغيير الصورة الشخصية" : "Add or change profile photo"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void upload(e)} disabled={busy} /></label>{avatar && <button className="secondary-button" type="button" onClick={() => void deleteAvatar()} disabled={busy}><Trash2 size={17}/>{ar ? "حذف الصورة الشخصية" : "Delete profile photo"}</button>}</div>
            <div className="madar-profile-fields">
              <div className="madar-profile-section-heading madar-profile-full"><span>{ar ? "بياناتك الأساسية" : "YOUR DETAILS"}</span><small>{ar ? "معلومات بسيطة تساعد الناس على التعرف عليك." : "A few details help people recognize you."}</small></div>
              <label>{ar ? "الاسم الظاهر" : "Display name"}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder={ar ? "اكتب اسمك" : "Your name"} /></label>
              <label>{ar ? "المدينة" : "City"}<input value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} placeholder={ar ? "اختياري" : "Optional"} /></label>
              <label>{ar ? "المحافظة (اختياري)" : "Governorate (optional)"}<select className="madar-profile-select" value={governorate} onChange={(e) => setGovernorate(e.target.value)}><option value="">{ar ? "اختر المحافظة" : "Select governorate"}</option>{governorates.map((item) => <option key={item.ar} value={item.ar}>{ar ? item.ar : item.en}</option>)}</select></label>
              <label className="madar-profile-full">{ar ? "نبذة عنك" : "About you"}<textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} maxLength={1200} placeholder={ar ? "اكتب نبذة قصيرة (اختياري)" : "A short introduction (optional)"} /></label>
              {profile?.account_type === "trader" && <>
                <div className="madar-profile-section-heading madar-profile-full"><span>{ar ? "هوية نشاطك التجاري" : "YOUR BUSINESS"}</span><small>{ar ? "عرّف العملاء بمعرضك ونوع نشاطك." : "Introduce customers to your showroom and business."}</small></div>
                <label>{ar ? "اسم النشاط التجاري" : "Business name"}<input value={businessName} onChange={(e) => setBusinessName(e.target.value)} maxLength={140} placeholder={ar ? "اسم المعرض أو النشاط" : "Showroom or business name"} /></label>
                <label className="madar-profile-full">{ar ? "نبذة عن النشاط التجاري" : "Business description"}<textarea value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} rows={4} maxLength={1200} placeholder={ar ? "اكتب ما يميز نشاطك (اختياري)" : "What makes your business stand out? (optional)"} /></label>
              </>}
            </div>
            {notice && <p className="madar-profile-notice" role="status">{notice}</p>}
            <div className="madar-profile-actions">
              <button className="primary-button" type="button" onClick={() => void save()} disabled={busy}><Save size={17} />{busy ? (ar ? "جارٍ الحفظ..." : "Saving...") : (ar ? "حفظ التغييرات" : "Save changes")}</button>
              <button className="secondary-button" type="button" onClick={() => { setEditing(false); void load(); }}>{ar ? "إلغاء" : "Cancel"}</button>
            </div>
          </>}
        </>}
        {profile?.account_type === "trader" && <section className="madar-trader-share">
          <div className="madar-trader-share-heading"><QrCode size={19}/><h3>{ar ? "روابط وQR المعرض" : "Store links & QR codes"}</h3></div>
          <div className="madar-trader-code-panel"><div><small>{ar ? "رقم الهاتف" : "PHONE NUMBER"}</small><strong dir="ltr">{formatQrPhone(phone) || (ar ? "غير مضاف" : "Not provided")}</strong><span>{ar ? "رقم الاتصال المسجل لدى التاجر." : "Trader's registered contact number."}</span></div><button type="button" className="secondary-button" onClick={() => void copyTraderPhone()} disabled={!phone.trim()}><Copy size={15}/>{ar ? "نسخ رقم الهاتف" : "Copy phone"}</button></div>
          {profile.trader_code && <div className="madar-trader-code-panel"><div><small>{ar ? "رقم التعريف الفريد للتاجر" : "UNIQUE TRADER IDENTIFICATION CODE"}</small><strong dir="ltr">{profile.trader_code}</strong><span>{ar ? "استخدم هذا الرقم للوصول إلى حساب التاجر بسهولة." : "Use this number to find this trader on MADAR."}</span></div><button type="button" className="secondary-button" onClick={() => void copyTraderCode()}><Copy size={15}/>{ar ? "نسخ الكود" : "Copy code"}</button></div>}
          <div className="madar-trader-share-links">
            <div><strong>{ar ? "رابط الحساب" : "Profile link"}</strong><code>{profileUrl}</code><button type="button" className="secondary-button" onClick={() => void copyLink(profileUrl)}><Copy size={15}/>{ar ? "نسخ الرابط" : "Copy link"}</button></div>
            <div><strong>{ar ? "رابط المعرض" : "Gallery link"}</strong><code>{galleryUrl}</code><button type="button" className="secondary-button" onClick={() => void copyLink(galleryUrl)}><Copy size={15}/>{ar ? "نسخ الرابط" : "Copy link"}</button></div>
          </div>
          <div className="madar-trader-qr-grid">
            {profileQr && <div className="madar-qr-card"><img src={profileQr} alt={ar ? "رمز QR لفتح حساب التاجر" : "QR code to open trader profile"}/><strong>{ar ? "QR الحساب" : "Profile QR"}</strong><small>{ar ? "امسح الرمز لعرض بيانات التاجر والتواصل معه." : "Scan to view trader details and contact options."}</small><a href={profileQr} download="madar-profile-branded-qr.png">{ar ? "حفظ صورة QR" : "Save QR image"}</a></div>}
            {galleryQr && <div className="madar-qr-card"><img src={galleryQr} alt={ar ? "رمز QR لفتح معرض منتجات التاجر" : "QR code to open stone gallery"}/><strong>{ar ? "QR المعرض" : "Gallery QR"}</strong><small>{ar ? "يفتح مباشرة معرض منتجات وأعمال التاجر المنشورة." : "Opens the trader's published products and work directly."}</small><a href={galleryQr} download="madar-gallery-branded-qr.png">{ar ? "حفظ صورة QR" : "Save QR image"}</a></div>}
          </div>
          <div className="madar-trader-contact-actions"><button type="button" className="madar-trader-message-soon" onClick={() => setNotice(ar ? "المحادثات بين المشتري والتاجر قريبًا على MADAR." : "Buyer–trader messaging is coming soon to MADAR.")}><MessageCircle size={19}/>{ar ? "مراسلة التاجر" : "Message trader"}</button>{whatsappHref() && <a className="madar-trader-whatsapp" href={whatsappHref()} target="_blank" rel="noreferrer"><MessageCircle size={19}/>{ar ? "واتساب" : "WhatsApp"}</a>}{phoneHref() && <a className="madar-trader-call" href={phoneHref()}><Phone size={19}/>{ar ? "اتصال" : "Call"}</a>}</div>
        </section>}
      </div>
    </div>
    {profile?.account_type === "trader" && <>
      <section className="madar-trader-gallery" id="gallery"><div className="madar-trader-gallery-heading"><Images size={20}/><h2>{ar ? "معرض الخامات والإعلانات" : "Stone gallery & listings"}</h2></div>
        {gallery.length === 0 ? <p>{ar ? "لا توجد إعلانات معتمدة في المعرض حتى الآن." : "No approved listings in this gallery yet."}</p> : <div className="madar-trader-gallery-grid">{gallery.map(item => <article key={item.id}><div className="madar-trader-gallery-media">{(item.image_urls?.length ? item.image_urls : item.image_url ? [item.image_url] : []).map((url,index)=><MadarImageFallback key={`${item.id}-image-${index}`} src={url} variant="gallery" alt={`${item.title} ${index+1}`} />)}{(item.video_urls??[]).map((url,index)=><video key={`${item.id}-video-${index}`} src={url} controls playsInline preload="metadata" aria-label={`${item.title} video ${index+1}`}/>)}{!(item.image_urls?.length||item.image_url||item.video_urls?.length)&&<MadarImageFallback variant="gallery" alt={item.title} className="madar-trader-gallery-placeholder" />}</div><strong>{item.title}</strong>{item.price !== null && <small>{Number(item.price).toLocaleString(ar ? "ar-EG" : "en-US")} {item.currency} / {item.unit}</small>}</article>)}</div>}
      </section>
      <TraderReviews traderId={profileId} viewerId={viewerId} language={language} />
    </>}
  </section>;
}
