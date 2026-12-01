"use strict";
const CFG=window.KOTHOK,sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
const CONSENT_V="2026.10",DAY=864e5;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={m1:"payment",m2:"en",mbook:null,payNote:"",user:null,profile:null,sub:null,books:[],chs:[],plans:[],texts:{},qr:"",tab:"overview",ready:false};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const role=()=>S.profile?.role||"none",isAdmin=()=>["admin","super_admin"].includes(role()),isSuper=()=>role()==="super_admin";
const active=()=>!!S.sub&&new Date(S.sub.expires_at)>new Date()&&!S.profile?.suspended;
const daysLeft=d=>Math.max(0,Math.ceil((new Date(d)-Date.now())/DAY));
const fmtD=d=>d?new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}):"";
const planName=id=>(S.plans.find(p=>p.id===id)||{}).name||id;
const bookOf=id=>S.books.find(b=>b.id===id),chOf=id=>S.chs.filter(c=>c.book_id===id).sort((a,b)=>a.idx-b.idx);
const canPlay=c=>c.free||active()||isAdmin();
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;t.setAttribute("role","status");document.body.append(t);setTimeout(()=>t.remove(),3200)}
function errMsg(e){const m=(e&&e.message)||String(e);if(/Invalid login/i.test(m))return"Wrong email or password.";if(/Email not confirmed/i.test(m))return"Please confirm your email first. Check your inbox for the link.";if(/already registered/i.test(m))return"This email already has an account. Log in instead.";if(/duplicate key/i.test(m))return"This transaction ID was already submitted.";if(/over_email_send_rate_limit|email rate limit/i.test(m))return"Too many emails were sent. Please wait a few minutes and try again.";if(/over_request_rate_limit|request rate limit|too many requests/i.test(m))return"Too many attempts from this connection. Wait 5 minutes, then press the button once.";if(/context deadline|timeout|504/i.test(m))return"The server is busy. Wait a minute, then try once more.";return m}
function openModal(h){$("#modal").innerHTML=`<div class="modal" data-act="mbg"><div class="box" role="dialog" aria-modal="true">${h}</div></div>`;const f=$("#modal input");if(f)f.focus()}
const closeModal=()=>{$("#modal").innerHTML=""};

/* ---------- data ---------- */
async function loadPublic(){
  const [b,c,p,s]=await Promise.all([sb.from("books").select("*").order("sort"),sb.from("chapters").select("*"),sb.from("plans").select("*").order("sort"),sb.from("settings").select("*")]);
  S.books=b.data||[];S.chs=c.data||[];S.plans=p.data||[];
  const cf=Object.fromEntries((s.data||[]).map(x=>[x.key,x.value])),q=cf.qr_path;S.payNote=cf.pay_note||"";S.qr=q?sb.storage.from("covers").getPublicUrl(q).data.publicUrl:"";
  S.books.sort((x,y)=>x.lang===y.lang?x.sort-y.sort:(x.lang==="en"?-1:1));
}
async function loadUser(){
  const {data}=await sb.auth.getSession();S.user=data.session?data.session.user:null;S.profile=null;S.sub=null;S.texts={};
  if(!S.user)return;
  const pr=await sb.from("profiles").select("*").eq("id",S.user.id).maybeSingle();S.profile=pr.data;
  const pend=LS.get("kothok.consent");
  if(S.profile&&!S.profile.consent_at&&pend){try{const c=JSON.parse(pend);const u=await sb.from("profiles").update({consent_version:CONSENT_V,consent_at:new Date().toISOString(),marketing:!!c.marketing}).eq("id",S.user.id).select().single();if(u.data)S.profile=u.data;LS.del("kothok.consent")}catch(e){}}
  const sub=await sb.from("subscriptions").select("*").eq("user_id",S.user.id).maybeSingle();S.sub=sub.data;
}
async function loadTexts(bid){
  const r=await sb.from("chapter_text").select("idx,body").eq("book_id",bid);
  (r.data||[]).forEach(t=>S.texts[bid+":"+t.idx]=t.body);
}
async function refresh(){await loadUser();renderNav();await route()}

/* ---------- shell ---------- */
function renderNav(){
  const h=location.hash.slice(1)||"home",cur=x=>h===x||h.startsWith(x+"/")?' aria-current="page"':"";
  $("#nav").innerHTML=`<a href="#library"${cur("library")+(h.startsWith("book")?' aria-current="page"':"")}>Library</a><a href="#plans"${cur("plans")}>Plans</a>${isAdmin()?`<a href="#admin"${cur("admin")}>Admin</a>`:""}`;
  document.documentElement.dataset.bg=(window.KOTHOK&&window.KOTHOK.BG_STYLE)||"hero";
  const ic='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>';
  $("#acct").innerHTML=S.user?`<a class="uic" href="#account" title="${esc(S.profile?.handle||S.user.email)}" aria-label="Your account">${ic}</a><button class="sm ghost" data-act="logout">Log out</button>`:`<button class="uic" data-act="login" aria-label="Log in or sign up" title="Log in / Sign up">${ic}</button>`;
  const fa=$("#ftacct");if(fa)fa.innerHTML=S.user?`<a href="#account">Your account</a><button data-act="logout">Log out</button>`:`<button data-act="login">Log in</button><button data-act="signup">Sign up</button>`;
  const yr=$("#yr");if(yr)yr.textContent=new Date().getFullYear();
}
function band(eyebrow,title,sub="",extra=""){return `<div class="pagehead"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1>${sub?`<p class="lead">${sub}</p>`:""}${extra}</div>`}
function libFilter(){const l=(document.querySelector('[data-act="libf"][aria-pressed="true"]')||{dataset:{l:"all"}}).dataset.l,q=(($("#libq")||{}).value||"").trim().toLowerCase();let any=false;document.querySelectorAll(".shelf").forEach(s=>{const lm=l==="all"||s.dataset.lang===l;let n=0;s.querySelectorAll(".card.book").forEach(c=>{const m=lm&&(!q||c.dataset.s.includes(q));c.hidden=!m;if(m)n++});s.hidden=!n;if(n)any=true});const e=$("#libempty");if(e)e.hidden=any||!S.books.length}
function cover(b,cls=""){
  if(b.cover_url)return `<div class="cover img ${cls}" style="background:center/cover url('${esc(b.cover_url)}')"></div>`;
  return `<div class="cover ${cls}" style="background:linear-gradient(150deg,${esc(b.color1||"#14516B")},${esc(b.color2||"#3AA1A0")})"><span class="g">${esc(b.glyph||b.title[0])}</span><span><span class="t">${esc(b.en_title||b.title)}</span><br><span class="a">${esc(b.author||"")}</span></span></div>`;
}
const LANGN={en:"English",bn:"বাংলা"};
function bookCard(b){const n=chOf(b.id).length;return `<div class="card book" data-s="${esc((b.title+" "+(b.en_title||"")+" "+(b.author||"")).toLowerCase())}"><a class="cl" href="#book/${esc(b.id)}">${cover(b)}<div><h3>${esc(b.title)}</h3><div class="meta">${esc(b.author||"")}</div></div></a><div class="meta"><span class="pill">${LANGN[b.lang]}</span><span>${n} chapters</span></div></div>`}

/* ---------- views ---------- */
function viewHome(){
  const bs=S.books.slice(0,3);
  return `<section class="hero"><div><h1>Stories to listen to, in English and বাংলা</h1><p class="lead">Famous books read aloud. Listen free to chapter 1 of every title, or subscribe for a set number of days and hear everything.</p><div class="cta"><a class="btn play" href="#library">Browse the library</a>${S.user?`<a class="btn" href="#plans">See plans</a>`:`<button class="primary" data-act="signup">Sign up free</button><button class="ghost" data-act="login">Log in</button>`}</div></div><div class="stack" aria-hidden="true">${bs.map(b=>cover(b)).join("")}</div></section>
  <section class="block"><div class="shelfhead" style="margin-top:0"><h2>Start here</h2><a href="#library" class="meta">See all</a></div><div class="grid">${S.books.slice(0,4).map(bookCard).join("")}</div></section>
  <section class="block"><h2>How it works</h2><div class="steps"><div class="step"><b>1</b><h3>Listen free</h3><p>Chapter 1 of every title is free to play.</p></div><div class="step"><b>2</b><h3>Choose a plan</h3><p>Pay once for a set number of days. No auto-renewal.</p></div><div class="step"><b>3</b><h3>Pay by QR</h3><p>Scan the QR, send the transaction ID, and your plan starts when we confirm.</p></div></div></section>
  ${S.user?"":`<section class="block"><div class="ctaband"><div><h2>Start with a free chapter</h2><p>Pick any title and press play. Make an account when you want to hear the rest.</p></div><div class="row"><a class="btn play" href="#library">Browse the library</a><button class="primary" data-act="signup">Sign up free</button></div></div></section>`}`;
}
function viewLibrary(){
  const shelf=l=>{const bs=S.books.filter(b=>b.lang===l);return bs.length?`<div class="shelf" data-lang="${l}"><div class="shelfhead"><h2>${l==="en"?"English books":"বাংলা বই"}</h2><span class="meta">${bs.length} titles</span></div><div class="grid">${bs.map(bookCard).join("")}</div></div>`:""};
  return `${band("Library","Find your next story","Chapter 1 of every title is free.",`<div class="libtools"><div class="chips" role="group" aria-label="Language"><button aria-pressed="true" data-act="libf" data-l="all">All</button><button aria-pressed="false" data-act="libf" data-l="en">English</button><button aria-pressed="false" data-act="libf" data-l="bn">বাংলা</button></div><input type="search" id="libq" placeholder="Search title or author" aria-label="Search the library"></div>`)}<section class="block" style="padding-top:8px">${shelf("en")}${shelf("bn")}${S.books.length?"":`<div class="empty">No books yet.</div>`}<div class="empty" id="libempty" hidden>No books match. Try another word.</div></section>`;
}
function viewBook(id){
  const b=bookOf(id);if(!b)return `<section class="block"><div class="empty">Book not found. <a href="#library">Back to library</a></div></section>`;
  const cs=chOf(id);
  return `${band(`<a href="#library">← Library</a>`,esc(b.title),esc(b.en_title||"")+(b.en_title?" · ":"")+esc(b.author||""))}<section class="block bookpage"><div class="split"><div class="side">${cover(b)}</div><div><p>${esc(b.blurb||"")}</p>
  <dl class="spec"><dt>Language</dt><dd>${LANGN[b.lang]}</dd><dt>Chapters</dt><dd>${cs.length}</dd>${b.pub_year?`<dt>Published</dt><dd>${b.pub_year}</dd>`:""}<dt>Access</dt><dd>Chapter 1 free. The rest need an active plan.</dd></dl>
  ${b.full_audio_path?`<div class="row" style="margin:12px 0"><button class="${active()||isAdmin()?"play":""}" data-act="playfull" data-b="${esc(id)}">${active()||isAdmin()?"▶ Play full audiobook":"🔒 Full audiobook (members)"}</button></div>`:""}<ul class="chapters">${cs.map((c,n)=>{const ok=canPlay(c);return `<li ${P.book===id&&P.ci===c.idx?'aria-current="true"':""}><span class="ct"><b>${n+1}. ${esc(c.title)}</b></span>${c.free?`<span class="pill ok">Free</span>`:ok?`<span class="pill ok">Unlocked</span>`:`<span class="pill warn">Locked</span>`}<button class="${ok?"play":""}" data-act="play" data-b="${esc(id)}" data-i="${c.idx}">${ok?"▶ Play":"🔒 Unlock"}</button></li>`}).join("")}</ul>
  <div id="scr"></div></div></div></section>`;
}
function viewPlans(){
  const cur=active()?S.sub.plan_id:null;
  return `${band("Membership","Choose a plan","Pay once for a set number of days. No auto-renewal.")}<section class="block" style="padding-top:8px">
  <div class="plans">${S.plans.map(p=>`<div class="plan ${p.id==="quarterly"?"best":""}"><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3>${cur===p.id?`<span class="pill ok">Your plan</span>`:""}</div><div class="price">${p.price?"৳"+p.price.toLocaleString("en-US"):"Free"} <small>/ ${p.days} days</small></div><ul><li>${p.days} days of access</li><li>${p.price?"Every title, every chapter":"Chapter 1 of every title, 14-day trial"}</li></ul><button class="${p.price?"primary":""}" data-act="choose" data-p="${p.id}">${p.price?"Subscribe":"Start free trial"}</button></div>`).join("")}</div>
  <div class="notice" style="margin-top:24px">Prices are in Bangladeshi taka. Payment is by QR. Your plan starts when we confirm your payment, usually within a few hours.</div></section>`;
}
function viewAccount(){
  if(!S.user)return `${band("Account","Your account")}<section class="block"><div class="empty"><h2>Log in to see your account</h2><div class="row" style="justify-content:center;margin-top:16px"><button class="primary" data-act="login">Log in</button><button data-act="signup">Sign up</button></div></div></section>`;
  const p=S.profile||{},s=S.sub,ok=active();
  return `${band("Account","Your account",esc(S.user.email))}<section class="block" style="padding-top:8px">
  <div class="plan" style="margin-top:20px"><h3>Your plan</h3>${s?`<div><b>${esc(planName(s.plan_id))}</b> ${ok?`<span class="pill ok">Active</span>`:`<span class="pill bad">Expired</span>`}</div><div class="bar"><i style="width:${ok?Math.min(100,daysLeft(s.expires_at)/(S.plans.find(x=>x.id===s.plan_id)?.days||30)*100):0}%"></i></div><div class="meta">${ok?daysLeft(s.expires_at)+" days left, ends ":"Ended "}${fmtD(s.expires_at)}</div>`:`<div class="meta">No plan yet.</div>`}<div class="row"><a class="btn primary" href="#plans">${ok?"Extend":"Choose a plan"}</a></div><div id="mypay"></div></div>
  <div class="plan" style="margin-top:20px"><h3>Profile</h3><form id="profileForm" class="stackf"><label class="f">Display name<input type="text" id="pfName" value="${esc(p.handle||"")}" required minlength="2"></label><label class="f">Email <span class="meta">${S.user.email_confirmed_at?"verified":"not verified"}</span><input type="email" value="${esc(S.user.email)}" disabled></label><label class="chk"><input type="checkbox" id="pfMkt" ${p.marketing?"checked":""}><span>Send me news about new books (optional)</span></label><div class="row"><button class="primary" type="submit">Save</button></div></form></div>
  <div class="plan" style="margin-top:20px"><h3>Your data (PDPA 2026)</h3><p class="meta">You can download everything we hold about you, ask us to correct it, or erase your account.</p><div class="row"><button data-act="export">Download my data</button><button class="danger" data-act="erase-ask">Erase my account</button></div>
  <form id="dsrForm" class="stackf" style="margin-top:12px"><label class="f">Written request<select id="dsrKind"><option value="access">Copy of my data</option><option value="correction">Correct my data</option><option value="erasure">Erase my data</option><option value="objection">Object to processing</option></select></label><label class="f">Details<textarea id="dsrNote" rows="2"></textarea></label><div class="row"><button type="submit">Send request</button></div></form><div id="mydsr"></div></div></section>`;
}
async function fillAccount(){
  if(!S.user)return;
  const [pay,dsr]=await Promise.all([sb.from("payments").select("*").eq("user_id",S.user.id).order("created_at",{ascending:false}),sb.from("data_requests").select("*").eq("user_id",S.user.id).order("created_at",{ascending:false})]);
  const a=$("#mypay"),d=$("#mydsr");
  if(a&&pay.data&&pay.data.length)a.innerHTML=`<h3 style="margin-top:12px">Payments</h3><div class="tablewrap"><table><tr><th>Date</th><th>Plan</th><th>Txn ID</th><th>Status</th></tr>${pay.data.map(x=>`<tr><td>${fmtD(x.created_at)}</td><td>${esc(planName(x.plan_id))}</td><td>${esc(x.txn)}</td><td><span class="pill ${x.status==="confirmed"?"ok":x.status==="pending"?"warn":"bad"}">${x.status}</span></td></tr>`).join("")}</table></div>`;
  if(d&&dsr.data&&dsr.data.length)d.innerHTML=`<h3 style="margin-top:12px">Your requests</h3><div class="tablewrap"><table><tr><th>Sent</th><th>Type</th><th>Due</th><th>Status</th></tr>${dsr.data.map(x=>`<tr><td>${fmtD(x.created_at)}</td><td>${esc(x.kind)}</td><td>${fmtD(x.due_at)}</td><td>${esc(x.status)}</td></tr>`).join("")}</table></div>`;
}
function viewTerms(){return `${band("Trust","Terms and payments")}<section class="block prose"><p class="meta">Draft. Have your lawyer review it before launch.</p>
<h3>Plans</h3><p>You pay once for a set number of days. Plans do not renew by themselves. Chapter 1 of every title is free to listen to.</p>
<h3>How payment works</h3><p>Pay by QR code, then enter the sender number or account and the transaction ID. Your access starts after an admin confirms the payment. The days count from that confirmation.</p>
<h3>Refunds</h3><p>Add your refund rules here before launch.</p>
<h3>Audio and text</h3><p>Some chapters are read aloud by synthetic (AI) voices. Books and recordings are for your personal listening only. Do not copy or share them.</p>
<h3>Your account</h3><p>Keep your password private. You can download, correct or erase your data from the Account page. See the <a href="#privacy">privacy notice</a>.</p>
<h3>Contact</h3><p>Add your support contact here before launch.</p></section>`}
function viewPrivacy(){return `${band("Trust","Privacy notice")}<section class="block prose"><p class="meta">Version ${CONSENT_V}. Written to follow the Personal Data Protection Act 2026 of Bangladesh. Have your lawyer review it before launch.</p>
<h3>What we collect</h3><p>Your email, a display name, your plan and payment records (sender number or account and transaction ID), and your consent record.</p><h3>Why</h3><p>To run your account, confirm payments, and keep records the law requires. Marketing emails only if you tick the optional box.</p><h3>Who sees it</h3><p>Admins see display names and plans. Only the Super Admin sees payment records. Your email is not shown to other users.</p><h3>Your rights</h3><p>Download, correct or erase your data from the Account page. Written requests are answered within 30 days.</p><h3>Children</h3><p>If you are under 18, a parent or guardian must agree before you sign up.</p><h3>Contact</h3><p>Add your data protection contact here before launch.</p></section>`}

/* ---------- admin ---------- */
function viewAdmin(){
  if(!isAdmin())return `<section class="block"><div class="empty"><h2>Admins only</h2></div></section>`;
  const tabs=[["overview","Overview"],["payments","Payments"],["members","Members"],["mgt","MGT"],["pdpa","PDPA requests"],["audit","Audit log"]];
  return `${band("Admin","Admin console","Signed in as "+role().replace("_"," ")+".")}<section class="block" style="padding-top:8px"><div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${S.tab===t[0]}" data-act="atab" data-t="${t[0]}">${t[1]}</button>`).join("")}</div><div id="adm"><div class="empty">Loading…</div></div></section>`;
}
function payMgt(){return `<div class="plan"><h3>Payment QR</h3><div class="payqr">${S.qr?`<img src="${esc(S.qr)}" alt="Payment QR" width="180">`:`<p class="meta">No QR uploaded yet.</p>`}</div><label class="f">Upload QR image<input type="file" accept="image/*" data-up="qr"></label></div>
<div class="plan" style="margin-top:16px"><h3>Payment note</h3><p class="meta">Shown to customers under the QR at checkout. For example the account name, or what to write in the payment reference.</p><form id="payNoteForm" class="stackf"><label class="f">Note (optional)<textarea id="pnNote" rows="3" maxlength="400">${esc(S.payNote||"")}</textarea></label><div class="row"><button class="primary" type="submit">Save note</button></div></form></div>`}
function catalogList(){
  const l=S.m2,nm=l==="en"?"English":"Bangla",bs=S.books.filter(b=>b.lang===l);
  return `<div class="row" style="justify-content:space-between"><div class="tabs" style="margin:0" role="tablist" aria-label="Language"><button role="tab" aria-selected="${l==="en"}" data-act="m2" data-v="en">En</button><button role="tab" aria-selected="${l==="bn"}" data-act="m2" data-v="bn">Bn</button></div><button class="primary" data-act="newbook" data-lang="${l}">+ Add a ${nm} book</button></div>
  <div class="booklist">${bs.length?bs.map(b=>`<button class="bookrow" data-act="openbook" data-id="${esc(b.id)}"><span><b>${esc(b.title)}</b>${b.hidden?` <span class="pill warn">hidden</span>`:""}</span><span class="meta">${chOf(b.id).length} chapters ›</span></button>`).join(""):`<div class="empty">No ${nm} books yet.</div>`}</div>`;
}
function bookMgt(b){
  const cs=chOf(b.id),nm=b.lang==="en"?"English":"Bangla";
  return `<div class="row"><button data-act="closebook">‹ All ${nm} books</button></div>
  <h2 style="margin:16px 0 4px">${esc(b.title)} <span class="pill">${LANGN[b.lang]}</span>${b.hidden?` <span class="pill warn">hidden</span>`:""}</h2>
  <div class="plan" style="margin-top:12px"><h3>Book details</h3><div class="mgtgrid"><div>${cover(b)}</div><form id="detailForm" data-id="${esc(b.id)}" class="stackf"><label class="f">Title<input type="text" id="dtTitle" required value="${esc(b.title)}"></label><label class="f">English title (optional)<input type="text" id="dtEn" value="${esc(b.en_title||"")}"></label><label class="f">Writer<input type="text" id="dtAuthor" value="${esc(b.author||"")}"></label><label class="f">Year published<input type="number" id="dtYear" min="0" max="2100" value="${b.pub_year||""}"></label><label class="f">Short description<textarea id="dtBlurb" rows="3" maxlength="300">${esc(b.blurb||"")}</textarea></label><div class="row"><button class="primary" type="submit">Save details</button></div></form></div>
  <label class="f" style="margin-top:12px">Cover image<input type="file" accept="image/*" data-up="cover" data-b="${esc(b.id)}"></label></div>
  <div class="plan" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3>Chapters</h3><button data-act="newch" data-id="${esc(b.id)}">+ Add chapter</button></div>${cs.length?`<div class="tablewrap"><table><tr><th>Chapter</th><th>Audio</th><th>Upload MP3</th><th></th></tr>${cs.map((c,n)=>`<tr><td>${n+1}. ${esc(c.title)} ${c.free?`<span class="pill ok">free</span>`:""}</td><td>${c.audio_path?`<span class="pill ok">uploaded</span>`:`<span class="pill">AI voice only</span>`}</td><td><input type="file" accept="audio/*" data-up="audio" data-b="${esc(b.id)}" data-i="${c.idx}"></td><td><button data-act="editch" data-b="${esc(b.id)}" data-i="${c.idx}">Edit</button> <button class="danger" data-act="delch" data-b="${esc(b.id)}" data-i="${c.idx}">Remove</button></td></tr>`).join("")}</table></div>`:`<p class="meta">No chapters yet. Add the first one.</p>`}</div>
  <div class="plan" style="margin-top:16px"><h3>Full audiobook</h3><p class="meta">One audio file for the whole book. Only members with an active plan can play it. The free Supabase plan accepts files up to 50 MB.</p><div>${b.full_audio_path?`<span class="pill ok">uploaded</span>`:`<span class="pill">none</span>`}</div><label class="f">Upload full audio (MP3)<input type="file" accept="audio/*" data-up="full" data-b="${esc(b.id)}"></label>${b.full_audio_path?`<div class="row"><button class="danger" data-act="delfull" data-id="${esc(b.id)}">Remove full audio</button></div>`:""}</div>
  <div class="plan" style="margin-top:16px"><h3>Visibility</h3><div class="row"><button data-act="hide" data-id="${esc(b.id)}" data-v="${!b.hidden}">${b.hidden?"Show in library":"Hide from library"}</button><button class="danger" data-act="delbook" data-id="${esc(b.id)}">Delete book</button></div></div>`;
}
function mgtHtml(){
  if(!isSuper())return `<div class="notice">Only the Super Admin can manage payments and the catalog.</div>`;
  const tb=(k,l)=>`<button role="tab" aria-selected="${S.m1===k}" data-act="m1" data-v="${k}">${l}</button>`;
  const h=`<div class="tabs" role="tablist" aria-label="Management">${tb("payment","Payment MGT")}${tb("catalog","Catalog")}</div>`;
  if(S.m1==="payment")return h+payMgt();
  return h+(S.mbook&&bookOf(S.mbook)?bookMgt(bookOf(S.mbook)):catalogList());
}
async function fillAdmin(){
  const el=$("#adm");if(!el)return;const t=S.tab;let h="";
  try{
  if(t==="overview"){
    const [m,s,p,d]=await Promise.all([sb.from("profiles").select("id",{count:"exact",head:true}),sb.from("subscriptions").select("*").gt("expires_at",new Date().toISOString()),isSuper()?sb.from("payments").select("id",{count:"exact",head:true}).eq("status","pending"):{count:"-"},sb.from("data_requests").select("id",{count:"exact",head:true}).eq("status","open")]);
    h=`<div class="stats"><div class="stat"><b>${m.count??0}</b>Members</div><div class="stat"><b>${(s.data||[]).length}</b>Active plans</div><div class="stat"><b>${p.count??"-"}</b>Payments to confirm</div><div class="stat"><b>${d.count??0}</b>Open data requests</div></div>`;
  }else if(t==="payments"){
    if(!isSuper())h=`<div class="notice">Only the Super Admin can see and confirm payments.</div>`;
    else{const [p,pr]=await Promise.all([sb.from("payments").select("*").order("created_at",{ascending:false}),sb.from("profiles").select("id,handle")]);const nm=Object.fromEntries((pr.data||[]).map(x=>[x.id,x.handle]));
      h=(p.data||[]).length?`<div class="tablewrap"><table><tr><th>Date</th><th>Member</th><th>Plan</th><th>Sender</th><th>Txn ID</th><th>Status</th><th></th></tr>${p.data.map(x=>`<tr><td>${fmtD(x.created_at)}</td><td>${esc(nm[x.user_id]||"(erased)")}</td><td>${esc(planName(x.plan_id))}</td><td>${esc(x.sender)}</td><td>${esc(x.txn)}</td><td><span class="pill ${x.status==="confirmed"?"ok":x.status==="pending"?"warn":"bad"}">${x.status}</span></td><td>${x.status==="pending"?`<button class="primary" data-act="payok" data-id="${x.id}">Confirm</button> <button class="danger" data-act="payno" data-id="${x.id}">Reject</button>`:""}</td></tr>`).join("")}</table></div><p class="meta" style="margin-top:8px">Check each transaction ID against your wallet or bank statement before confirming.</p>`:`<div class="empty">No payments yet.</div>`}
  }else if(t==="members"){
    const [pr,sb2]=await Promise.all([sb.from("profiles").select("*").order("created_at",{ascending:false}),sb.from("subscriptions").select("*")]);const sm=Object.fromEntries((sb2.data||[]).map(x=>[x.user_id,x]));
    h=`<div class="tablewrap"><table><tr><th>Name</th><th>Role</th><th>Plan</th><th>Ends</th><th>Joined</th><th></th></tr>${(pr.data||[]).map(x=>{const s=sm[x.id];return `<tr><td>${esc(x.handle)}${x.suspended?` <span class="pill bad">suspended</span>`:""}</td><td>${isSuper()&&x.id!==S.user.id?`<select data-act="setrole" data-id="${x.id}">${["listener","admin","super_admin"].map(r=>`<option ${x.role===r?"selected":""}>${r}</option>`).join("")}</select>`:x.role}</td><td>${s?esc(planName(s.plan_id)):"-"}</td><td>${s?fmtD(s.expires_at):"-"}</td><td>${fmtD(x.created_at)}</td><td>${x.id!==S.user.id&&x.role==="listener"?`<button data-act="suspend" data-id="${x.id}" data-v="${!x.suspended}">${x.suspended?"Restore":"Suspend"}</button>`:""}</td></tr>`}).join("")}</table></div><p class="meta" style="margin-top:8px">Emails are not shown here. They stay in the login system.</p>`;
  }else if(t==="mgt"){
    h=mgtHtml();
  }else if(t==="pdpa"){
    const [d,pr]=await Promise.all([sb.from("data_requests").select("*").order("created_at",{ascending:false}),sb.from("profiles").select("id,handle")]);const nm=Object.fromEntries((pr.data||[]).map(x=>[x.id,x.handle]));
    h=(d.data||[]).length?`<div class="tablewrap"><table><tr><th>From</th><th>Type</th><th>Note</th><th>Due</th><th>Status</th><th></th></tr>${d.data.map(x=>{const left=Math.ceil((new Date(x.due_at)-Date.now())/DAY);return `<tr><td>${esc(nm[x.user_id]||"(erased)")}</td><td>${esc(x.kind)}</td><td>${esc(x.note||"")}</td><td>${fmtD(x.due_at)} ${x.status==="open"?`<span class="pill ${left<0?"bad":left<7?"warn":""}">${left<0?"overdue":left+"d left"}</span>`:""}</td><td>${esc(x.status)}</td><td>${x.status==="open"?`<button data-act="ddone" data-id="${x.id}">Mark done</button>`:""}</td></tr>`}).join("")}</table></div>`:`<div class="empty">No requests.</div>`;
  }else if(t==="audit"){
    const a=await sb.from("audit_log").select("*").order("at",{ascending:false}).limit(100);
    h=(a.data||[]).length?`<div class="tablewrap"><table><tr><th>When</th><th>Action</th><th>Target</th></tr>${a.data.map(x=>`<tr><td>${new Date(x.at).toLocaleString("en-GB")}</td><td>${esc(x.action)}</td><td>${esc(x.target||"")}</td></tr>`).join("")}</table></div>`:`<div class="empty">Nothing logged yet.</div>`;
  }}catch(e){h=`<div class="notice warn">${esc(errMsg(e))}</div>`}
  el.innerHTML=h;
}

/* ---------- player ---------- */
const JL={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const PS=Object.assign({speed:1,vol:1,skip:15,txt:1,auto:true,tint:true},JL.get("kothok.player",{}));
const savePS=()=>JL.set("kothok.player",PS);
const SPEEDS=[.75,1,1.25,1.5,1.75,2];
const P={book:null,full:false,ci:0,audio:new Audio(),mode:null,tts:false,sents:[],si:0,playing:false,buf:false,open:false,tab:"chapters",sleepAt:0,sleepEnd:false,sleepM:"0",sleepIv:null,path:null,dragging:false,lastSave:0,covBook:null,qHtml:"",raKey:"",hl:null};
const A=P.audio;A.preload="metadata";A.defaultPlaybackRate=PS.speed;A.playbackRate=PS.speed;A.volume=PS.vol;
const fmtT=s=>{if(!isFinite(s)||s<0)return"0:00";s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+x:m+":"+x};
const IC={
  play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
  pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/>',
  prev:'<path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/>',
  next:'<path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/>',
  down:'<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  list:'<path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  vol:'<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  x:'<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  spin:'<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-opacity=".25"/><path d="M12 4a8 8 0 0 1 8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
};
const I=(n,s=22)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"${n==="spin"?' class="spin"':""}>${IC[n]}</svg>`;
const skipI=(dir,n,s=28)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><g ${dir>0?'transform="translate(24 0) scale(-1 1)"':""}><path d="M12 4V1L7.5 5 12 9V6a7 7 0 1 1-7 7H3a9 9 0 1 0 9-9z" fill="currentColor"/></g><text x="12" y="16" font-size="7.5" font-weight="700" text-anchor="middle" fill="currentColor" font-family="sans-serif">${n}</text></svg>`;
const EQ='<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';

/* playback */
function stopTTS(){speechSynthesis.cancel();P.tts=false}
function pauseAll(){A.pause();stopTTS();P.playing=false;P.buf=false;syncPlayer()}
function savePos(reset){
  if(!P.book)return;const all=JL.get("kothok.pos",{});
  all[P.book]={ci:P.full?-1:P.ci,full:P.full,t:reset||P.mode!=="audio"?0:Math.floor(A.currentTime||0),si:reset?0:P.si};JL.set("kothok.pos",all);
}
function speakFrom(i){
  const b=bookOf(P.book);P.si=i;P.mode="tts";speechSynthesis.cancel();
  if(i>=P.sents.length){P.playing=false;P.tts=false;P.si=0;savePos(true);return chapterEnded()}
  const u=new SpeechSynthesisUtterance(P.sents[i]);u.lang=b.lang==="bn"?"bn-BD":"en-GB";u.rate=Math.min(2.5,.95*PS.speed);u.volume=PS.vol;
  const vs=speechSynthesis.getVoices(),v=vs.find(v=>v.lang.replace("_","-").toLowerCase().startsWith(b.lang==="bn"?"bn":"en-gb"))||vs.find(v=>v.lang.toLowerCase().startsWith(b.lang));if(v)u.voice=v;
  u.onend=()=>{if(P.playing&&P.tts&&P.si===i)speakFrom(i+1)};
  P.tts=true;P.playing=true;P.buf=false;speechSynthesis.speak(u);syncPlayer();pushMeta();
}
async function startAudio(url,path,resume){
  P.mode="audio";P.path=path;A.src=url;A.playbackRate=PS.speed;A.volume=PS.vol;
  if(resume)A.addEventListener("loadedmetadata",()=>{try{if(isFinite(A.duration)&&resume<A.duration-10)A.currentTime=resume}catch(e){}},{once:true});
  P.playing=true;
  try{await A.play()}catch(e){P.playing=false;P.buf=false;if(!e||e.name!=="AbortError")toast("Tap play to start.")}
  syncPlayer();pushMeta();
}
async function loadChapter(bid,ci){
  const b=bookOf(bid),c=chOf(bid).find(x=>x.idx===ci);if(!b||!c)return;
  if(!canPlay(c)){if(!S.user){toast("Log in to listen.");signupModal()}else{toast("Subscribe to unlock this chapter.");location.hash="plans"}return}
  pauseAll();P.book=bid;P.full=false;P.ci=ci;P.si=0;P.mode=null;P.sents=[];
  const sv=JL.get("kothok.pos",{})[bid],same=sv&&!sv.full&&sv.ci===ci;
  P.buf=true;syncPlayer();
  if(c.audio_path){
    const r=await sb.storage.from("audio").createSignedUrl(c.audio_path,3600);
    if(P.book!==bid||P.ci!==ci||P.full)return;
    if(r.data&&r.data.signedUrl)return startAudio(r.data.signedUrl,c.audio_path,same&&sv.t>5?sv.t:0);
    toast("Audio not available, using voice.");
  }
  if(!S.texts[bid+":"+ci])await loadTexts(bid);
  if(P.book!==bid||P.ci!==ci||P.full)return;
  const txt=S.texts[bid+":"+ci];if(!txt){P.buf=false;P.book=null;syncPlayer();toast("This chapter is locked.");return}
  P.sents=txt.match(/[^।.!?]+[।.!?]*/g)||[txt];speakFrom(same&&sv.si>0&&sv.si<P.sents.length?sv.si:0);
}
async function loadFull(bid){
  const b=bookOf(bid);if(!b||!b.full_audio_path)return;
  if(!(active()||isAdmin())){if(!S.user){toast("Log in to listen.");signupModal()}else{toast("Subscribe to unlock the full audiobook.");location.hash="plans"}return}
  pauseAll();P.book=bid;P.full=true;P.ci=-1;P.mode=null;P.buf=true;syncPlayer();
  const sv=JL.get("kothok.pos",{})[bid];
  const r=await sb.storage.from("audio").createSignedUrl(b.full_audio_path,3600);
  if(P.book!==bid||!P.full)return;
  if(!r.data||!r.data.signedUrl){toast("Audio not available.");P.full=false;P.book=null;P.buf=false;syncPlayer();return}
  startAudio(r.data.signedUrl,b.full_audio_path,sv&&sv.full&&sv.t>5?sv.t:0);
}
function chapterEnded(){
  if(P.sleepEnd){clearSleep();pauseAll();toast("Sleep timer: stopped at the end of the chapter.");return}
  nextChapter(true);
}
function nextChapter(auto){
  if(P.full){P.playing=false;syncPlayer();return}
  const cs=chOf(P.book),k=cs.findIndex(c=>c.idx===P.ci),n=cs[k+1];
  if(!n||(auto===true&&!PS.auto)){P.playing=false;syncPlayer();return}
  if(canPlay(n))loadChapter(P.book,n.idx);else{P.playing=false;syncPlayer();if(auto===true)toast("Subscribe to keep listening.")}
}
function prevChapter(){
  if(!P.book)return;
  if(P.mode==="audio"&&A.currentTime>4){A.currentTime=0;return}
  if(P.mode==="tts"&&P.si>2){speakFrom(0);return}
  if(P.full){A.currentTime=0;return}
  const cs=chOf(P.book),k=cs.findIndex(c=>c.idx===P.ci);
  if(k>0)loadChapter(P.book,cs[k-1].idx);else if(P.mode==="audio")A.currentTime=0;else speakFrom(0);
}
function togglePlay(){
  if(!P.book)return;
  if(P.playing){pauseAll();savePos();return}
  if(P.mode==="audio"&&A.src){P.playing=true;A.play().catch(()=>{P.playing=false;syncPlayer()});syncPlayer();return}
  if(P.mode==="tts"&&P.sents.length){speakFrom(P.si);return}
  if(P.full)loadFull(P.book);else loadChapter(P.book,P.ci);
}
function skipBy(s){
  if(!P.book)return;
  if(P.mode==="audio"){const d=A.duration;A.currentTime=Math.max(0,isFinite(d)?Math.min(d-1,A.currentTime+s):A.currentTime+s)}
  else if(P.mode==="tts"){const n=Math.max(0,Math.min(P.sents.length-1,P.si+Math.round(s/6)));if(P.playing)speakFrom(n);else{P.si=n;syncPlayer()}}
}
function setSpeed(v){PS.speed=v;savePS();A.playbackRate=v;A.defaultPlaybackRate=v;syncPlayer()}
function clearSleep(){P.sleepAt=0;P.sleepEnd=false;P.sleepM="0";if(P.sleepIv){clearInterval(P.sleepIv);P.sleepIv=null}A.volume=PS.vol;updSleepUI()}
function setSleep(m){
  clearSleep();P.sleepM=String(m);
  if(m==="end"){P.sleepEnd=true;toast("Will stop at the end of this chapter.")}
  else if(+m>0){P.sleepAt=Date.now()+(+m)*60000;toast("Sleep timer: "+m+" minutes.");
    P.sleepIv=setInterval(()=>{const left=P.sleepAt-Date.now();if(left<=0){clearSleep();pauseAll();toast("Sleep timer: paused.");return}if(P.mode==="audio"&&left<8000)A.volume=PS.vol*Math.max(.05,left/8000);updSleepUI()},1000)}
  updSleepUI();
}
function updSleepUI(){
  const left=P.sleepAt?Math.max(0,P.sleepAt-Date.now()):0,txt=P.sleepEnd?"End of chapter":P.sleepAt?Math.ceil(left/60000)+" min left":"Sleep";
  document.querySelectorAll(".js-sleepl").forEach(x=>x.textContent=txt);
  document.querySelectorAll(".js-sleepb").forEach(x=>x.classList.toggle("on",!!(P.sleepEnd||P.sleepAt)));
  document.querySelectorAll('[data-act="psleep"]').forEach(x=>{const m=x.dataset.m;x.setAttribute("aria-pressed",String(m===P.sleepM))});
}

/* progress */
function progInfo(){
  if(P.mode==="audio"){const d=A.duration,t=A.currentTime;return{f:isFinite(d)&&d>0?t/d:0,a:fmtT(t),b:fmtT(d)}}
  if(P.mode==="tts"){const n=P.sents.length;return{f:n>1?P.si/(n-1):0,a:String(P.si+1),b:String(n)}}
  return{f:0,a:"0:00",b:"0:00"};
}
const setFill=x=>x.style.setProperty("--p",(x.value/(x.max||1000)*100)+"%");
function updProg(){
  const q=progInfo();
  document.querySelectorAll(".js-seek").forEach(x=>{if(!P.dragging)x.value=Math.round(q.f*1000);setFill(x)});
  document.querySelectorAll(".js-tc").forEach(x=>x.textContent=q.a);
  document.querySelectorAll(".js-td").forEach(x=>x.textContent=q.b);
  document.querySelectorAll(".js-pf").forEach(x=>x.style.width=(q.f*100)+"%");
}
function previewSeek(f){
  document.querySelectorAll(".js-tc").forEach(x=>x.textContent=P.mode==="audio"?fmtT(f*(A.duration||0)):String(Math.round(f*(P.sents.length-1))+1));
}
function commitSeek(f){
  if(P.mode==="audio"){if(isFinite(A.duration))A.currentTime=f*A.duration}
  else if(P.mode==="tts"&&P.sents.length){const n=Math.round(f*(P.sents.length-1));if(P.playing)speakFrom(n);else{P.si=n;syncPlayer()}}
}
A.addEventListener("ended",()=>{P.playing=false;savePos(true);chapterEnded()});
A.addEventListener("timeupdate",()=>{if(!P.dragging)updProg();const n=Date.now();if(n-P.lastSave>5000){P.lastSave=n;savePos()}});
A.addEventListener("waiting",()=>{if(P.mode==="audio"){P.buf=true;syncPlayer()}});
A.addEventListener("playing",()=>{P.buf=false;P.playing=true;syncPlayer()});
A.addEventListener("pause",()=>{if(!A.ended&&P.mode==="audio"&&P.playing){P.playing=false;syncPlayer()}});
A.addEventListener("loadedmetadata",updProg);A.addEventListener("durationchange",updProg);
A.addEventListener("error",async()=>{
  if(!P.path||P.retry)return;P.retry=true;const t=A.currentTime||0,was=P.playing;
  const r=await sb.storage.from("audio").createSignedUrl(P.path,3600);
  if(r.data&&r.data.signedUrl){A.src=r.data.signedUrl;A.addEventListener("loadedmetadata",()=>{try{A.currentTime=t}catch(e){}if(was)A.play().catch(()=>{})},{once:true})}
  setTimeout(()=>{P.retry=false},5000);
});
window.addEventListener("pagehide",()=>savePos());

/* lock screen and headset buttons */
function pushMeta(){
  if(!("mediaSession" in navigator)||!P.book)return;
  const b=bookOf(P.book),c=P.full?null:chOf(P.book).find(x=>x.idx===P.ci);
  try{navigator.mediaSession.metadata=new MediaMetadata({title:c?c.title:b.title,artist:b.author||"Kothok",album:b.title,artwork:[{src:new URL("icon-512.png",location.href).href,sizes:"512x512",type:"image/png"}]})}catch(e){}
}
if("mediaSession" in navigator){
  const ms=(k,f)=>{try{navigator.mediaSession.setActionHandler(k,f)}catch(e){}};
  ms("play",()=>{if(!P.playing)togglePlay()});ms("pause",()=>{if(P.playing)togglePlay()});
  ms("previoustrack",prevChapter);ms("nexttrack",()=>nextChapter());
  ms("seekbackward",d=>skipBy(-(d&&d.seekOffset||PS.skip)));ms("seekforward",d=>skipBy(d&&d.seekOffset||PS.skip));
  ms("seekto",d=>{if(P.mode==="audio"&&d&&isFinite(d.seekTime))A.currentTime=d.seekTime});
}

/* rendering */
function thumb(b){
  if(b.cover_url)return `<span class="tc" style="background:center/cover url('${esc(b.cover_url)}')"></span>`;
  return `<span class="tc" style="background:linear-gradient(150deg,${esc(b.color1||"#14516B")},${esc(b.color2||"#3AA1A0")})">${esc(b.glyph||b.title[0])}</span>`;
}
function buildPlayer(el){
  const chips=(act,key,arr,fmt)=>arr.map(v=>`<button class="pchip" data-act="${act}" data-v="${v}" aria-pressed="false">${fmt(v)}</button>`).join("");
  el.innerHTML=`<div class="pmini">
<div class="pprog" aria-hidden="true"><i class="js-pf"></i></div>
<button class="pm-open" data-act="pexpand" aria-label="Open the player"><span class="pcov js-cov"></span><span class="ptxt"><b class="js-title"></b><span class="js-sub"></span></span></button>
<div class="pm-mid"><div class="pbtns"><button class="pb" data-act="prev" aria-label="Previous">${I("prev")}</button><button class="pb js-skipb" data-act="pback"></button><button class="pplay js-play" data-act="toggle"></button><button class="pb js-skipf" data-act="pfwd"></button><button class="pb" data-act="next" aria-label="Next chapter">${I("next")}</button></div>
<div class="pseekrow"><span class="js-tc">0:00</span><input type="range" class="pr js-seek" min="0" max="1000" value="0" aria-label="Seek"><span class="js-td">0:00</span></div></div>
<div class="pm-right"><button class="pchip js-speedb" data-act="pspeed" aria-label="Playback speed"></button><label class="pvol" title="Volume">${I("vol",18)}<input type="range" class="pr js-vol" min="0" max="100" aria-label="Volume"></label><button class="pb" data-act="pexpand" aria-label="Chapters and settings">${I("list")}</button></div>
<div class="pm-mob"><button class="pplay js-play" data-act="toggle"></button><button class="pb" data-act="next" aria-label="Next chapter">${I("next")}</button></div>
</div>
<div class="psheet" role="dialog" aria-label="Now playing">
<div class="ps-top"><button class="pb" data-act="pcollapse" aria-label="Minimise the player">${I("down",26)}</button><span class="ps-hd">Now playing</span><button class="pb" data-act="pclose" aria-label="Stop and close the player">${I("x")}</button></div>
<div class="ps-body">
<div class="ps-main">
<div class="pbig js-bigcov"></div>
<div class="ps-meta"><h2 class="js-title"></h2><p class="js-sub"></p><p class="js-auth"></p><span class="pmode js-mode" hidden>AI voice</span></div>
<div class="pseekrow big"><span class="js-tc">0:00</span><input type="range" class="pr js-seek" min="0" max="1000" value="0" aria-label="Seek"><span class="js-td">0:00</span></div>
<div class="pbtns big"><button class="pb js-skipb" data-act="pback"></button><button class="pb" data-act="prev" aria-label="Previous">${I("prev",28)}</button><button class="pplay big js-play" data-act="toggle"></button><button class="pb" data-act="next" aria-label="Next chapter">${I("next",28)}</button><button class="pb js-skipf" data-act="pfwd"></button></div><div class="pbtns big"><button class="pchip js-speedb" data-act="pspeed" aria-label="Playback speed"></button><button class="pchip js-sleepb" data-act="ptab" data-t="set" aria-label="Sleep timer">${I("moon",16)}<span class="js-sleepl">Sleep</span></button></div>
</div>
<div class="ps-side">
<div class="ptabs" role="tablist"><button role="tab" data-act="ptab" data-t="chapters">Chapters</button><button role="tab" data-act="ptab" data-t="ra">Read along</button><button role="tab" data-act="ptab" data-t="set">Settings</button></div>
<div class="ppanel js-p-chapters"></div>
<div class="ppanel js-p-ra" hidden></div>
<div class="ppanel pset js-p-set" hidden>
<h4>Speed</h4><div class="pchips">${chips("pspeedset","speed",SPEEDS,v=>v+"×")}</div>
<h4>Skip buttons</h4><div class="pchips">${chips("pskipset","skip",[10,15,30],v=>v+" sec")}</div>
<h4>Sleep timer</h4><div class="pchips"><button class="pchip" data-act="psleep" data-m="0" aria-pressed="true">Off</button>${[10,15,30,45,60].map(m=>`<button class="pchip" data-act="psleep" data-m="${m}" aria-pressed="false">${m} min</button>`).join("")}<button class="pchip" data-act="psleep" data-m="end" aria-pressed="false">End of chapter</button></div>
<h4>Playback</h4>
<button class="pswitch js-auto" role="switch" data-act="pauto" aria-checked="true"><span>Play the next chapter automatically</span><i></i></button>
<button class="pswitch js-tint" role="switch" data-act="ptint" aria-checked="true"><span>Colour the player like the book cover</span><i></i></button>
<h4>Read-along text size</h4><div class="pchips"><button class="pchip" data-act="ptxt" data-d="-1" aria-label="Smaller text">A−</button><span class="js-txv pchipv"></span><button class="pchip" data-act="ptxt" data-d="1" aria-label="Larger text">A+</button></div>
<p class="pnote">Keys: Space play or pause, Left and Right arrows skip. The app remembers your speed, volume and where you stopped in each book.</p>
</div>
</div></div></div>`;
  el.dataset.built="1";
  el.querySelectorAll(".js-vol").forEach(v=>{v.value=Math.round(PS.vol*100)});
}
function renderQueue(){
  const el=$(".js-p-chapters");if(!el||!P.book)return;
  const b=bookOf(P.book),cs=chOf(P.book);let h="";
  if(b.full_audio_path){const ok=active()||isAdmin();h+=`<button class="pqrow${P.full?" now":""}" data-act="playfull" data-b="${esc(P.book)}"><span class="pqn">${P.full&&P.playing?EQ:"★"}</span><span class="pqt">Full audiobook</span><span class="pqm">${ok?"":"Members"}</span></button>`}
  h+=cs.map((c,k)=>{const now=!P.full&&c.idx===P.ci;return `<button class="pqrow${now?" now":""}" data-act="play" data-b="${esc(P.book)}" data-i="${c.idx}"><span class="pqn">${now&&P.playing?EQ:k+1}</span><span class="pqt">${esc(c.title)}</span><span class="pqm">${canPlay(c)?(c.free?"Free":""):"Members"}</span></button>`}).join("");
  if(!h)h='<div class="empty">No chapters yet.</div>';
  if(h!==P.qHtml){P.qHtml=h;el.innerHTML=h}
}
function renderRA(){
  const el=$(".js-p-ra");if(!el||!P.book)return;
  const key=P.book+":"+P.ci+":"+P.full+":"+(S.texts[P.book+":"+P.ci]?1:0);if(key===P.raKey)return;P.raKey=key;P.hl=null;
  if(P.full){el.innerHTML='<div class="empty">Read-along works chapter by chapter. Pick a chapter to see its text.</div>';return}
  const t=S.texts[P.book+":"+P.ci];
  if(!t){el.innerHTML='<div class="empty">Loading the text…</div>';const bk=P.book;loadTexts(bk).then(()=>{if(P.book===bk)renderRA()});return}
  const ss=t.match(/[^।.!?]+[।.!?]*/g)||[t];
  el.innerHTML=`<p class="pnote" style="margin:0 0 12px">${P.mode==="tts"?"Tap a sentence to jump to it.":"This chapter has a recorded voice, so the text does not follow along."}</p><div class="pra">${ss.map((s,i)=>`<span class="s" data-act="psent" data-i="${i}">${esc(s)}</span>`).join("")}</div>`;
  hiliteSent();
}
function hiliteSent(){
  const box=$(".js-p-ra .pra");if(!box)return;box.classList.toggle("tts",P.mode==="tts");
  if(P.hl)P.hl.classList.remove("on");P.hl=null;
  if(P.mode!=="tts")return;
  const s=box.querySelector(`[data-i="${P.si}"]`);if(!s)return;s.classList.add("on");P.hl=s;
  if(P.open&&P.tab==="ra"&&P.playing)s.scrollIntoView({block:"center",behavior:"smooth"});
}
function syncPlayer(){
  const el=$("#player");
  if(!P.book){el.hidden=true;document.body.classList.remove("pl-open");try{if("mediaSession" in navigator)navigator.mediaSession.playbackState="none"}catch(e){}return}
  const b=bookOf(P.book),c=P.full?null:chOf(P.book).find(x=>x.idx===P.ci);
  if(!b||(!P.full&&!c)){el.hidden=true;return}
  if(!el.dataset.built)buildPlayer(el);
  el.hidden=false;
  const k=P.full?0:chOf(P.book).findIndex(x=>x.idx===P.ci)+1,sub=P.full?"Full audiobook":`Chapter ${k}: ${c.title}`;
  el.querySelectorAll(".js-title").forEach(x=>x.textContent=b.title);
  el.querySelectorAll(".js-sub").forEach(x=>x.textContent=sub);
  el.querySelectorAll(".js-auth").forEach(x=>x.textContent=b.author||"");
  if(P.covBook!==P.book){P.covBook=P.book;el.querySelectorAll(".js-cov").forEach(x=>x.innerHTML=thumb(b));el.querySelectorAll(".js-bigcov").forEach(x=>x.innerHTML=cover(b));P.qHtml="";P.raKey=""}
  const ico=P.buf?"spin":P.playing?"pause":"play",lbl=P.playing?"Pause":"Play";
  el.querySelectorAll(".js-play").forEach(x=>{x.innerHTML=I(ico,x.classList.contains("big")?34:24);x.setAttribute("aria-label",P.buf?"Loading":lbl)});
  el.querySelectorAll(".js-skipb").forEach(x=>{x.innerHTML=skipI(-1,PS.skip);x.setAttribute("aria-label","Back "+PS.skip+" seconds")});
  el.querySelectorAll(".js-skipf").forEach(x=>{x.innerHTML=skipI(1,PS.skip);x.setAttribute("aria-label","Forward "+PS.skip+" seconds")});
  el.querySelectorAll(".js-speedb").forEach(x=>{x.textContent=PS.speed+"×"});
  el.querySelectorAll(".js-mode").forEach(x=>x.hidden=P.mode!=="tts");
  el.dataset.tint=PS.tint?"1":"0";el.style.setProperty("--pc1",b.color1||"#14516B");el.style.setProperty("--pc2",b.color2||"#3AA1A0");el.style.setProperty("--tx",PS.txt);
  el.classList.toggle("open",P.open);document.body.classList.toggle("pl-open",P.open);
  el.querySelectorAll('[data-act="pspeedset"]').forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===PS.speed)));
  el.querySelectorAll('[data-act="pskipset"]').forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.v===PS.skip)));
  el.querySelector(".js-auto").setAttribute("aria-checked",String(PS.auto));el.querySelector(".js-tint").setAttribute("aria-checked",String(PS.tint));
  el.querySelectorAll(".js-txv").forEach(x=>x.textContent=Math.round(PS.txt*100)+"%");
  el.querySelectorAll(".ptabs [role=tab]").forEach(x=>x.setAttribute("aria-selected",String(x.dataset.t===P.tab)));
  ["chapters","ra","set"].forEach(t=>{const p=el.querySelector(".js-p-"+t);if(p)p.hidden=P.tab!==t});
  if(P.open){renderQueue();if(P.tab==="ra")renderRA();hiliteSent()}
  updSleepUI();updProg();
  try{if("mediaSession" in navigator)navigator.mediaSession.playbackState=P.playing?"playing":"paused"}catch(e){}
}
function renderPlayer(){syncPlayer()}
function playerAct(a,t){
  switch(a){
    case "pexpand":P.open=true;syncPlayer();setTimeout(()=>{const x=$(".psheet [data-act=pcollapse]");if(x)x.focus()},0);return true;
    case "pcollapse":P.open=false;syncPlayer();setTimeout(()=>{const x=$(".pm-open");if(x)x.focus()},0);return true;
    case "pclose":pauseAll();savePos();P.book=null;P.open=false;P.mode=null;P.covBook=null;clearSleep();syncPlayer();return true;
    case "pback":skipBy(-PS.skip);return true;
    case "pfwd":skipBy(PS.skip);return true;
    case "pspeed":setSpeed(SPEEDS[(SPEEDS.indexOf(PS.speed)+1)%SPEEDS.length]||1);return true;
    case "pspeedset":setSpeed(+t.dataset.v);return true;
    case "pskipset":PS.skip=+t.dataset.v;savePS();syncPlayer();return true;
    case "psleep":setSleep(t.dataset.m);return true;
    case "pauto":PS.auto=!PS.auto;savePS();syncPlayer();return true;
    case "ptint":PS.tint=!PS.tint;savePS();syncPlayer();return true;
    case "ptxt":PS.txt=Math.min(1.8,Math.max(.8,+(PS.txt+.1*(+t.dataset.d)).toFixed(2)));savePS();syncPlayer();return true;
    case "ptab":P.tab=t.dataset.t;P.open=true;syncPlayer();return true;
    case "psent":if(P.mode==="tts")speakFrom(+t.dataset.i);return true;
  }
  return false;
}
document.addEventListener("input",e=>{
  const el=e.target;if(!el||!el.classList)return;
  if(el.classList.contains("js-seek")){P.dragging=true;previewSeek(el.value/1000);document.querySelectorAll(".js-seek").forEach(x=>{x.value=el.value;setFill(x)})}
  else if(el.classList.contains("js-vol")){PS.vol=el.value/100;A.volume=PS.vol;savePS();document.querySelectorAll(".js-vol").forEach(x=>{x.value=el.value;setFill(x)})}
});
document.addEventListener("change",e=>{const el=e.target;if(el&&el.classList&&el.classList.contains("js-seek")){commitSeek(el.value/1000);P.dragging=false;updProg()}});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&P.open){P.open=false;syncPlayer();return}
  if(!P.book||e.ctrlKey||e.metaKey||e.altKey)return;
  const tg=e.target,tag=tg&&tg.tagName;if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||(tg&&tg.isContentEditable))return;
  if(e.code==="Space"&&tag!=="BUTTON"&&tag!=="A"){e.preventDefault();togglePlay()}
  else if(e.key==="ArrowLeft")skipBy(-PS.skip);else if(e.key==="ArrowRight")skipBy(PS.skip);
});

/* ---------- modals ---------- */
function signupModal(){openModal(`<h2>Create your account</h2><form id="signupForm" class="stackf"><label class="f">Display name<input type="text" id="suName" required minlength="2" autocomplete="nickname"></label><label class="f">Email<input type="email" id="suEmail" required autocomplete="email"></label><label class="f">Password (8 or more characters)<input type="password" id="suPw" required minlength="8" autocomplete="new-password"></label>
<label class="chk"><input type="checkbox" id="suC1" required><span>I have read the <a href="#privacy" data-act="mclose">privacy notice</a> and agree to my data being used to run my account.</span></label><label class="chk"><input type="checkbox" id="suAge" required><span>I am 18 or older, or my parent or guardian has agreed.</span></label><label class="chk"><input type="checkbox" id="suMkt"><span>Send me news about new books (optional).</span></label>
<div class="row"><button class="primary" type="submit">Sign up</button><button type="button" data-act="login">I already have an account</button><button type="button" data-act="mclose">Cancel</button></div><div id="suErr" class="meta" role="alert"></div></form>`)}
function loginModal(){openModal(`<h2>Log in</h2><form id="loginForm" class="stackf"><label class="f">Email<input type="email" id="lgEmail" required autocomplete="email"></label><label class="f">Password<input type="password" id="lgPw" required autocomplete="current-password"></label><div class="row"><button class="primary" type="submit">Log in</button><button type="button" data-act="signup">Create an account</button><button type="button" data-act="forgot">Forgot password</button></div><div id="lgErr" class="meta" role="alert"></div></form>`)}
function checkoutModal(pid){
  const p=S.plans.find(x=>x.id===pid);
  openModal(`<h2>${esc(p.name)}: ৳${p.price}</h2><div class="payqr">${S.qr?`<img src="${esc(S.qr)}" alt="Payment QR code" width="220"><p class="meta">Scan and pay ৳${p.price}. Then fill in the two boxes below.</p>${S.payNote?`<p class="meta" style="white-space:pre-line">${esc(S.payNote)}</p>`:""}`:`<div class="notice warn">The payment QR is not set up yet. Please try again later.</div>`}</div>
  <form id="checkoutForm" data-p="${esc(pid)}" class="stackf"><label class="f">Your sender number or bank account number<input type="text" id="ckSender" required></label><label class="f">Transaction ID<input type="text" id="ckTxn" required minlength="6"></label><div class="row"><button class="primary" type="submit" ${S.qr?"":"disabled"}>I have paid</button><button type="button" data-act="mclose">Cancel</button></div><div id="ckErr" class="meta" role="alert"></div></form><p class="meta">Your plan starts when we confirm the payment. It shows as pending until then.</p>`);
}

function bookModal(lang){openModal(`<h2>Add a new book</h2><form id="bookForm" class="stackf"><label class="f">Title<input type="text" id="bkTitle" required></label><label class="f">English title (optional)<input type="text" id="bkEn"></label><label class="f">Writer<input type="text" id="bkAuthor"></label><label class="f">Year published<input type="number" id="bkYear" min="0" max="2100"></label><label class="f">Language<select id="bkLang"><option value="en" ${lang==="en"?"selected":""}>English</option><option value="bn" ${lang==="bn"?"selected":""}>বাংলা</option></select></label><label class="f">Short description<textarea id="bkBlurb" rows="3" maxlength="300"></textarea></label><div class="row"><button class="primary" type="submit">Add book</button><button type="button" data-act="mclose">Cancel</button></div><div id="bkErr" class="meta" role="alert"></div></form>`)}
async function chapterModal(bid,idx){
  const c=idx==null?null:chOf(bid).find(x=>x.idx===idx);let body="";
  if(c){const r=await sb.from("chapter_text").select("body").eq("book_id",bid).eq("idx",idx).maybeSingle();body=(r.data&&r.data.body)||""}
  openModal(`<h2>${c?"Edit chapter":"Add a chapter"}</h2><form id="chForm" data-b="${esc(bid)}" data-i="${c?c.idx:""}" class="stackf"><label class="f">Chapter title<input type="text" id="chTitle" required value="${esc(c?c.title:"")}"></label><label class="f">Text of the chapter<textarea id="chBody" rows="10" required>${esc(body)}</textarea></label><label class="chk"><input type="checkbox" id="chFree" ${(c?c.free:!chOf(bid).length)?"checked":""}><span>Free for everyone (use for the first chapter only)</span></label><div class="row"><button class="primary" type="submit">Save</button><button type="button" data-act="mclose">Cancel</button></div><div id="chErr" class="meta" role="alert"></div></form>`);
}
const slug=t=>{const s=(t||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);return s||"book-"+Date.now().toString(36)};
const logAdmin=(action,target)=>sb.from("audit_log").insert({actor:S.user.id,action,target}).then(()=>{},()=>{});

/* ---------- routing ---------- */
async function route(){
  renderNav();const h=location.hash.slice(1)||"home",[v,arg]=h.split("/"),el=$("#view");
  if(!S.ready){el.innerHTML=`<div class="empty" style="margin-top:40px">Loading…</div>`;return}
  el.innerHTML=({home:viewHome,library:viewLibrary,plans:viewPlans,account:viewAccount,admin:viewAdmin,privacy:viewPrivacy,terms:viewTerms,book:()=>viewBook(arg)}[v]||viewHome)();
  window.scrollTo(0,0);
  if(v==="book"&&bookOf(arg)){await loadTexts(arg);const sc=$("#scr");const cs=chOf(arg),i=P.book===arg?P.ci:(cs[0]?cs[0].idx:0),cur=cs.find(c=>c.idx===i),t=S.texts[arg+":"+i];if(sc&&t)sc.innerHTML=`<div class="script"><h3>${esc(cur?cur.title:"")}</h3><p style="margin-top:8px">${esc(t)}</p></div>`}
  if(v==="account")fillAccount();if(v==="admin")fillAdmin();
}
window.addEventListener("hashchange",route);
document.addEventListener("input",e=>{if(e.target&&e.target.id==="libq")libFilter()});

/* ---------- events ---------- */
document.addEventListener("click",async e=>{
  const t=e.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;
  if(a==="mbg"){if(e.target===t)closeModal();return}
  try{
  if(playerAct(a,t))return;
  if(a==="mclose")closeModal();
  else if(a==="libf"){document.querySelectorAll('[data-act="libf"]').forEach(x=>x.setAttribute("aria-pressed",String(x===t)));libFilter()}
  else if(a==="signup")signupModal();else if(a==="login")loginModal();
  else if(a==="logout"){pauseAll();P.book=null;renderPlayer();await sb.auth.signOut();toast("Logged out");location.hash="home";await refresh()}
  else if(a==="resend"){if(t.disabled)return;t.disabled=true;const r=await sb.auth.resend({type:"signup",email:t.dataset.email,options:{emailRedirectTo:location.origin+location.pathname}});const m=$("#rsMsg");if(r.error){if(m)m.textContent=errMsg(r.error);setTimeout(()=>{t.disabled=false},30000)}else{if(m)m.textContent="Sent again. It can take a minute.";setTimeout(()=>{t.disabled=false},60000)}}
  else if(a==="forgot"){const em=($("#lgEmail")||{}).value;if(!em){$("#lgErr").textContent="Type your email first.";return}const r=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});$("#lgErr").textContent=r.error?errMsg(r.error):"We sent a reset link to your email."}
  else if(a==="play")loadChapter(t.dataset.b,+t.dataset.i);
  else if(a==="toggle")togglePlay();
  else if(a==="next")nextChapter();else if(a==="prev")prevChapter();
  else if(a==="choose"){const p=S.plans.find(x=>x.id===t.dataset.p);if(!S.user){toast("Create an account first.");signupModal();return}
    if(!p.price){const r=await sb.rpc("start_trial");if(r.error)toast(r.error.message.includes("already")?"You already have or had a plan.":errMsg(r.error));else{toast("Free trial started");await refresh()}}else checkoutModal(p.id)}
  else if(a==="export"){const [p,s,pay,d]=await Promise.all([sb.from("profiles").select("*").eq("id",S.user.id),sb.from("subscriptions").select("*").eq("user_id",S.user.id),sb.from("payments").select("*").eq("user_id",S.user.id),sb.from("data_requests").select("*").eq("user_id",S.user.id)]);
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),email:S.user.email,profile:p.data,subscription:s.data,payments:pay.data,requests:d.data},null,2)],{type:"application/json"});const l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download="my-kothok-data.json";l.click()}
  else if(a==="erase-ask")openModal(`<h2>Erase your account?</h2><p>This deletes your login, profile, plan and payment records. It cannot be undone.</p><div class="row"><button class="danger" data-act="erase">Yes, erase everything</button><button data-act="mclose">Cancel</button></div>`);
  else if(a==="erase"){const r=await sb.rpc("erase_me");if(r.error)throw r.error;await sb.auth.signOut();closeModal();toast("Your account was erased");location.hash="home";await refresh()}
  else if(a==="atab"){S.tab=t.dataset.t;route()}
  else if(a==="payok"||a==="payno"){if(a==="payok"&&!confirm("Confirm this payment and start the plan?"))return;const r=await sb.rpc("decide_payment",{p_id:t.dataset.id,p_ok:a==="payok"});if(r.error)throw r.error;toast(a==="payok"?"Payment confirmed":"Payment rejected");fillAdmin()}
  else if(a==="suspend"){const r=await sb.from("profiles").update({suspended:t.dataset.v==="true"}).eq("id",t.dataset.id);if(r.error)throw r.error;fillAdmin()}
  else if(a==="hide"){const r=await sb.from("books").update({hidden:t.dataset.v==="true"}).eq("id",t.dataset.id);if(r.error)throw r.error;await loadPublic();fillAdmin()}
  else if(a==="m1"){S.m1=t.dataset.v;fillAdmin()}
  else if(a==="m2"){S.m2=t.dataset.v;S.mbook=null;fillAdmin()}
  else if(a==="openbook"){S.mbook=t.dataset.id;fillAdmin();window.scrollTo(0,0)}
  else if(a==="closebook"){S.mbook=null;fillAdmin()}
  else if(a==="newbook")bookModal(t.dataset.lang||"en");
  else if(a==="delfull"){const b=bookOf(t.dataset.id);if(!b||!confirm("Remove the full audio of \""+b.title+"\"?"))return;const r=await sb.from("books").update({full_audio_path:null}).eq("id",b.id);if(r.error)throw r.error;if(b.full_audio_path)sb.storage.from("audio").remove([b.full_audio_path]);await logAdmin("remove full audio",b.title);await loadPublic();toast("Full audio removed");fillAdmin()}
  else if(a==="playfull")loadFull(t.dataset.b);
  else if(a==="newch")chapterModal(t.dataset.id,null);
  else if(a==="editch")chapterModal(t.dataset.b,+t.dataset.i);
  else if(a==="delch"){const c=chOf(t.dataset.b).find(x=>x.idx===+t.dataset.i);if(!c||!confirm("Remove chapter \""+c.title+"\"? Its text and audio are deleted."))return;const r=await sb.from("chapters").delete().eq("book_id",c.book_id).eq("idx",c.idx);if(r.error)throw r.error;if(c.audio_path)sb.storage.from("audio").remove([c.audio_path]);await logAdmin("remove chapter",c.book_id+" / "+c.title);await loadPublic();toast("Chapter removed");fillAdmin()}
  else if(a==="delbook"){const b=bookOf(t.dataset.id);if(!b||!confirm("Delete the whole book \""+b.title+"\" with all chapters and audio? This cannot be undone."))return;const paths=chOf(b.id).map(c=>c.audio_path).filter(Boolean);if(b.full_audio_path)paths.push(b.full_audio_path);const r=await sb.from("books").delete().eq("id",b.id);if(r.error)throw r.error;if(paths.length)sb.storage.from("audio").remove(paths);S.mbook=null;await logAdmin("delete book",b.title);await loadPublic();toast("Book deleted");fillAdmin()}
  else if(a==="ddone"){const r=await sb.from("data_requests").update({status:"done"}).eq("id",t.dataset.id);if(r.error)throw r.error;fillAdmin()}
  }catch(err){toast(errMsg(err))}
});
document.addEventListener("change",async e=>{
  const t=e.target;try{
  if(t.dataset.act==="setrole"){if(!confirm("Change this person's role?")){fillAdmin();return}const r=await sb.from("profiles").update({role:t.value}).eq("id",t.dataset.id);if(r.error)throw r.error;await sb.from("audit_log").insert({actor:S.user.id,action:"set role "+t.value,target:t.dataset.id});toast("Role updated");fillAdmin()}
  else if(t.dataset.up&&t.files[0]){const f=t.files[0],k=t.dataset.up;toast("Uploading…");
    if(k==="audio"){if(f.size>50*1048576)return toast("File is over 50 MB.");const old=chOf(t.dataset.b).find(c=>c.idx===+t.dataset.i),path=`${t.dataset.b}/${t.dataset.i}-${Date.now()}.mp3`;let r=await sb.storage.from("audio").upload(path,f,{contentType:f.type||"audio/mpeg"});if(r.error)throw r.error;if(old&&old.audio_path)sb.storage.from("audio").remove([old.audio_path]);r=await sb.from("chapters").update({audio_path:path}).eq("book_id",t.dataset.b).eq("idx",+t.dataset.i);if(r.error)throw r.error;await loadPublic()}
    else if(k==="cover"){const path=`${t.dataset.b}-${Date.now()}.${(f.name.split(".").pop()||"jpg").toLowerCase()}`;let r=await sb.storage.from("covers").upload(path,f,{upsert:true});if(r.error)throw r.error;r=await sb.from("books").update({cover_url:sb.storage.from("covers").getPublicUrl(path).data.publicUrl}).eq("id",t.dataset.b);if(r.error)throw r.error;await loadPublic()}
    else if(k==="full"){if(f.size>50*1048576)return toast("File is over 50 MB (free plan limit).");const bk=bookOf(t.dataset.b),path=`${t.dataset.b}/full-${Date.now()}.mp3`;let r=await sb.storage.from("audio").upload(path,f,{contentType:f.type||"audio/mpeg"});if(r.error)throw r.error;r=await sb.from("books").update({full_audio_path:path}).eq("id",t.dataset.b);if(r.error)throw r.error;if(bk&&bk.full_audio_path)sb.storage.from("audio").remove([bk.full_audio_path]);await loadPublic()}
    else if(k==="qr"){const path=`payment-qr-${Date.now()}.${(f.name.split(".").pop()||"png").toLowerCase()}`;let r=await sb.storage.from("covers").upload(path,f);if(r.error)throw r.error;r=await sb.from("settings").upsert({key:"qr_path",value:path});if(r.error)throw r.error;await loadPublic()}
    toast("Saved");fillAdmin()}
  }catch(err){toast(errMsg(err))}
});
document.addEventListener("submit",async e=>{
  e.preventDefault();const id=e.target.id;
  const frm=e.target;if(frm.dataset.busy==="1")return;frm.dataset.busy="1";const sbtn=frm.querySelector("button[type=submit]"),sold=sbtn&&sbtn.textContent;if(sbtn){sbtn.disabled=true;sbtn.textContent="Please wait…"}
  try{
  if(id==="signupForm"){
    const handle=$("#suName").value.trim(),email=$("#suEmail").value.trim(),pw=$("#suPw").value;
    LS.set("kothok.consent",JSON.stringify({marketing:$("#suMkt").checked}));
    const r=await sb.auth.signUp({email,password:pw,options:{data:{handle},emailRedirectTo:location.origin+location.pathname}});
    if(r.error){$("#suErr").textContent=errMsg(r.error);return}
    if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0){$("#suErr").textContent="This email already has an account. Log in instead.";return}
    if(r.data.session){closeModal();toast("Welcome to Kothok");location.hash="plans";await refresh()}
    else openModal(`<h2>Check your email</h2><p>We sent a confirmation link to <b>${esc(email)}</b>. Open it, then come back and log in. No email after a minute? Check spam, then press Resend once.</p><div class="row"><button class="primary" data-act="login">Log in</button><button data-act="resend" data-email="${esc(email)}">Resend email</button></div><div id="rsMsg" class="meta" role="status"></div>`);
  }else if(id==="loginForm"){
    const r=await sb.auth.signInWithPassword({email:$("#lgEmail").value.trim(),password:$("#lgPw").value});
    if(r.error){$("#lgErr").textContent=errMsg(r.error);return}
    closeModal();toast("Welcome back");await refresh();
  }else if(id==="checkoutForm"){
    const r=await sb.rpc("submit_payment",{p_plan:e.target.dataset.p,p_sender:$("#ckSender").value,p_txn:$("#ckTxn").value});
    if(r.error){$("#ckErr").textContent=errMsg(r.error);return}
    closeModal();toast("Payment sent. Waiting for confirmation.");location.hash="account";route();
  }else if(id==="bookForm"){
    if(!isSuper())return;const title=$("#bkTitle").value.trim(),en=$("#bkEn").value.trim(),lang=$("#bkLang").value,yr=parseInt($("#bkYear").value,10);let sid=slug(en||title);if(bookOf(sid))sid+="-"+Date.now().toString(36).slice(-4);
    const hue=Math.floor(Math.random()*360),sort=S.books.reduce((m,b)=>Math.max(m,b.sort||0),0)+1;
    const r=await sb.from("books").insert({id:sid,title,en_title:en||null,author:$("#bkAuthor").value.trim(),pub_year:isNaN(yr)?null:yr,lang,blurb:$("#bkBlurb").value.trim(),color1:`hsl(${hue},55%,28%)`,color2:`hsl(${(hue+40)%360},60%,45%)`,glyph:Array.from(title).slice(0,2).join(""),sort});
    if(r.error){$("#bkErr").textContent=errMsg(r.error);return}
    await logAdmin("add book",title);await loadPublic();S.m1="catalog";S.m2=lang;S.mbook=sid;closeModal();toast("Book added. Now add its chapters.");fillAdmin();
  }else if(id==="detailForm"){
    if(!isSuper())return;const yr=parseInt($("#dtYear").value,10);
    const r=await sb.from("books").update({title:$("#dtTitle").value.trim(),en_title:$("#dtEn").value.trim()||null,author:$("#dtAuthor").value.trim(),pub_year:isNaN(yr)?null:yr,blurb:$("#dtBlurb").value.trim()}).eq("id",e.target.dataset.id);
    if(r.error)throw r.error;await logAdmin("edit book details",e.target.dataset.id);await loadPublic();toast("Details saved");fillAdmin();
  }else if(id==="payNoteForm"){
    if(!isSuper())return;const r=await sb.from("settings").upsert({key:"pay_note",value:$("#pnNote").value.trim()});
    if(r.error)throw r.error;await loadPublic();toast("Payment note saved");fillAdmin();
  }else if(id==="chForm"){
    if(!isSuper())return;const bid=e.target.dataset.b,title=$("#chTitle").value.trim(),body=$("#chBody").value.trim(),free=$("#chFree").checked,cur=e.target.dataset.i;
    if(cur===""){const idx=chOf(bid).reduce((m,c)=>Math.max(m,c.idx),-1)+1;
      let r=await sb.from("chapters").insert({book_id:bid,idx,title,free});if(r.error){$("#chErr").textContent=errMsg(r.error);return}
      r=await sb.from("chapter_text").insert({book_id:bid,idx,body});if(r.error){await sb.from("chapters").delete().eq("book_id",bid).eq("idx",idx);$("#chErr").textContent=errMsg(r.error);return}
      await logAdmin("add chapter",bid+" / "+title);
    }else{
      let r=await sb.from("chapters").update({title,free}).eq("book_id",bid).eq("idx",+cur);if(r.error){$("#chErr").textContent=errMsg(r.error);return}
      r=await sb.from("chapter_text").upsert({book_id:bid,idx:+cur,body});if(r.error){$("#chErr").textContent=errMsg(r.error);return}
      delete S.texts[bid+":"+cur];await logAdmin("edit chapter",bid+" / "+title);
    }
    await loadPublic();closeModal();toast("Chapter saved");fillAdmin();
  }else if(id==="profileForm"){
    const r=await sb.from("profiles").update({handle:$("#pfName").value.trim(),marketing:$("#pfMkt").checked}).eq("id",S.user.id);
    if(r.error)throw r.error;toast("Saved");await refresh();
  }else if(id==="dsrForm"){
    const r=await sb.from("data_requests").insert({user_id:S.user.id,kind:$("#dsrKind").value,note:$("#dsrNote").value.trim()});
    if(r.error)throw r.error;toast("Request sent. We reply within 30 days.");$("#dsrNote").value="";fillAccount();
  }}catch(err){toast(errMsg(err))}finally{frm.dataset.busy="";if(sbtn&&sbtn.isConnected){sbtn.disabled=false;sbtn.textContent=sold}}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
sb.auth.onAuthStateChange(ev=>{if(ev==="PASSWORD_RECOVERY"){openModal(`<h2>Set a new password</h2><form id="newpwForm" class="stackf"><label class="f">New password<input type="password" id="npw" minlength="8" required></label><button class="primary" type="submit">Save</button></form>`)}});
document.addEventListener("submit",async e=>{if(e.target.id!=="newpwForm")return;e.preventDefault();const r=await sb.auth.updateUser({password:$("#npw").value});if(r.error)toast(errMsg(r.error));else{closeModal();toast("Password changed")}});

(async function init(){
  try{await Promise.all([loadPublic(),loadUser()])}catch(e){console.error(e)}
  S.ready=true;renderNav();await route();
})();
