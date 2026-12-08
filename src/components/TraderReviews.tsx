import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Star, Send, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
type Review = { id: number; reviewer_id: string; rating: number; comment: string | null; created_at: string; merchant_reply: string | null; reply_status: string };
type Reviewer = { user_id: string; full_name: string | null; avatar_url: string | null };

export default function TraderReviews({ traderId, viewerId, language }: { traderId: string; viewerId: string | null; language: Language }) {
  const ar = language === "AR";
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewers, setReviewers] = useState<Record<string, Reviewer>>({});
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [canReview, setCanReview] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); setError(ar ? "خدمة قاعدة البيانات غير متاحة." : "Database service is unavailable."); return; }
    setLoading(true);
    const { data, error: readError } = await supabase.from("hf_reviews").select("id,reviewer_id,rating,comment,created_at,merchant_reply,reply_status").eq("seller_id", traderId).eq("status", "published").order("created_at", { ascending: false });
    if (readError) {
      console.error("MADAR trader reviews", readError);
      setError(ar ? "تعذر تحميل التقييمات." : "Unable to load reviews.");
      setLoading(false);
      return;
    }
    const rows = (data ?? []) as Review[];
    setReviews(rows);
    const ids = [...new Set(rows.map((item) => item.reviewer_id))];
    if (ids.length) {
      const { data: people } = await supabase.from("hf_public_profiles").select("user_id,full_name,avatar_url").in("user_id", ids);
      setReviewers(Object.fromEntries(((people ?? []) as Reviewer[]).map((person) => [person.user_id, person])));
    }
    if (viewerId) {
      const [{ data: roles }, { data: inquiries }] = await Promise.all([
        supabase.from("hf_account_roles").select("account_type").eq("user_id", viewerId),
        supabase.from("hf_inquiries").select("id").eq("buyer_id", viewerId).eq("seller_id", traderId).in("status", ["answered", "closed"]).limit(1),
      ]);
      const mine = rows.find((item) => item.reviewer_id === viewerId);
      setCanReview(viewerId !== traderId && (roles ?? []).some((role) => role.account_type === "buyer") && (inquiries ?? []).length > 0);
      setAlreadyReviewed(Boolean(mine));
      if (mine) { setRating(mine.rating); setComment(mine.comment ?? ""); }
    } else {
      setCanReview(false);
      setAlreadyReviewed(false);
    }
    setLoading(false);
  }, [traderId, viewerId, ar]);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !viewerId || !canReview) return;
    setSaving(true); setError(""); setNotice("");
    const existing = reviews.find((item) => item.reviewer_id === viewerId);
    const saveResult = existing
      ? await supabase.from("hf_reviews").update({ rating, comment: comment.trim() || null, phrases: [] }).eq("id", existing.id).eq("reviewer_id", viewerId)
      : await supabase.from("hf_reviews").insert({ seller_id: traderId, reviewer_id: viewerId, rating, comment: comment.trim() || null, phrases: [], status: "published" });
    const saveError = saveResult.error;
    if (saveError) {
      console.error("MADAR review save", saveError);
      setError(ar ? "تعذر حفظ تقييمك. حاول مرة أخرى." : "Could not save your review. Please try again.");
    } else {
      setNotice(ar ? "تم حفظ تقييمك بنجاح." : "Your review has been saved.");
      await load();
    }
    setSaving(false);
  }

  const average = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 0;
  const dateLocale = ar ? "ar-EG" : "en-US";

  return <section className="madar-reviews" aria-labelledby="madar-reviews-title">
    <div className="madar-reviews-heading">
      <div><span className="eyebrow">MADAR / REVIEWS</span><h2 id="madar-reviews-title">{ar ? "تقييمات العملاء" : "Customer reviews"}</h2></div>
      <div className="madar-reviews-summary"><strong>{reviews.length ? average.toFixed(1) : "—"}</strong><span className="madar-review-stars" aria-label={reviews.length ? (ar ? "متوسط " + average.toFixed(1) + " من 5" : "Average " + average.toFixed(1) + " out of 5") : (ar ? "لا توجد تقييمات" : "No ratings yet")}>{[1,2,3,4,5].map((n) => <Star key={n} size={16} fill={n <= Math.round(average) ? "currentColor" : "none"} />)}</span><small>{reviews.length} {ar ? "تقييم" : "reviews"}</small></div>
    </div>
    {error && <p className="madar-profile-notice madar-profile-error" role="alert">{error}</p>}
    {notice && <p className="madar-profile-notice" role="status">{notice}</p>}
    {loading ? <div className="madar-reviews-empty"><RefreshCw size={17} />{ar ? "جارٍ تحميل التقييمات..." : "Loading reviews..."}</div> : <>
      {canReview && <form className="madar-review-form" onSubmit={(event) => void submit(event)}>
        <h3>{alreadyReviewed ? (ar ? "تعديل تقييمك" : "Update your review") : (ar ? "أضف تقييمك للتاجر" : "Rate this trader")}</h3>
        <div className="madar-review-picker" role="group" aria-label={ar ? "اختر عدد النجوم" : "Choose a star rating"}>{[1,2,3,4,5].map((n) => <button key={n} type="button" onClick={() => setRating(n)} aria-label={ar ? n + " نجوم" : n + " stars"} aria-pressed={rating === n}><Star size={25} fill={n <= rating ? "currentColor" : "none"} /></button>)}</div>
        <label>{ar ? "تعليقك (اختياري)" : "Your comment (optional)"}<textarea rows={3} maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} placeholder={ar ? "شارك تجربتك مع هذا التاجر..." : "Share your experience with this trader..."} /></label>
        <button className="primary-button" type="submit" disabled={saving}><Send size={16} />{saving ? (ar ? "جارٍ الحفظ..." : "Saving...") : (ar ? "إرسال التقييم" : "Submit review")}</button>
      </form>}
      {!viewerId && <p className="madar-reviews-hint">{ar ? "سجّل الدخول بحساب مشتري لإضافة تقييم." : "Sign in with a buyer account to leave a review."}</p>}
      {viewerId && viewerId !== traderId && !canReview && <p className="madar-reviews-hint">{ar ? "يمكنك تقييم التاجر بعد إرسال استفسار له وتلقي رد أو إغلاق الطلب." : "You can review this trader after sending an inquiry and receiving a reply or closing the request."}</p>}
      <div className="madar-review-list">{reviews.length ? reviews.map((item) => {
        const person = reviewers[item.reviewer_id];
        return <article className="madar-review-item" key={item.id}>
          <div className="madar-review-avatar">{person?.avatar_url ? <img src={person.avatar_url} alt="" /> : <span>{(person?.full_name || (ar ? "ع" : "M")).slice(0,1)}</span>}</div>
          <div className="madar-review-content"><div className="madar-review-meta"><strong>{person?.full_name || (ar ? "عضو MADAR" : "MADAR member")}</strong><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString(dateLocale)}</time></div>
            <div className="madar-review-stars">{[1,2,3,4,5].map((n) => <Star key={n} size={14} fill={n <= item.rating ? "currentColor" : "none"} />)}</div>
            {item.comment && <p>{item.comment}</p>}{item.merchant_reply && item.reply_status === "published" && <div className="madar-review-reply"><strong>{ar ? "رد التاجر" : "Trader reply"}</strong><p>{item.merchant_reply}</p></div>}
          </div>
        </article>;
      }) : <div className="madar-reviews-empty">{ar ? "لسه مفيش تقييمات. كن أول من يقيّم هذا التاجر." : "No reviews yet. Be the first to review this trader."}</div>}</div>
    </>}
  </section>;
}
