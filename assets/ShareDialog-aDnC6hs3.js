import{c as n,r as k,j as e,X as M,M as S}from"./index-D91SYFyO.js";import{S as u}from"./send-8lwR4y6g.js";import{S as A}from"./smartphone-BZOfMVKM.js";import{C}from"./check-qQcsFsOk.js";import{C as R}from"./copy-BtJSo4e9.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E=n("Facebook",[["path",{d:"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",key:"1jg4f8"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=n("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z=n("Linkedin",[["path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z",key:"c2jq9f"}],["rect",{width:"4",height:"12",x:"2",y:"9",key:"mk3on5"}],["circle",{cx:"4",cy:"4",r:"2",key:"bt5ra8"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=n("Mail",[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2",key:"18n3k1"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7",key:"1ocrg3"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L=n("MessageSquare",[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",key:"1lielz"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=n("Share2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);function T({open:d,onClose:i,title:t,url:h,language:w,image:x}){const r=w==="AR",[f,l]=k.useState(!1);if(k.useEffect(()=>{if(!d)return;const a=p=>{p.key==="Escape"&&i()};return window.addEventListener("keydown",a),document.body.style.overflow="hidden",()=>{window.removeEventListener("keydown",a),document.body.style.overflow=""}},[d,i]),!d)return null;const s=h.startsWith("http")?h:window.location.origin+h,c=r?t+" — اكتشف المنتج على MADAR":t+" — Discover this product on MADAR",o=encodeURIComponent(s),m=encodeURIComponent(c+" "+s),v=[{name:"WhatsApp",icon:S,href:"https://wa.me/?text="+m},{name:"Facebook",icon:E,href:"https://www.facebook.com/sharer/sharer.php?u="+o},{name:"Messenger",icon:u,href:"https://www.facebook.com/dialog/send?link="+o},{name:"Telegram",icon:u,href:"https://t.me/share/url?url="+o+"&text="+encodeURIComponent(c)},{name:"X",icon:j,href:"https://twitter.com/intent/tweet?text="+encodeURIComponent(c)+"&url="+o},{name:"LinkedIn",icon:z,href:"https://www.linkedin.com/sharing/share-offsite/?url="+o},{name:"Email",icon:D,href:"mailto:?subject="+encodeURIComponent(t)+"&body="+m},{name:"SMS",icon:L,href:"sms:?body="+m}],y=async()=>{try{await navigator.clipboard.writeText(s),l(!0),window.setTimeout(()=>l(!1),2200)}catch{const a=document.createElement("textarea");a.value=s,document.body.appendChild(a),a.select(),document.execCommand("copy"),a.remove(),l(!0)}},b=async()=>{if(navigator.share)try{await navigator.share({title:t,text:c,url:s})}catch(a){(a==null?void 0:a.name)!=="AbortError"&&console.error("MADAR share:",a)}else await y()};return e.jsx("div",{className:"madar-share-backdrop",role:"presentation",onMouseDown:a=>{a.target===a.currentTarget&&i()},children:e.jsxs("section",{className:"madar-share-dialog",role:"dialog","aria-modal":"true","aria-labelledby":"madar-share-title",dir:r?"rtl":"ltr",children:[e.jsxs("header",{className:"madar-share-header",children:[e.jsxs("div",{children:[e.jsx("span",{className:"madar-share-kicker",children:"MADAR / SHARE"}),e.jsx("h2",{id:"madar-share-title",children:r?"مشاركة المنتج":"Share product"}),e.jsx("p",{children:r?"اختَر الوسيلة المناسبة لمشاركة هذا المنتج":"Choose how you would like to share this product"})]}),e.jsx("button",{type:"button",onClick:i,"aria-label":r?"إغلاق":"Close",children:e.jsx(M,{})})]}),e.jsxs("div",{className:"madar-share-preview",children:[x?e.jsx("img",{src:x,alt:""}):e.jsx("span",{className:"madar-share-preview-icon",children:e.jsx(j,{})}),e.jsxs("div",{children:[e.jsx("strong",{children:t}),e.jsx("small",{children:r?"منتج منشور على منصة MADAR":"Product published on MADAR"})]})]}),e.jsx("div",{className:"madar-share-label",children:r?"شارك عبر":"Share via"}),e.jsx("div",{className:"madar-share-grid",children:v.map(({name:a,icon:p,href:g})=>e.jsxs("a",{href:g,target:a==="Email"||a==="SMS"?"_self":"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{children:e.jsx(p,{size:21})}),e.jsx("small",{children:a})]},a))}),e.jsxs("button",{type:"button",className:"madar-share-native",onClick:()=>void b(),children:[e.jsx(A,{size:18}),r?"المزيد من تطبيقات المشاركة على جهازك":"More apps on your device"]}),e.jsxs("div",{className:"madar-share-copy",children:[e.jsxs("span",{children:[e.jsx(N,{size:16}),e.jsx("bdi",{children:s})]}),e.jsx("button",{type:"button",onClick:()=>void y(),children:f?e.jsxs(e.Fragment,{children:[e.jsx(C,{size:16}),r?"تم النسخ":"Copied"]}):e.jsxs(e.Fragment,{children:[e.jsx(R,{size:16}),r?"نسخ الرابط":"Copy link"]})})]})]})})}export{L as M,j as S,T as a};
