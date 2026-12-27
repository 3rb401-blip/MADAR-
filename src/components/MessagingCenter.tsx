import { useCallback, useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { Bell, ImagePlus, MessageCircle, RefreshCw, Send, ShieldCheck, X, Package, Tag, Star, FileText } from "lucide-react";
import DeviceNotifications from "./DeviceNotifications";
import { supabase } from "../lib/supabase";
import { optimizeImage } from "../lib/optimizeImage";

type Language = "AR" | "EN";
type Conversation = { id: string; buyer_id: string; trader_id: string; listing_id: number | null; last_message_at: string; otherName: string; otherAvatar: string | null; listingTitle: string | null; preview: string; unread: number };
type Message = { id: string; conversation_id: string; sender_id: string; body: string; attachment_path: string | null; attachment_name: string | null; attachment_type: string | null; created_at: string; read_at: string | null; attachmentUrl?: string | null };
type Notification = { id: number; type: string; title: string; ref_id: number | null; is_read: boolean; created_at: string; conversation_id: string | null; message_id: string | null };
type NotificationFilter = "all" | "market" | "offers" | "reviews" | "messages" | "updates";
function notificationGroup(type: string): Exclude<NotificationFilter, "all"> { if (type === "message") return "messages"; if (["listing", "new_listing", "post", "new_post"].includes(type)) return "market"; if (["offer", "new_offer", "quote", "supplier_quote"].includes(type)) return "offers"; if (["review", "new_review", "rating"].includes(type)) return "reviews"; return "updates"; }
function NotificationIcon({ type }: { type: string }) { const group = notificationGroup(type); if (group === "messages") return <MessageCircle size={18}/>; if (group === "market") return <Package size={18}/>; if (group === "offers") return <Tag size={18}/>; if (group === "reviews") return <Star size={18}/>; return <FileText size={18}/>; }

export default function MessagingCenter({ language, userId, initialTraderId, initialTab = "messages", onSignIn, onUnreadCountChange, onOpenInquiry, onOpenListing, onOpenAdminAds, isAdmin = false, isTrader = false }: { language: Language; userId: string | null; isTrader?: boolean; isAdmin?: boolean; initialTraderId?: string | null; initialTab?: "messages" | "notifications"; onSignIn: () => void; onUnreadCountChange?: (count: number) => void; onOpenInquiry?: () => void; onOpenListing?: (listingId: number) => void; onOpenAdminAds?: () => void }) {
  const ar = language === "AR";
  const [tab, setTab] = useState<"messages" | "notifications">(initialTab);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationFilter, setNotificationFilter] = useState<NotificationFilter>("all");
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  const selected = conversations.find((item) => item.id === selectedId) ?? null;

  const loadConversations = useCallback(async () => {
    if (!supabase || !userId) return;
    const { data, error: queryError } = await supabase.from("hf_conversations").select("id,buyer_id,trader_id,listing_id,last_message_at").or("buyer_id.eq." + userId + ",trader_id.eq." + userId).order("last_message_at", { ascending: false });
    if (queryError) { setError(ar ? "تعذر تحميل المحادثات." : "Could not load conversations."); return; }
    const rows = data ?? [];
    if (!rows.length) { setConversations([]); return; }
    const otherIds = [...new Set(rows.map((row) => row.buyer_id === userId ? row.trader_id : row.buyer_id))];
    const listingIds = [...new Set(rows.map((row) => row.listing_id).filter((id): id is number => id !== null))];
    const [profiles, listings, messageRows] = await Promise.all([
      supabase.from("hf_public_profiles").select("user_id,full_name,business_name,avatar_url").in("user_id", otherIds),
      listingIds.length ? supabase.from("hf_listings").select("id,title").in("id", listingIds) : Promise.resolve({ data: [] as { id: number; title: string }[], error: null }),
      supabase.from("hf_messages").select("id,conversation_id,sender_id,body,read_at,created_at").in("conversation_id", rows.map((row) => row.id)).order("created_at", { ascending: false }),
    ]);
    const profileMap = new Map((profiles.data ?? []).map((p) => [p.user_id, p]));
    const listingMap = new Map((listings.data ?? []).map((p) => [p.id, p.title]));
    const latest = new Map<string, { body: string; sender_id: string; read_at: string | null }>();
    const unread = new Map<string, number>();
    for (const msg of messageRows.data ?? []) {
      if (!latest.has(msg.conversation_id)) latest.set(msg.conversation_id, msg);
      if (msg.sender_id !== userId && !msg.read_at) unread.set(msg.conversation_id, (unread.get(msg.conversation_id) ?? 0) + 1);
    }
    setConversations(rows.map((row) => {
      const otherId = row.buyer_id === userId ? row.trader_id : row.buyer_id;
      const profile = profileMap.get(otherId);
      return { ...row, otherName: profile?.business_name || profile?.full_name || (ar ? "عضو MADAR" : "MADAR member"), otherAvatar: profile?.avatar_url ?? null, listingTitle: row.listing_id ? listingMap.get(row.listing_id) ?? null : null, preview: latest.get(row.id)?.body || (ar ? "مرفق صورة" : "Image attachment"), unread: unread.get(row.id) ?? 0 };
    }));
  }, [userId, ar]);

  const loadNotifications = useCallback(async () => {
    if (!supabase || !userId) return;
    let query = supabase.from("hf_notifications").select("id,type,title,ref_id,is_read,created_at,conversation_id,message_id");
    if (isTrader) query = query.eq("type", "inquiry");
    const { data, error: queryError } = await query.order("created_at", { ascending: false }).limit(60);
    if (queryError) { setError(ar ? "تعذر تحميل الإشعارات." : "Could not load notifications."); return; }
    setNotifications((data ?? []) as Notification[]);
  }, [userId, ar, isTrader]);

  const loadMessages = useCallback(async (conversationId: string) => {
    if (!supabase || !userId) return;
    const client = supabase;
    const { data, error: queryError } = await supabase.from("hf_messages").select("id,conversation_id,sender_id,body,attachment_path,attachment_name,attachment_type,created_at,read_at").eq("conversation_id", conversationId).order("created_at", { ascending: true }).limit(150);
    if (queryError) { setError(ar ? "تعذر تحميل الرسائل." : "Could not load messages."); return; }
    const hydrated = await Promise.all((data ?? []).map(async (msg) => {
      if (!msg.attachment_path) return { ...msg, attachmentUrl: null };
      const { data: signed } = await client.storage.from("madar-chat-media").createSignedUrl(msg.attachment_path, 3600);
      return { ...msg, attachmentUrl: signed?.signedUrl ?? null };
    }));
    setMessages(hydrated as Message[]);
    const unreadIds = (data ?? []).filter((msg) => msg.sender_id !== userId && !msg.read_at).map((msg) => msg.id);
    // Mark incoming messages as read, then clear the conversation alert even if
    // read_at was already populated (a stale notification must not survive).
    if (unreadIds.length) {
      const { error: messageReadError } = await client.from("hf_messages").update({ read_at: new Date().toISOString() }).in("id", unreadIds);
      if (messageReadError) console.error("MADAR message read receipt failed:", messageReadError);
    }
    const { data: clearedByConversation, error: conversationNotificationError } = await client
      .from("hf_notifications").update({ is_read: true }).eq("user_id", userId)
      .eq("type", "message").eq("conversation_id", conversationId).eq("is_read", false)
      .select("id");
    let clearedByMessage: { id: number }[] = [];
    let messageNotificationError: typeof conversationNotificationError = null;
    if (unreadIds.length) {
      const result = await client.from("hf_notifications").update({ is_read: true }).eq("user_id", userId)
        .eq("type", "message").in("message_id", unreadIds).eq("is_read", false).select("id");
      clearedByMessage = result.data ?? [];
      messageNotificationError = result.error;
    }
    const clearedNotifications = [...(clearedByConversation ?? []), ...clearedByMessage];
    const notificationReadError = conversationNotificationError || messageNotificationError;
    if (notificationReadError) {
      console.error("MADAR conversation notification read failed:", notificationReadError);
      setError(ar ? "تعذر تحديث حالة الإشعار. حاول مرة أخرى." : "Could not update notification status. Please try again.");
    } else if (clearedNotifications.length) {
      const clearedIds = new Set(clearedNotifications.map((item) => item.id));
      setNotifications((current) => current.map((item) => clearedIds.has(item.id) ? { ...item, is_read: true } : item));
    }
    if (unreadIds.length || clearedNotifications.length) {
      const [{ count, error: countError }] = await Promise.all([
        client.from("hf_notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("is_read", false),
        loadConversations(),
        loadNotifications(),
      ]);
      if (!countError) onUnreadCountChange?.(count ?? 0);
    }
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
  }, [userId, ar, loadConversations, loadNotifications, onUnreadCountChange]);

  useEffect(() => {
    if (!userId || !supabase) { setLoading(false); return; }
    const client = supabase;
    let active = true;
    setLoading(true);
    Promise.all([loadConversations(), loadNotifications()]).finally(() => { if (active) setLoading(false); });
    const channel = client.channel("madar-inbox-" + userId)
      .on("postgres_changes", { event: "*", schema: "public", table: "hf_messages" }, () => { void loadConversations(); if (selectedId) void loadMessages(selectedId); })
      // UPDATE payloads may omit the unchanged user_id column; avoid a user_id filter here.
      .on("postgres_changes", { event: "*", schema: "public", table: "hf_notifications" }, (payload) => {
        void loadNotifications();
        if (payload.eventType === "INSERT") {
          const incoming = payload.new as Notification & { user_id?: string };
          if (incoming.user_id === userId && incoming.type === "message") {
            void loadNotifications();
          }
        }
      })
      .subscribe();
    return () => { active = false; void client.removeChannel(channel); };
  }, [userId, loadConversations, loadNotifications, loadMessages, selectedId]);

  useEffect(() => { if (selectedId) void loadMessages(selectedId); }, [selectedId, loadMessages]);

  useEffect(() => {
    if (!initialTraderId || !userId || !supabase) return;
    if (initialTraderId === userId) { setError(ar ? "لا يمكنك مراسلة نفسك." : "You cannot message yourself."); return; }
    let active = true;
    (async () => {
      const { data: existing, error: findError } = await supabase.from("hf_conversations").select("id").eq("buyer_id", userId).eq("trader_id", initialTraderId).is("listing_id", null).maybeSingle();
      if (!active) return;
      if (existing?.id) { setSelectedId(existing.id); setTab("messages"); return; }
      if (findError && findError.code !== "PGRST116") { setError(ar ? "تعذر فتح المحادثة." : "Could not open conversation."); return; }
      const { data: created, error: createError } = await supabase.from("hf_conversations").insert({ buyer_id: userId, trader_id: initialTraderId, listing_id: null }).select("id").single();
      if (!active) return;
      if (createError) { setError(ar ? "لا يمكن بدء المحادثة. تأكد من تسجيل حساب مشتري." : "Unable to start chat. Please sign in with a buyer account."); return; }
      setSelectedId(created.id); setTab("messages"); await loadConversations();
    })();
    return () => { active = false; };
  }, [initialTraderId, userId, ar, loadConversations]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !userId || !selectedId || sending) return;
    const body = draft.trim();
    if (!body && !file) return;
    setSending(true); setError("");
    let attachmentPath: string | null = null;
    let optimizedFile: File | null = null;
    if (file) {
      try {
        optimizedFile = await optimizeImage(file, { maxDimension: 1600, maxBytes: 2_500_000 });
      } catch (optimizationError) {
        const message = optimizationError instanceof Error ? optimizationError.message : "Photo optimization failed.";
        setError(ar ? "تعذر تجهيز الصورة قبل الرفع. جرّب صورة أخرى أو حدّث المتصفح." : message);
        setSending(false);
        return;
      }
      attachmentPath = selectedId + "/" + userId + "/" + crypto.randomUUID() + "-" + optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const { error: uploadError } = await supabase.storage.from("madar-chat-media").upload(attachmentPath, optimizedFile, { contentType: optimizedFile.type, upsert: false });
      if (uploadError) { setError(ar ? "تعذر رفع الصورة." : "Image upload failed."); setSending(false); return; }
    }
    const { error: sendError } = await supabase.from("hf_messages").insert({ conversation_id: selectedId, sender_id: userId, body, attachment_path: attachmentPath, attachment_name: file?.name ?? null, attachment_type: optimizedFile?.type ?? null });
    if (sendError) { setError(ar ? "تعذر إرسال الرسالة." : "Message could not be sent."); setSending(false); return; }
    setDraft(""); setFile(null); setSending(false); await Promise.all([loadMessages(selectedId), loadConversations(), loadNotifications()]);
  }

  async function markNotificationRead(item: Notification) {
    if (!supabase || item.is_read) return;
    const { error: updateError } = await supabase.from("hf_notifications").update({ is_read: true }).eq("id", item.id);
    if (updateError) {
      console.error("MADAR notification read failed:", updateError);
      setError(ar ? "تعذر تعليم الإشعار كمقروء." : "Could not mark notification as read.");
      return;
    }
    setNotifications((current) => current.map((row) => row.id === item.id ? { ...row, is_read: true } : row));
    let countQuery = supabase.from("hf_notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("is_read", false); if (isTrader) countQuery = countQuery.eq("type", "inquiry"); const { count, error: countError } = await countQuery;
    if (!countError) onUnreadCountChange?.(count ?? 0);
    await loadNotifications();
    if (item.conversation_id) { setTab("messages"); setSelectedId(item.conversation_id); }
  }

  if (!userId) return <section className="madar-messaging-page" dir={ar ? "rtl" : "ltr"}><div className="madar-messaging-empty"><MessageCircle size={36}/><h2>{ar ? "محادثاتك وإشعاراتك في MADAR" : "Your MADAR messages & notifications"}</h2><p>{ar ? "سجّل الدخول للتواصل مع التجار ومتابعة جديد حسابك." : "Sign in to chat with traders and follow your account updates."}</p><button className="primary-button" onClick={onSignIn}>{ar ? "تسجيل الدخول" : "Sign in"}</button></div></section>;

  return <section className="madar-messaging-page" dir={ar ? "rtl" : "ltr"}>
    <header className={"madar-messaging-heading " + (tab === "notifications" ? "is-notifications-page" : "is-inbox-page")}><div><span>{tab === "messages" ? "MADAR / PRIVATE MESSAGING" : "MADAR / NOTIFICATION CENTER"}</span><h1>{tab === "messages" ? (ar ? "الرسائل" : "Messages") : (ar ? "الإشعارات" : "Notifications")}</h1><p>{tab === "messages" ? (ar ? "كل محادثاتك مع التجار والمشترين في مساحة واحدة منظمة." : "Your private conversations with traders and buyers, organized in one place.") : (ar ? "تابع تنبيهات حسابك وتحديثات نشاطك في مدار." : "Stay up to date with activity and alerts across MADAR.")}</p></div><div className="madar-message-heading-actions">{tab === "messages" ? <MessageCircle size={30}/> : <Bell size={30}/>}</div></header>
    {error && <div className="madar-messaging-error" role="alert">{error}<button onClick={() => setError("")}><X size={14}/></button></div>}
    {loading ? <div className="madar-messaging-empty"><RefreshCw className="workspace-spin"/>{ar ? "جارٍ تحميل مركز التواصل..." : "Loading your inbox..."}</div> : tab === "notifications" ? <div className="madar-notifications-view">{userId && <section className="madar-notification-settings"><div className="madar-notification-section-heading"><span>{ar ? "إعدادات الجهاز" : "DEVICE SETTINGS"}</span><h2>{ar ? "إشعارات جهازك" : "Your device notifications"}</h2><p>{ar ? "تحكّم في استقبال تنبيهات مدار على هذا الجهاز." : "Manage how this device receives MADAR alerts."}</p></div><DeviceNotifications userId={userId} language={language} /></section>}<section className="madar-notifications-feed"><div className="madar-notification-section-heading"><span>{ar ? "مركز التنبيهات" : "ALERT CENTER"}</span><h2>{isTrader && !isAdmin ? (ar ? "استفسارات العملاء" : "Customer inquiries") : (ar ? "آخر الإشعارات" : "Recent notifications")}</h2></div>{(!isTrader || isAdmin) && (<div className="madar-notification-filters" role="group" aria-label={ar ? "تصنيف الإشعارات" : "Filter notifications"}>{([{id:"all",ar:"الكل",en:"All"},{id:"market",ar:"جديد السوق",en:"New in market"},{id:"offers",ar:"العروض",en:"Offers"},{id:"reviews",ar:"التقييمات",en:"Reviews"},{id:"messages",ar:"الرسائل",en:"Messages"},{id:"updates",ar:"تحديثات أخرى",en:"Updates"}] as const).map((filter) => <button type="button" key={filter.id} className={notificationFilter === filter.id ? "active" : ""} onClick={() => setNotificationFilter(filter.id)}>{ar ? filter.ar : filter.en}<small>{filter.id === "all" ? notifications.length : notifications.filter((item) => notificationGroup(item.type) === filter.id).length}</small></button>)}</div>)}<div className="madar-notifications-list">{notifications.filter((item) => isTrader && !isAdmin ? item.type === "inquiry" : notificationFilter === "all" || notificationGroup(item.type) === notificationFilter).length === 0 ? <div className="madar-messaging-empty"><Bell size={30}/><p>{notifications.length === 0 ? (ar ? "لسه مفيش تنبيهات. أول ما ينزل جديد في مدار هتلاقيه هنا." : "No alerts yet. New activity across MADAR will appear here.") : (ar ? "مفيش تنبيهات في التصنيف ده." : "No alerts in this category.")}</p></div> : notifications.filter((item) => isTrader && !isAdmin ? item.type === "inquiry" : notificationFilter === "all" || notificationGroup(item.type) === notificationFilter).map((item) => <button key={item.id} className={"madar-notification-item type-" + notificationGroup(item.type) + (item.is_read ? "" : " unread")} onClick={async () => { await markNotificationRead(item); if (item.type === "inquiry") onOpenInquiry?.(); else if (item.type === "paid_ad_request" && isAdmin) onOpenAdminAds?.(); else if (item.ref_id && ["listing", "new_listing", "post", "new_post", "offer", "new_offer", "quote", "supplier_quote"].includes(item.type)) onOpenListing?.(item.ref_id); }}><span className="madar-notification-icon"><NotificationIcon type={item.type}/></span><span><strong>{item.type === "message" ? (ar ? "رسالة جديدة" : "New message") : item.title}</strong><small>{item.type === "message" ? (ar ? "وصلك رد جديد في محادثاتك." : "You received a new chat message.") : item.title}</small><time>{new Date(item.created_at).toLocaleString(ar ? "ar-EG" : "en-US")}</time></span>{!item.is_read && <i/>}</button>)}</div></section></div> : <div className="madar-inbox-layout">
      <aside className={"madar-conversation-list " + (selectedId ? "has-selection" : "")}><div className="madar-inbox-list-heading"><strong>{ar ? "كل المحادثات" : "All conversations"}</strong><button onClick={() => void loadConversations()} aria-label={ar ? "تحديث" : "Refresh"}><RefreshCw size={15}/></button></div>{conversations.length === 0 ? <div className="madar-messaging-empty"><MessageCircle size={28}/><p>{ar ? "لسه مفيش محادثات. افتح ملف تاجر واضغط راسل التاجر." : "No chats yet. Open a trader profile and start a conversation."}</p></div> : conversations.map((item) => <button key={item.id} className={"madar-conversation-row " + (selectedId === item.id ? "active" : "")} onClick={() => setSelectedId(item.id)}><span className="madar-conversation-avatar">{item.otherAvatar ? <img src={item.otherAvatar} alt=""/> : <MessageCircle size={18}/>}</span><span className="madar-conversation-copy"><strong>{item.otherName}</strong>{item.listingTitle && <small>{item.listingTitle}</small>}<small>{item.preview}</small></span><span className="madar-conversation-meta"><time>{new Date(item.last_message_at).toLocaleDateString(ar ? "ar-EG" : "en-US")}</time>{item.unread > 0 && <b>{item.unread}</b>}</span></button>)}</aside>
      <div className={"madar-chat-panel " + (selectedId ? "has-selection" : "")}>{!selected ? <div className="madar-messaging-empty"><MessageCircle size={42}/><h3>{ar ? "اختار محادثة" : "Choose a conversation"}</h3><p>{ar ? "كل تواصلك مع تجار ومشتري MADAR محفوظ هنا." : "Your conversations with MADAR traders and buyers live here."}</p></div> : <><header className="madar-chat-header"><div className="madar-conversation-avatar">{selected.otherAvatar ? <img src={selected.otherAvatar} alt=""/> : <MessageCircle size={18}/>}</div><div><strong>{selected.otherName}</strong><small>{selected.listingTitle || (ar ? "محادثة مباشرة" : "Direct conversation")}</small></div><button onClick={() => setSelectedId(null)} aria-label={ar ? "إغلاق المحادثة" : "Close chat"}><X size={18}/></button></header><div className="madar-chat-messages">{messages.map((msg) => <article key={msg.id} className={"madar-chat-bubble " + (msg.sender_id === userId ? "mine" : "theirs")}><p>{msg.body}</p>{msg.attachmentUrl && <a href={msg.attachmentUrl} target="_blank" rel="noreferrer"><img src={msg.attachmentUrl} alt={msg.attachment_name || "Chat attachment"} loading="lazy" decoding="async"/></a>}<time>{new Date(msg.created_at).toLocaleTimeString(ar ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })}{msg.sender_id === userId && msg.read_at ? " · " + (ar ? "تمت القراءة" : "Read") : ""}</time></article>)}<div ref={bottomRef}/></div><form className="madar-chat-composer" onSubmit={sendMessage}><label className="madar-chat-attach" title={ar ? "إرفاق صورة" : "Attach image"}><ImagePlus size={19}/><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)}/></label><div className="madar-chat-input-wrap">{file && <span className="madar-chat-file">{file.name}<button type="button" onClick={() => setFile(null)}><X size={13}/></button></span>}<input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={ar ? "اكتب رسالتك..." : "Write a message..."} maxLength={10000}/></div><button className="madar-chat-send" type="submit" disabled={sending || (!draft.trim() && !file)}><Send size={18}/></button></form></>}</div>
    </div>}
  </section>;
}
