
import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageSquare, Send, Star, Flag, Pencil, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";
import "./MerchantReviews.css";

type Language = "AR" | "EN";
type Phrase =
  | "pos_quality" | "pos_respect" | "pos_matches" | "pos_punctual"
  | "pos_recommend" | "pos_credible" | "pos_value" | "pos_communication"
  | "neg_not_matching" | "neg_quality" | "neg_slow_reply" | "neg_no_commitment"
  | "neg_inaccurate_info" | "neg_unsatisfied" | "neg_differs" | "neg_below_expectation";

type Review = {
  id: number;
  rating: number;
  comment: string | null;
  phrases: Phrase[] | null;
  created_at: string;
  updated_at: string;
  merchant_reply: string | null;
  merchant_replied_at: string | null;
  reviewer_name: string | null;
  is_mine: boolean;
};

type MyReview = {
  id: number;
  rating: number;
  comment: string | null;
  phrases: Phrase[] | null;
  status: string;
};

type Summary = {
  avg_rating: number;
  review_count: number;
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
};

type MerchantReviewsProps = {
  sellerId: string;
  language?: Language;
};

const phraseLabels: Record<Phrase, { AR: string; EN: string }> = {
  pos_quality: { AR: "جودة ممتازة", EN: "Excellent quality" },
  pos_respect: { AR: "تعامل محترم", EN: "Respectful service" },
  pos_matches: { AR: "الخامة مطابقة للوصف", EN: "Matches description" },
  pos_punctual: { AR: "ملتزم بالمواعيد", EN: "On time" },
  pos_recommend: { AR: "أنصح بالتعامل معه", EN: "Recommended" },
  pos_credible: { AR: "تاجر موثوق", EN: "Trustworthy merchant" },
  pos_value: { AR: "سعر مناسب", EN: "Good value" },
  pos_communication: { AR: "تواصل جيد", EN: "Good communication" },
  neg_not_matching: { AR: "الخامة غير مطابقة للوصف", EN: "Does not match description" },
  neg_quality: { AR: "الجودة أقل من المتوقع", EN: "Quality below expectations" },
  neg_slow_reply: { AR: "بطء في الرد", EN: "Slow responses" },
  neg_no_commitment: { AR: "عدم الالتزام بالاتفاق", EN: "Did not honor agreement" },
  neg_inaccurate_info: { AR: "معلومات غير دقيقة", EN: "Inaccurate information" },
  neg_unsatisfied: { AR: "تجربة غير مرضية", EN: "Unsatisfactory experience" },
  neg_differs: { AR: "الواقع مختلف عن المتفق عليه", EN: "Different from agreement" },
  neg_below_expectation: { AR: "أقل من التوقعات", EN: "Below expectations" },
};

const positivePhrases = Object.keys(phraseLabels).filter(
  (key) => key.startsWith("pos_")
) as Phrase[];

const negativePhrases = Object.keys(phraseLabels).filter(
  (key) => key.startsWith("neg_")
) as Phrase[];

const words = {
  AR: {
    title: "آراء وتقييمات العملاء",
    subtitle: "تجارب المشترين وآراؤهم حول التعامل مع هذا التاجر",
    noReviews: "لا توجد تقييمات حتى الآن.",
    write: "اكتب تقييمك",
    edit: "تعديل تقييمي",
    rating: "تقييمك",
    comment: "اكتب تجربتك (اختياري)",
    commentPlaceholder: "شارك رأيك بوضوح واحترام...",
    positive: "نقاط إيجابية",
    negative: "ملاحظات",
    save: "نشر التقييم",
    update: "حفظ التعديل",
    cancel: "إلغاء",
    login: "سجّل الدخول لإضافة تقييم.",
    loading: "جارٍ تحميل التقييمات...",
    failed: "تعذر تحميل التقييمات.",
    retry: "إعادة المحاولة",
    reply: "رد التاجر",
    replyPlaceholder: "اكتب ردًا على التقييم...",
    sendReply: "نشر الرد",
    report: "إبلاغ",
    reportPrompt: "اكتب سبب الإبلاغ:",
    reportSent: "تم إرسال البلاغ للمراجعة.",
    saved: "تم حفظ تقييمك.",
    saveFailed: "تعذر حفظ التقييم. تحقق من إعدادات قاعدة البيانات.",
    replyFailed: "تعذر حفظ الرد.",
    notVerified: "تقييم حساب مسجل — الشراء غير موثق داخل MADAR",
    count: "تقييم",
    stars: "نجوم",
    emptyRating: "اختر عدد النجوم أولًا.",
    reportFailed: "تعذر إرسال البلاغ.",
  },
  EN: {
    title: "Buyer Reviews & Ratings",
    subtitle: "Buyer opinions and experiences with this merchant",
    noReviews: "No reviews yet.",
    write: "Write a review",
    edit: "Edit my review",
    rating: "Your rating",
    comment: "Share your experience (optional)",
    commentPlaceholder: "Share your opinion clearly and respectfully...",
    positive: "Positive points",
    negative: "Things to improve",
    save: "Publish review",
    update: "Save changes",
    cancel: "Cancel",
    login: "Sign in to leave a review.",
    loading: "Loading reviews...",
    failed: "Could not load reviews.",
    retry: "Try again",
    reply: "Merchant reply",
    replyPlaceholder: "Write a reply...",
    sendReply: "Publish reply",
    report: "Report",
    reportPrompt: "Enter a reason for the report:",
    reportSent: "Your report was submitted for review.",
    saved: "Your review has been saved.",
    saveFailed: "Could not save your review. Check the database setup.",
    replyFailed: "Could not save the reply.",
    notVerified: "Registered account review — purchase not verified on MADAR",
    count: "reviews",
    stars: "stars",
    emptyRating: "Choose a star rating first.",
    reportFailed: "Could not submit the report.",
  },
};

function formatDate(value: string, language: Language) {
  return new Intl.DateTimeFormat(
    language === "AR" ? "ar-EG" : "en-US",
    { dateStyle: "medium" }
  ).format(new Date(value));
}

export default function MerchantReviews({
  sellerId,
  language = "AR",
}: MerchantReviewsProps) {
  const t = words[language];
  const isArabic = language === "AR";

  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [myReview, setMyReview] = useState<MyReview | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [replySaving, setReplySaving] = useState<number | null>(null);

  const isMerchant = userId === sellerId;

  const selectedPhraseSet = useMemo(
    () => new Set(phrases),
    [phrases]
  );

  const load = useCallback(async () => {
    if (!supabase || !sellerId) {
      setError(t.failed);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const [listResult, summaryResult, authResult] = await Promise.all([
      supabase.rpc("hf_list_seller_reviews", {
        p_seller: sellerId,
        p_limit: 30,
        p_offset: 0,
      }),
      supabase.rpc("hf_seller_rating_summary", {
        p_seller: sellerId,
      }),
      supabase.auth.getUser(),
    ]);

    if (listResult.error || summaryResult.error) {
      console.error(
        "Merchant reviews load error:",
        listResult.error ?? summaryResult.error
      );
      setError(t.failed);
      setLoading(false);
      return;
    }

    const rows = (listResult.data ?? []) as Review[];
    setReviews(rows);
    setSummary(
      ((summaryResult.data ?? [])[0] ?? null) as Summary | null
    );

    const uid = authResult.data.user?.id ?? null;
    setUserId(uid);

    if (uid) {
      const mine = await supabase.rpc("hf_get_my_review", {
        p_seller: sellerId,
      });

      if (!mine.error && mine.data?.length) {
        const current = mine.data[0] as MyReview;
        setMyReview(current);
        setRating(current.rating);
        setComment(current.comment ?? "");
        setPhrases(current.phrases ?? []);
      } else {
        setMyReview(null);
      }
    } else {
      setMyReview(null);
    }

    setLoading(false);
  }, [sellerId, t.failed]);

  useEffect(() => {
    void load();
  }, [load]);

  function togglePhrase(phrase: Phrase) {
    setPhrases((current) =>
      current.includes(phrase)
        ? current.filter((item) => item !== phrase)
        : current.length < 6
          ? [...current, phrase]
          : current
    );
  }

  function openEditor() {
    setRating(myReview?.rating ?? 0);
    setComment(myReview?.comment ?? "");
    setPhrases(myReview?.phrases ?? []);
    setNotice("");
    setFormOpen(true);
  }

  async function saveReview() {
    if (!supabase || !userId) {
      setNotice(t.login);
      return;
    }

    if (rating < 1 || rating > 5) {
      setNotice(t.emptyRating);
      return;
    }

    setSaving(true);
    setNotice("");

    const payload = {
      rating,
      comment: comment.trim() || null,
      phrases,
    };

    const result = myReview
      ? await supabase
          .from("hf_reviews")
          .update(payload)
          .eq("id", myReview.id)
      : await supabase
          .from("hf_reviews")
          .insert({
            reviewer_id: userId,
            seller_id: sellerId,
            ...payload,
          });

    setSaving(false);

    if (result.error) {
      console.error("Review save error:", result.error);
      setNotice(t.saveFailed);
      return;
    }

    setNotice(t.saved);
    setFormOpen(false);
    await load();
  }

  async function saveReply(reviewId: number) {
    if (!supabase) return;

    const reply = (replyDrafts[reviewId] ?? "").trim();
    if (!reply) return;

    setReplySaving(reviewId);

    const { error: replyError } = await supabase
      .from("hf_reviews")
      .update({ merchant_reply: reply })
      .eq("id", reviewId);

    setReplySaving(null);

    if (replyError) {
      console.error("Merchant reply error:", replyError);
      setNotice(t.replyFailed);
      return;
    }

    setReplyDrafts((current) => ({
      ...current,
      [reviewId]: "",
    }));

    await load();
  }

  async function reportTarget(
    targetType: "review" | "review_reply",
    targetId: number
  ) {
    if (!supabase || !userId) {
      setNotice(t.login);
      return;
    }

    const reason = window.prompt(t.reportPrompt)?.trim();
    if (!reason) return;

    const { error: reportError } = await supabase
      .from("hf_reports")
      .insert({
        reporter_id: userId,
        target_type: targetType,
        target_id: targetId,
        reason,
      });

    setNotice(reportError ? t.reportFailed : t.reportSent);
  }

  return (
    <section
      className="merchant-reviews"
      dir={isArabic ? "rtl" : "ltr"}
      lang={isArabic ? "ar" : "en"}
    >
      <header className="mr-heading">
        <div>
          <span className="mr-eyebrow">MADAR COMMUNITY</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>

        {summary && (
          <div
            className="mr-summary"
            aria-label={`${summary.avg_rating} / 5`}
          >
            <strong>{Number(summary.avg_rating).toFixed(1)}</strong>
            <span className="mr-stars" aria-hidden="true">
              ★★★★★
            </span>
            <small>
              {summary.review_count} {t.count}
            </small>
          </div>
        )}
      </header>

      {summary && (
        <div className="mr-breakdown">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count =
              summary[`c${star}` as "c1" | "c2" | "c3" | "c4" | "c5"];

            const percent = summary.review_count
              ? (count / summary.review_count) * 100
              : 0;

            return (
              <div className="mr-bar-row" key={star}>
                <span>
                  {star} <Star size={13} fill="currentColor" />
                </span>
                <div className="mr-bar">
                  <i style={{ width: `${percent}%` }} />
                </div>
                <small>{count}</small>
              </div>
            );
          })}
        </div>
      )}

      <div className="mr-actions">
        {!isMerchant && userId && (
          <button
            className="mr-primary"
            type="button"
            onClick={openEditor}
          >
            <Pencil size={16} />
            {myReview ? t.edit : t.write}
          </button>
        )}

        {!userId && (
          <span className="mr-login-note">{t.login}</span>
        )}
      </div>

      {notice && (
        <p className="mr-notice" role="status">
          {notice}
        </p>
      )}

      {formOpen && (
        <div className="mr-editor">
          <h3>{myReview ? t.edit : t.write}</h3>

          <label>{t.rating}</label>

          <div
            className="mr-rating-picker"
            role="radiogroup"
            aria-label={t.rating}
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className={value <= rating ? "active" : ""}
                aria-label={`${value} ${t.stars}`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
              >
                <Star
                  size={27}
                  fill={value <= rating ? "currentColor" : "none"}
                />
              </button>
            ))}
          </div>

          <label htmlFor="mr-comment">{t.comment}</label>

          <textarea
            id="mr-comment"
            maxLength={2000}
            rows={4}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder={t.commentPlaceholder}
          />

          <div className="mr-phrase-group">
            <strong>{t.positive}</strong>
            <div>
              {positivePhrases.map((phrase) => (
                <button
                  type="button"
                  key={phrase}
                  className={
                    selectedPhraseSet.has(phrase)
                      ? "selected positive"
                      : ""
                  }
                  onClick={() => togglePhrase(phrase)}
                >
                  {phraseLabels[phrase][language]}
                </button>
              ))}
            </div>
          </div>

          <div className="mr-phrase-group">
            <strong>{t.negative}</strong>
            <div>
              {negativePhrases.map((phrase) => (
                <button
                  type="button"
                  key={phrase}
                  className={
                    selectedPhraseSet.has(phrase)
                      ? "selected negative"
                      : ""
                  }
                  onClick={() => togglePhrase(phrase)}
                >
                  {phraseLabels[phrase][language]}
                </button>
              ))}
            </div>
          </div>

          <div className="mr-editor-actions">
            <button
              type="button"
              className="mr-primary"
              disabled={saving}
              onClick={() => void saveReview()}
            >
              {saving ? (
                <Loader2 className="mr-spin" size={16} />
              ) : (
                <Send size={16} />
              )}
              {myReview ? t.update : t.save}
            </button>

            <button
              type="button"
              className="mr-secondary"
              onClick={() => setFormOpen(false)}
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="mr-state">
          <Loader2 className="mr-spin" />
          {t.loading}
        </div>
      ) : error ? (
        <div className="mr-state mr-error">
          {error}
          <button type="button" onClick={() => void load()}>
            <RefreshCw size={15} />
            {t.retry}
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="mr-state">{t.noReviews}</div>
      ) : (
        <div className="mr-list">
          {reviews.map((review) => (
            <article className="mr-card" key={review.id}>
              <div className="mr-card-top">
                <div className="mr-reviewer">
                  <span className="mr-avatar">
                    {(review.reviewer_name || "M").slice(0, 1)}
                  </span>

                  <div>
                    <strong>
                      {review.reviewer_name ||
                        (isArabic ? "مستخدم MADAR" : "MADAR user")}
                    </strong>
                    <time>
                      {formatDate(review.created_at, language)}
                    </time>
                  </div>
                </div>

                <div className="mr-card-rating">
                  <span>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                  <small>{review.rating}/5</small>
                </div>
              </div>

              {review.comment && (
                <p className="mr-comment">{review.comment}</p>
              )}

              {!!review.phrases?.length && (
                <div className="mr-review-phrases">
                  {review.phrases.map((phrase) => (
                    <span
                      key={phrase}
                      className={
                        phrase.startsWith("pos_")
                          ? "positive"
                          : "negative"
                      }
                    >
                      {phraseLabels[phrase]?.[language] ?? phrase}
                    </span>
                  ))}
                </div>
              )}

              <small className="mr-verification">
                {t.notVerified}
              </small>

              {review.merchant_reply && (
                <div className="mr-reply">
                  <strong>
                    <MessageSquare size={15} />
                    {t.reply}
                  </strong>
                  <p>{review.merchant_reply}</p>
                  {review.merchant_replied_at && (
                    <time>
                      {formatDate(review.merchant_replied_at, language)}
                    </time>
                  )}
                </div>
              )}

              {isMerchant && (
                <div className="mr-reply-editor">
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={replyDrafts[review.id] ?? ""}
                    onChange={(event) =>
                      setReplyDrafts((current) => ({
                        ...current,
                        [review.id]: event.target.value,
                      }))
                    }
                    placeholder={t.replyPlaceholder}
                  />

                  <button
                    type="button"
                    className="mr-secondary"
                    disabled={replySaving === review.id}
                    onClick={() => void saveReply(review.id)}
                  >
                    {replySaving === review.id ? (
                      <Loader2 className="mr-spin" size={15} />
                    ) : (
                      <Send size={15} />
                    )}
                    {t.sendReply}
                  </button>
                </div>
              )}

              {!review.is_mine && !isMerchant && userId && (
                <button
                  type="button"
                  className="mr-report"
                  onClick={() => void reportTarget("review", review.id)}
                >
                  <Flag size={14} />
                  {t.report}
                </button>
              )}

              {!!review.merchant_reply && !isMerchant && userId && (
                <button
                  type="button"
                  className="mr-report"
                  onClick={() => void reportTarget("review_reply", review.id)}
                >
                  <Flag size={14} />
                  {t.report} — {t.reply}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
