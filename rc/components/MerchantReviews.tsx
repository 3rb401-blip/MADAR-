
.merchant-reviews{--mr-gold:#c5a15b;--mr-border:rgba(197,161,91,.24);color:var(--text-primary,#f4f0e8);background:var(--surface-primary,rgba(20,20,20,.5));border:1px solid var(--mr-border);border-radius:18px;padding:clamp(16px,3vw,28px);margin:24px 0;font-family:inherit}
.mr-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;flex-wrap:wrap}
.mr-eyebrow{font-size:10px;letter-spacing:2px;color:var(--mr-gold);font-weight:800}
.mr-heading h2{font-size:clamp(20px,3vw,27px);margin:7px 0}
.mr-heading p{margin:0;color:var(--text-secondary,#aaa);font-size:13px;line-height:1.8}
.mr-summary{min-width:110px;text-align:center;display:grid;gap:3px}
.mr-summary strong{font-size:35px;line-height:1;color:var(--mr-gold)}
.mr-stars,.mr-card-rating span{color:var(--mr-gold);letter-spacing:2px}
.mr-summary small,.mr-card-rating small{color:var(--text-secondary,#aaa);font-size:11px}
.mr-breakdown{max-width:390px;margin:22px 0;display:grid;gap:7px}
.mr-bar-row{display:grid;grid-template-columns:42px 1fr 25px;gap:9px;align-items:center;font-size:12px}
.mr-bar-row>span{display:flex;align-items:center;gap:4px;color:var(--mr-gold)}
.mr-bar-row small{color:var(--text-secondary,#aaa);text-align:end}
.mr-bar{height:7px;border-radius:9px;background:rgba(140,140,140,.18);overflow:hidden}
.mr-bar i{display:block;height:100%;background:var(--mr-gold);border-radius:9px}
.mr-actions{display:flex;gap:10px;align-items:center;margin:18px 0}
.mr-primary,.mr-secondary{border:1px solid var(--mr-border);border-radius:10px;padding:10px 15px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.mr-primary{background:var(--mr-gold);color:#17130c;border-color:var(--mr-gold)}
.mr-primary:disabled,.mr-secondary:disabled{opacity:.6;cursor:wait}
.mr-secondary{background:transparent;color:inherit}
.mr-login-note,.mr-notice{font-size:13px;color:var(--text-secondary,#aaa)}
.mr-notice{padding:10px 12px;border-radius:9px;background:rgba(197,161,91,.1)}
.mr-editor{border:1px solid var(--mr-border);border-radius:14px;padding:17px;margin:16px 0 22px;display:grid;gap:10px}
.mr-editor h3{margin:0 0 5px;font-size:18px}
.mr-editor label,.mr-phrase-group strong{font-size:13px;font-weight:800}
.mr-editor textarea,.mr-reply-editor textarea{width:100%;box-sizing:border-box;background:var(--input-bg,rgba(255,255,255,.045));border:1px solid var(--mr-border);border-radius:9px;padding:11px;color:inherit;font:inherit;font-size:13px;resize:vertical;outline:none}
.mr-editor textarea:focus,.mr-reply-editor textarea:focus{border-color:var(--mr-gold)}
.mr-rating-picker{display:flex;gap:5px}
.mr-rating-picker button{border:0;background:none;color:#777;padding:3px;cursor:pointer}
.mr-rating-picker button.active{color:var(--mr-gold)}
.mr-phrase-group{display:grid;gap:8px}
.mr-phrase-group>div,.mr-review-phrases{display:flex;gap:7px;flex-wrap:wrap}
.mr-phrase-group button,.mr-review-phrases span{border:1px solid var(--mr-border);border-radius:30px;padding:6px 10px;background:transparent;color:inherit;font:inherit;font-size:11px;cursor:pointer}
.mr-phrase-group button.selected.positive,.mr-review-phrases .positive{background:rgba(35,150,95,.12);border-color:rgba(35,150,95,.4);color:#75c99d}
.mr-phrase-group button.selected.negative,.mr-review-phrases .negative{background:rgba(190,75,65,.12);border-color:rgba(190,75,65,.4);color:#e39a91}
.mr-editor-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:5px}
.mr-list{display:grid;gap:12px}
.mr-card{border:1px solid var(--mr-border);border-radius:13px;padding:15px;background:rgba(130,130,130,.035)}
.mr-card-top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mr-reviewer{display:flex;align-items:center;gap:10px}
.mr-avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(197,161,91,.15);color:var(--mr-gold);font-weight:800}
.mr-reviewer>div{display:grid;gap:3px}
.mr-reviewer strong{font-size:13px}
.mr-reviewer time,.mr-reply time{font-size:10px;color:var(--text-secondary,#999)}
.mr-card-rating{display:grid;text-align:end;gap:2px}
.mr-card-rating span{font-size:15px;white-space:nowrap}
.mr-comment{font-size:13px;line-height:1.9;margin:13px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.mr-review-phrases{margin:10px 0}
.mr-review-phrases span{cursor:default}
.mr-verification{display:block;color:var(--text-secondary,#929292);font-size:10px;margin-top:10px}
.mr-reply{margin-top:13px;padding:12px;border-inline-start:3px solid var(--mr-gold);background:rgba(197,161,91,.07);border-radius:7px}
.mr-reply strong{display:flex;align-items:center;gap:6px;color:var(--mr-gold);font-size:12px}
.mr-reply p{font-size:13px;line-height:1.8;margin:7px 0}
.mr-reply-editor{display:grid;gap:8px;margin-top:13px}
.mr-reply-editor .mr-secondary{justify-self:start}
.mr-report{display:inline-flex;align-items:center;gap:5px;border:0;background:none;color:var(--text-secondary,#999);font:inherit;font-size:11px;padding:10px 8px 0;cursor:pointer}
.mr-report:hover{color:#d58a7e}
.mr-state{padding:24px 10px;text-align:center;color:var(--text-secondary,#aaa);font-size:13px;display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap}
.mr-error{color:#d58a7e}
.mr-error button{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--mr-border);border-radius:8px;padding:7px 10px;background:transparent;color:inherit;cursor:pointer}
.mr-spin{animation:mr-rotate 1s linear infinite}
@keyframes mr-rotate{to{transform:rotate(360deg)}}
