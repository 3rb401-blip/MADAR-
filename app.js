function ls(a,k,v){try{return a=="get"?localStorage.getItem(k):a=="set"?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){return null}}
function fail(m){var a=document.getElementById("app");if(a)a.innerHTML='<p style="color:#c0392b;padding:14px;direction:ltr">'+String(m).replace(/</g,"&lt;")+'</p>'}
window.addEventListener("error",function(e){fail(e.message)});window.addEventListener("unhandledrejection",function(e){fail(e.reason&&e.reason.message||e.reason)});
if(typeof supabase==="undefined"){fail("Supabase library failed to load (network/CSP). Open the site over https.");throw new Error("no supabase")}
const SB_URL="https://fzlwdujhsnlqsedhnmqt.supabase.co";
const SB_KEY="sb_publishable_tuWSVCnLuQvaS_bWfUUC5g__Ryn7eqv"; // publishable key: safe for frontend
const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),app=$("#app");
const L={ar:{home:"الرئيسية",catalog:"الكتالوج",dash:"حسابي",login:"دخول",logout:"خروج",find:"لاقي عروض",sort:"ترتيب العروض",area:"المساحة (م²)",waste:"نسبة الهالك %",rate:"حسب التقييم",price:"حسب السعر",hi:"من الأعلى",lo:"من الأقل",contact:"بيانات التواصل",lock:"سجّل دخولك لعرض التواصل",none:"لا توجد عروض حقيقية بعد لهذا الحجر.",ask:"طلب عرض سعر",search:"ابحث عن حجر...",all:"الكل",ver:"موثّق",nop:"السعر عند الطلب",new:"جديد"},
en:{home:"Home",catalog:"Catalog",dash:"Account",login:"Login",logout:"Logout",find:"Find Offers",sort:"Sort Offers",area:"Area (m²)",waste:"Waste %",rate:"By rating",price:"By price",hi:"High to low",lo:"Low to high",contact:"Contact",lock:"Sign in to view contact details",none:"No real offers for this stone yet.",ask:"Request quote",search:"Search stones...",all:"All",ver:"Verified",nop:"Price on request",new:"New"}};
let lang=ls("get","lang")||"ar",user=null,roles=[],st={sort:"rate",dir:"desc",cat:0,q:""},tm;
const t=k=>L[lang][k]||k;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nm=o=>lang=="ar"?(o.name_ar||o.name_en):(o.name_en||o.name_ar);
function hash(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h}
function art(key,big){let h=hash(key),r=()=>(h=(h*9301+49297)%233280)/233280,hue=20+r()*30,l=60+r()*32,sat=8+r()*25,bg=`hsl(${hue},${sat}%,${l}%)`,vc=`hsl(${hue+10},${sat+15}%,${l>70?35:85}%)`,p="";
for(let i=0;i<7;i++){const a=r()*200,b=r()*200;p+=`<path d="M${a} 0C${a+r()*80-40} ${60+r()*30} ${b-40+r()*80} ${120+r()*30} ${b} 200" stroke="${vc}" stroke-width="${.5+r()*2.5}" fill="none" opacity="${.3+r()*.5}"/>`}
return `<svg viewBox="${big?"40 40 90 90":"0 0 200 200"}"><rect width="200" height="200" fill="${bg}"/>${p}</svg>`}
const stoneImg=s=>s.image_url?`<img loading="lazy" src="${esc(s.image_url)}" alt="${esc(nm(s))}">`:art(s.slug||s.id);
const stars=r=>`<span class="star">${"★".repeat(Math.round(r))}</span> ${Number(r).toFixed(1)}`;
async function init(){const{data}=await sb.auth.getSession();await setUser(data.session?.user);
sb.auth.onAuthStateChange((e,s)=>{if(e=="SIGNED_IN"||e=="SIGNED_OUT")setUser(s?.user).then(()=>{if(e=="SIGNED_IN")applyPending();route()})});
addEventListener("hashchange",route);route()}
async function setUser(u){user=u||null;roles=[];if(user){const{data}=await sb.from("hf_account_roles").select("account_type").eq("user_id",user.id);roles=(data||[]).map(x=>x.account_type)}renderNav()}
function renderNav(){document.documentElement.lang=lang;document.documentElement.dir=lang=="ar"?"rtl":"ltr";
$("#nav").innerHTML=`<b>MADAR</b><a href="#home">${t("home")}</a><a href="#catalog">${t("catalog")}</a><a href="#dash">${user?t("dash"):t("login")}</a><button onclick="setLang()">${lang=="ar"?"EN":"عربي"}</button>`}
function setLang(){lang=lang=="ar"?"en":"ar";ls("set","lang",lang);renderNav();route()}
const isSeller=()=>roles.some(r=>r!="buyer");
const J=["⛰️ المحجر","🏭 التقطيع والتلميع","🚚 النقل والورشة","🏠 التركيب والمشروع"],JE=["⛰️ Quarry","🏭 Cutting & polishing","🚚 Transport & workshop","🏠 Installation"];
function jr(){clearInterval(tm);setTimeout(()=>{let k=0;tm=setInterval(()=>{const e=document.querySelectorAll(".jr span");if(!e.length)return clearInterval(tm);e.forEach((x,i)=>x.className=i==k?"on":"");k=(k+1)%4},1800)});return `<div class="jr">${(lang=="ar"?J:JE).map(x=>`<span>${x}</span>`).join("")}</div>`}
function route(){const h=location.hash.slice(1)||"home",[p,id]=h.split("-");const R={home,catalog,stone,offers,login,dash,about};(R[p]||home)(id);scrollTo(0,0)}
function home(){app.innerHTML=`<div class="hero"><h1>MADAR | عالم الأحجار</h1><p class="mut">${lang=="ar"?"سوق الرخام والجرانيت والكوارتز في مصر":"Egypt's marketplace for marble, granite and quartz"}</p>${jr()}<a class="btn" href="#catalog">${t("catalog")}</a> <a class="btn o" href="#login">${lang=="ar"?"انضم إلينا":"Join"}</a></div>`}
function about(){app.innerHTML=`<h2>MADAR</h2><p>${lang=="ar"?"منصة تربط المشترين بالتجار والورش والشركات في سوق الأحجار.":"A marketplace connecting buyers with traders, workshops and companies in the stone industry."}</p>`}
async function catalog(){app.innerHTML=`<p class="mut">...</p>`;
const[{data:cats},{data:ss,error}]=await Promise.all([sb.from("hf_categories").select("*").order("sort_order"),sb.from("hf_stone_types").select("*")]);
if(error)return app.innerHTML=`<p class="err">${esc(error.message)}</p>`;
const draw=()=>{const f=(ss||[]).filter(s=>(!st.cat||s.category_id==st.cat)&&(!st.q||(nm(s)+(s.name_en||"")+(s.name_ar||"")).toLowerCase().includes(st.q.toLowerCase())));
$("#g").innerHTML=f.map(s=>`<a class="c" href="#stone-${s.id}">${stoneImg(s)}<div><b>${esc(nm(s))}</b><br><small class="mut">${esc(s.origin_country||"")}</small></div></a>`).join("")||`<p class="mut">—</p>`};
app.innerHTML=`<h2>${t("catalog")}</h2><input id="q" placeholder="${t("search")}" value="${esc(st.q)}"><div class="chips">${[{id:0,name_ar:t("all"),name_en:t("all")},...(cats||[])].map(c=>`<button class="${st.cat==c.id?"on":""}" data-c="${c.id}">${esc(nm(c))}</button>`).join("")}</div><div class="grid" id="g"></div>`;
$("#q").oninput=e=>{st.q=e.target.value;draw()};
document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{st.cat=+b.dataset.c;catalog()});draw()}
async function stone(id){const{data:s}=await sb.from("hf_stone_types").select("*").eq("id",id).maybeSingle();if(!s)return app.innerHTML=`<p>404</p>`;
const{data:imgs}=await sb.from("hf_stone_images").select("*").eq("stone_type_id",id).order("sort_order");
const sp=Object.entries(s.specs||{}).map(([k,v])=>`<li>${esc(k)}: ${esc(v)}</li>`).join("");
app.innerHTML=`<h2>${esc(nm(s))} <span class="tag">${esc(s.origin_country||"")}</span></h2>${jr()}<div class="g3"><div>${stoneImg(s)}</div><div>${s.image_url?stoneImg(s):art(s.slug||s.id,1)}</div><div>${s.image_url?stoneImg(s):art((s.slug||s.id)+"x")}</div></div>
${(imgs||[]).length?`<div class="g3" style="margin-top:8px">${imgs.map(i=>`<img loading="lazy" src="${esc(i.url)}" alt="${esc(i.kind)}">`).join("")}</div>`:""}
<p>${esc((lang=="ar"?s.description_ar:s.description_en)||s.description_ar||"")}</p>${(s.finishes||[]).length?`<p>${s.finishes.map(f=>`<span class="tag">${esc(f)}</span>`).join(" ")}</p>`:""}${sp?`<ul>${sp}</ul>`:""}<a class="btn" href="#offers-${s.id}">${t("find")}</a>`}
async function offers(id){if(!user){ls("set","next","offers-"+id);return location.hash="login"}
const{data:s}=await sb.from("hf_stone_types").select("*").eq("id",id).maybeSingle();
const{data,error}=await sb.from("hf_offers_public").select("*").eq("stone_type_id",id);
app.innerHTML=`<h2>${t("find")}: ${esc(s?nm(s):"")}</h2><div class="pad"><div class="row"><div><label>${t("area")}</label><input id="ar" type="number" min="0" step="0.1" value="${st.area||""}"></div><div><label>${t("waste")}</label><input id="ws" type="number" min="0" max="50" value="${st.ws??10}"></div></div><label>${t("sort")}</label><div class="row"><select id="sk"><option value="rate">${t("rate")}</option><option value="price">${t("price")}</option></select><select id="sd"><option value="desc">${t("hi")}</option><option value="asc">${t("lo")}</option></select></div></div><div id="ol"></div>`;
$("#sk").value=st.sort;$("#sd").value=st.dir;
const draw=()=>{const a=+$("#ar").value||0,w=+$("#ws").value||0,m=st.dir=="asc"?1:-1;st.area=a;st.ws=w;
const L2=[...(data||[])].sort((x,y)=>m*(st.sort=="rate"?x.avg_rating-y.avg_rating:(x.price??(m>0?1e12:-1))-(y.price??(m>0?1e12:-1))));
$("#ol").innerHTML=error?`<p class="err">${esc(error.message)}</p>`:L2.length?L2.map(o=>`<div class="pad"><b>${esc(o.business_name||o.title)}</b> <span class="tag">${esc(o.business_type||"")}</span> ${o.is_verified?`<span class="tag ok">✔ ${t("ver")}</span>`:""}<br>${o.review_count?stars(o.avg_rating)+` (${o.review_count})`:`<span class="tag">${t("new")}</span>`}<br>${o.price!=null?`<b>${o.price}</b> ${esc(o.currency)}/${esc(o.unit)}${a?` · ${(o.price*a*(1+w/100)).toLocaleString()} ${esc(o.currency)}`:""}`:t("nop")}<br><small class="mut">${esc(o.availability)} ${o.min_order_qty?"· min "+o.min_order_qty:""} ${esc(o.governorate||"")} ${esc(o.finish||"")}</small><div class="row" style="margin-top:8px"><button class="btn o" onclick="showContact('${o.seller_id}',this)">${t("contact")}</button><button class="btn" onclick="quote(${o.id},'${o.seller_id}',${id})">${t("ask")}</button></div><div class="ct"></div></div>`).join(""):`<p class="mut">${t("none")}</p>`};
["ar","ws","sk","sd"].forEach(i=>$("#"+i).oninput=()=>{st.sort=$("#sk").value;st.dir=$("#sd").value;draw()});draw()}
async function showContact(sid,btn){const{data,error}=await sb.rpc("hf_get_supplier_contact",{p_seller_id:sid});const d=btn.closest(".pad").querySelector(".ct"),c=data?.[0];
d.innerHTML=error?`<span class="err">${esc(error.message)}</span>`:c&&(c.phone||c.whatsapp)?`${c.phone?`<a class="btn o" href="tel:${esc(c.phone)}">📞 ${esc(c.phone)}</a> `:""}${c.whatsapp?`<a class="btn" href="https://wa.me/${esc(c.whatsapp.replace(/\D/g,""))}">WhatsApp</a>`:""}`:`<span class="mut">—</span>`}
async function quote(lid,sid,stoneId){const msg=prompt(lang=="ar"?"اكتب تفاصيل طلبك":"Describe your request");if(!msg||msg.length<3)return;
const{data:r}=await sb.from("hf_requirements").insert({buyer_id:user.id,stone_type_id:stoneId,total_area:st.area||null,waste_percent:st.ws||0}).select("id").single();
const{error}=await sb.from("hf_inquiries").insert({listing_id:lid,buyer_id:user.id,seller_id:sid,kind:"quotation",message:msg,quantity:st.area||null,requirement_id:r?.id});alert(error?error.message:"✔")}
function login(){if(user)return location.hash="dash";
app.innerHTML=`<h2>${t("login")}</h2><div class="pad"><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password" minlength="8"><div class="row"><button class="btn" onclick="auth(0)">${t("login")}</button><button class="btn o" onclick="auth(1)">${lang=="ar"?"حساب جديد":"Sign up"}</button></div><div id="su" class="pad"><input id="fn" placeholder="${lang=="ar"?"الاسم":"Name"}">${[["buyer","مشتري / Buyer"],["trader","تاجر / Trader"],["workshop","ورشة / Workshop"],["company","شركة / Company"]].map(([v,n])=>`<label class="lbl"><input type="checkbox" value="${v}" ${v=="buyer"?"checked":""}> ${n}</label>`).join("")}</div><p id="msg" class="mut"></p></div>`}
async function auth(up){const email=$("#em").value,password=$("#pw").value,m=$("#msg");m.textContent="...";
if(up){const types=[...document.querySelectorAll("#su input[type=checkbox]:checked")].map(x=>x.value);if(!types.length){m.textContent="Choose an account type";return}
ls("set","pending",JSON.stringify({types,name:$("#fn").value}));
const{data,error}=await sb.auth.signUp({email,password});m.textContent=error?error.message:data.session?"✔":(lang=="ar"?"تحقق من بريدك لتفعيل الحساب":"Check your email to confirm")}
else{const{error}=await sb.auth.signInWithPassword({email,password});if(error)m.textContent=error.message}}
async function applyPending(){const p=JSON.parse(ls("get","pending")||"null");if(p){await sb.rpc("hf_set_accounts",{p_types:p.types});await sb.from("hf_profiles").upsert({user_id:user.id,full_name:p.name||null});ls("del","pending");await setUser(user)}
const n=ls("get","next");if(n){ls("del","next");location.hash=n}else if(location.hash=="#login")location.hash="dash"}
async function dash(){if(!user)return location.hash="login";
let h=`<h2>${t("dash")}</h2><p class="mut">${esc(user.email)} · ${roles.map(esc).join(", ")}</p><button class="btn o" onclick="sb.auth.signOut()">${t("logout")}</button>`;
if(isSeller()){const{data:bp}=await sb.from("hf_business_profiles").select("*").eq("user_id",user.id).maybeSingle();
const{data:ct}=await sb.from("hf_seller_contacts").select("*").eq("user_id",user.id).maybeSingle();
const{data:ss}=await sb.from("hf_stone_types").select("id,name_ar,name_en");
const{data:ml}=await sb.from("hf_listings").select("*").eq("seller_id",user.id).order("created_at",{ascending:false});
h+=`<div class="pad"><b>${lang=="ar"?"بيانات النشاط":"Business"}</b><input id="bn" placeholder="${lang=="ar"?"اسم النشاط":"Business name"}" value="${esc(bp?.business_name)}"><input id="gv" placeholder="${lang=="ar"?"المحافظة":"Governorate"}" value="${esc(bp?.governorate)}"><input id="ph" placeholder="Phone" value="${esc(ct?.phone)}"><input id="wa" placeholder="WhatsApp" value="${esc(ct?.whatsapp)}"><button class="btn" onclick="saveBiz(${bp?1:0})">${lang=="ar"?"حفظ":"Save"}</button> <span id="bm" class="mut"></span></div>
<div class="pad"><b>${lang=="ar"?"أضف عرضًا":"Add listing"}</b><select id="ls">${(ss||[]).map(s=>`<option value="${s.id}">${esc(nm(s))}</option>`).join("")}</select><div class="row"><input id="lp" type="number" placeholder="${lang=="ar"?"السعر/م²":"Price/m²"}"><select id="la"><option value="in_stock">in_stock</option><option value="limited">limited</option><option value="on_order">on_order</option></select></div><input id="lm" type="number" placeholder="Min order (m²)"><button class="btn" onclick="addListing()">${lang=="ar"?"إرسال للمراجعة":"Submit for review"}</button> <span id="lmsg" class="mut"></span></div>
<h3>${lang=="ar"?"عروضي":"My listings"}</h3>${(ml||[]).map(l=>`<div class="pad">${esc(l.title)} · ${l.price??"—"} <span class="tag">${esc(l.status)}</span></div>`).join("")||`<p class="mut">—</p>`}`}
const{data:iq}=await sb.from("hf_inquiries").select("id,message,status,kind,created_at").order("created_at",{ascending:false}).limit(20);
h+=`<h3>${lang=="ar"?"الاستفسارات":"Inquiries"}</h3>${(iq||[]).map(i=>`<div class="pad">${esc(i.message)} <span class="tag">${esc(i.status)}</span></div>`).join("")||`<p class="mut">—</p>`}`;app.innerHTML=h}
async function saveBiz(has){const v=i=>$("#"+i).value.trim(),type=roles.includes("company")?"company":roles.includes("workshop")?"workshop":"trader";
const b={business_name:v("bn"),governorate:v("gv")||null};let e1;
if(has)e1=(await sb.from("hf_business_profiles").update(b).eq("user_id",user.id)).error;else e1=(await sb.from("hf_business_profiles").insert({...b,user_id:user.id,business_type:type})).error;
const e2=(await sb.from("hf_seller_contacts").upsert({user_id:user.id,phone:v("ph")||null,whatsapp:v("wa")||null})).error;$("#bm").textContent=(e1||e2)?(e1||e2).message:"✔"}
async function addListing(){const sel=$("#ls"),title=sel.options[sel.selectedIndex].text,p=+$("#lp").value;
const{error}=await sb.from("hf_listings").insert({stone_type_id:+sel.value,seller_id:user.id,title,price:p||null,availability:$("#la").value,min_order_qty:+$("#lm").value||null});$("#lmsg").textContent=error?error.message:"✔";if(!error)dash()}
init();
