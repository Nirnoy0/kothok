"use strict";
const CFG=window.KOTHOK,sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
const CONSENT_V="2026.10",DAY=864e5;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={m1:"payment",m2:"en",mbook:null,payNote:"",user:null,profile:null,sub:null,books:[],chs:[],plans:[],texts:{},qr:"",tab:"overview",ready:false};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
S.lang=LS.get("kothok.lang")==="bn"?"bn":"en";
S.theme=LS.get("kothok.theme")==="dark"?"dark":"light";
const ICON_MOON=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const ICON_SUN=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
function applyTheme(t){S.theme=t==="dark"?"dark":"light";document.documentElement.dataset.theme=S.theme;const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=S.theme==="dark"?"#0C1514":"#FFFAF2"}
applyTheme(S.theme);
/* ---------- language (English and বাংলা) ---------- */
/* Keys are the English text. L("text") gives the Bangla when the language is bn. Admin screens, Terms and Privacy stay English. */
const BN={"Try it free":"বিনামূল্যে চেষ্টা করুন","New accounts get a free trial of every audiobook.":"নতুন অ্যাকাউন্টে প্রতিটি অডিওবুকের বিনামূল্যে ট্রায়াল।","Famous books read aloud. Start with a free trial, or subscribe for a set number of days and hear everything.":"বিখ্যাত বই পড়ে শোনানো হয়। বিনামূল্যে ট্রায়াল দিয়ে শুরু করুন, অথবা নির্দিষ্ট দিনের জন্য সাবস্ক্রাইব করে সব শুনুন।","Play audiobook":"অডিওবুক শুনুন","Members only. Start the free trial or subscribe to listen.":"শুধু সদস্যদের জন্য। ফ্রি ট্রায়াল শুরু করুন বা সাবস্ক্রাইব করুন।","Subscribed":"সাবস্ক্রাইব করা আছে","Privacy":"গোপনীয়তা","Privacy Notice":"গোপনীয়তা নোটিশ",
"Library":"লাইব্রেরি","Plans":"প্ল্যান","Admin":"অ্যাডমিন","Log in":"লগ ইন","Log out":"লগ আউট","Sign up":"সাইন আপ","Sign up free":"বিনামূল্যে যোগ দিন","Your account":"আপনার অ্যাকাউন্ট","Account":"অ্যাকাউন্ট","Switch language":"ভাষা বদলান","Switch to dark mode":"ডার্ক মোড চালু করুন","Switch to light mode":"লাইট মোড চালু করুন","Skip to main content":"মূল অংশে যান","Explore":"দেখুন","Privacy and terms":"গোপনীয়তা ও শর্তাবলি","Privacy notice (PDPA 2026)":"গোপনীয়তা নোটিশ (PDPA 2026)","Terms and payments":"শর্তাবলি ও পেমেন্ট","Stories in Bangla & English, made for listening.":"বাংলা ও ইংরেজি গল্প, শোনার জন্য।","Some chapters are read aloud by synthetic (AI) voices.":"কিছু অধ্যায় কৃত্রিম (এআই) কণ্ঠে পড়া হয়।","Loading…":"লোড হচ্ছে…",
"Stories to listen to, in English and বাংলা":"গল্প শুনুন, বাংলায় আর ইংরেজিতে",
"Famous books read aloud. Listen free to chapter 1 of every title, or subscribe for a set number of days and hear everything.":"বিখ্যাত বই, পড়ে শোনানো। প্রতিটি বইয়ের প্রথম অধ্যায় বিনামূল্যে শুনুন, অথবা নির্দিষ্ট কয়েক দিনের জন্য সাবস্ক্রাইব করে পুরো বই শুনুন।",
"Browse the library":"লাইব্রেরি দেখুন","See plans":"প্ল্যান দেখুন","Start here":"শুরু করুন","See all":"সব দেখুন","Continue listening":"শোনা চালিয়ে যান","Continue":"চালিয়ে যান",
"How it works":"কীভাবে কাজ করে","Listen free":"বিনামূল্যে শুনুন","Chapter 1 of every title is free to play.":"প্রতিটি বইয়ের প্রথম অধ্যায় বিনামূল্যে শোনা যায়।",
"Choose a plan":"একটি প্ল্যান বেছে নিন","Pay once for a set number of days. No auto-renewal.":"নির্দিষ্ট কয়েক দিনের জন্য একবার পেমেন্ট করুন। নিজে থেকে নবায়ন হয় না।",
"Pay by QR":"QR দিয়ে পেমেন্ট করুন","Scan the QR, send the transaction ID, and your plan starts when we confirm.":"QR স্ক্যান করে ট্রানজ্যাকশন আইডি দিন। আমরা নিশ্চিত করলে আপনার প্ল্যান শুরু হবে।",
"Start with a free chapter":"একটি বিনামূল্যে অধ্যায় দিয়ে শুরু করুন","Pick any title and press play. Make an account when you want to hear the rest.":"যেকোনো বই বেছে প্লে চাপুন। বাকিটা শুনতে চাইলে অ্যাকাউন্ট খুলুন।",
"No books have been added yet. Come back soon.":"এখনও কোনো বই যোগ হয়নি। একটু পরে আবার দেখুন।","Could not load the library":"লাইব্রেরি লোড করা যায়নি","Check your connection, then try again.":"ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।","Try again":"আবার চেষ্টা করুন",
"Find your next story":"আপনার পরবর্তী গল্প খুঁজুন","Chapter 1 of every title is free.":"প্রতিটি বইয়ের প্রথম অধ্যায় বিনামূল্যে।","All":"সব","English":"ইংরেজি","Search title or author":"শিরোনাম বা লেখক খুঁজুন","Search the library":"লাইব্রেরিতে খুঁজুন","Language":"ভাষা","English books":"ইংরেজি বই","বাংলা বই":"বাংলা বই","No books match. Try another word.":"কোনো বই মেলেনি। অন্য শব্দে খুঁজুন।",
"← Library":"← লাইব্রেরি","Book not found.":"বইটি পাওয়া যায়নি।","Back to library":"লাইব্রেরিতে ফিরুন","Chapters":"অধ্যায়","Narrator":"পাঠক","Length":"মোট সময়","Length (minutes)":"মোট সময় (মিনিট)","Published":"প্রকাশিত","English title":"ইংরেজি নাম","Access":"অ্যাক্সেস",
"Full access: every chapter is unlocked.":"পূর্ণ অ্যাক্সেস: সব অধ্যায় খোলা।","Chapter 1 is free. Subscribe to hear the rest.":"প্রথম অধ্যায় বিনামূল্যে। বাকিটা শুনতে সাবস্ক্রাইব করুন।",
"Free":"বিনামূল্যে","Unlocked":"খোলা","Locked":"বন্ধ","Play":"প্লে","Unlock":"আনলক","Members":"সদস্য","Chapter":"অধ্যায়","Full audiobook":"সম্পূর্ণ অডিওবুক","Play full audiobook":"সম্পূর্ণ অডিওবুক প্লে করুন","Full audiobook (members)":"সম্পূর্ণ অডিওবুক (সদস্যদের জন্য)","Play chapter 1":"প্রথম অধ্যায় প্লে করুন","Play chapter 1 of":"প্রথম অধ্যায় প্লে করুন:",
"Try all chapters free for":"সব অধ্যায় বিনামূল্যে শুনুন","days":"দিন","Start the free trial":"বিনামূল্যে ট্রায়াল শুরু করুন",
"Your plan":"আপনার প্ল্যান","Recommended":"সুপারিশ","days of access":"দিনের অ্যাক্সেস","Every title, every chapter":"সব বই, সব অধ্যায়","One free trial per account":"প্রতি অ্যাকাউন্টে একটি বিনামূল্যে ট্রায়াল","For new accounts only":"শুধু নতুন অ্যাকাউন্টের জন্য","Start free trial":"বিনামূল্যে ট্রায়াল শুরু করুন","Extend":"মেয়াদ বাড়ান","Subscribe":"সাবস্ক্রাইব করুন",
"Prices are in Bangladeshi taka. Payment is by QR. Your plan starts when we confirm your payment.":"দাম বাংলাদেশি টাকায়। পেমেন্ট QR দিয়ে। আপনার পেমেন্ট নিশ্চিত হলে প্ল্যান শুরু হবে।",
"Questions about plans":"প্ল্যান নিয়ে প্রশ্ন","When does my plan start?":"আমার প্ল্যান কখন শুরু হয়?","After you pay, your plan shows as pending in your account. The days start counting when we confirm the payment.":"পেমেন্টের পর আপনার অ্যাকাউন্টে প্ল্যান “অপেক্ষমাণ” দেখাবে। আমরা পেমেন্ট নিশ্চিত করলে দিন গোনা শুরু হয়।",
"Does it renew by itself?":"নিজে থেকে নবায়ন হয় কি?","No. You pay once for the days you choose. When they end, your access ends until you pay again.":"না। আপনি যত দিন বেছে নেন, তার জন্য একবারই পেমেন্ট করেন। মেয়াদ শেষ হলে আবার পেমেন্ট না করা পর্যন্ত অ্যাক্সেস বন্ধ থাকে।",
"Can I extend before my plan ends?":"মেয়াদ শেষের আগে কি বাড়ানো যায়?","Yes. New days are added after the end of your current plan, so you lose nothing.":"হ্যাঁ। নতুন দিনগুলো বর্তমান প্ল্যানের শেষ থেকে যোগ হয়, তাই কিছুই হারায় না।",
"How does the free trial work?":"বিনামূল্যে ট্রায়াল কীভাবে কাজ করে?","New accounts can try every chapter of every title for the trial days, once, with no payment.":"নতুন অ্যাকাউন্ট একবার, কোনো পেমেন্ট ছাড়াই, ট্রায়ালের দিনগুলোতে সব বইয়ের সব অধ্যায় শুনতে পারে।",
"How do I pay?":"কীভাবে পেমেন্ট করব?","Scan the QR code with your payment app, then enter the sender number and the transaction ID. We check it against our records.":"আপনার পেমেন্ট অ্যাপে QR স্ক্যান করে পেমেন্ট করুন, তারপর প্রেরকের নম্বর ও ট্রানজ্যাকশন আইডি দিন। আমরা আমাদের রেকর্ডের সঙ্গে মিলিয়ে দেখি।",
"Page not found":"পাতাটি পাওয়া যায়নি","This address does not lead anywhere. Go to the home page or browse the library.":"এই ঠিকানায় কিছু নেই। হোম পাতায় যান, অথবা লাইব্রেরি দেখুন।","Home":"হোম",
"Log in to see your account":"অ্যাকাউন্ট দেখতে লগ ইন করুন","Your plan, payments and data":"আপনার প্ল্যান, পেমেন্ট ও তথ্য","No plan yet.":"এখনও কোনো প্ল্যান নেই।","Active":"চালু","Expired":"মেয়াদ শেষ","days left, ends":"দিন বাকি, শেষ হবে","Ended":"শেষ হয়েছে","Choose a plan ":"প্ল্যান বেছে নিন","Profile":"প্রোফাইল","Display name":"প্রদর্শিত নাম","Email":"ইমেইল","verified":"যাচাই করা","not verified":"যাচাই হয়নি","Send me news about new books (optional)":"নতুন বইয়ের খবর পাঠান (ঐচ্ছিক)","Save":"সংরক্ষণ","Payments":"পেমেন্ট","Date":"তারিখ","Plan":"প্ল্যান","Txn ID":"ট্রানজ্যাকশন আইডি","Status":"অবস্থা","pending":"অপেক্ষমাণ","confirmed":"নিশ্চিত","rejected":"বাতিল",
"Your data (PDPA 2026)":"আপনার তথ্য (PDPA 2026)","You can download everything we hold about you, ask us to correct it, or erase your account.":"আমাদের কাছে আপনার যা তথ্য আছে তা ডাউনলোড করতে, সংশোধনের অনুরোধ করতে বা অ্যাকাউন্ট মুছে ফেলতে পারেন।","Download my data":"আমার তথ্য ডাউনলোড","Erase my account":"আমার অ্যাকাউন্ট মুছুন","Written request":"লিখিত অনুরোধ","Copy of my data":"আমার তথ্যের কপি","Correct my data":"তথ্য সংশোধন","Erase my data":"তথ্য মুছুন","Object to processing":"তথ্য ব্যবহারে আপত্তি","Details":"বিবরণ","Send request":"অনুরোধ পাঠান","Your requests":"আপনার অনুরোধ","Sent":"পাঠানো","Type":"ধরন","Due":"নির্ধারিত",
"Create your account":"অ্যাকাউন্ট খুলুন","Password (8 or more characters)":"পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)","Password":"পাসওয়ার্ড","Show password":"পাসওয়ার্ড দেখান","Hide password":"পাসওয়ার্ড লুকান","I have read the":"আমি পড়েছি","privacy notice":"গোপনীয়তা নোটিশ","and agree to my data being used to run my account.":"এবং অ্যাকাউন্ট চালাতে আমার তথ্য ব্যবহারে সম্মত।","I am 18 or older, or my parent or guardian has agreed.":"আমার বয়স ১৮ বা তার বেশি, অথবা আমার অভিভাবক সম্মতি দিয়েছেন।","Send me news about new books (optional).":"নতুন বইয়ের খবর পাঠান (ঐচ্ছিক)।","I already have an account":"আমার অ্যাকাউন্ট আছে","Cancel":"বাতিল","Create an account":"অ্যাকাউন্ট খুলুন","Forgot password":"পাসওয়ার্ড ভুলে গেছি","Please wait…":"একটু অপেক্ষা করুন…",
"Check your email":"ইমেইল দেখুন","Resend email":"আবার ইমেইল পাঠান",
"Pay":"পেমেন্ট","Scan and pay":"স্ক্যান করে দিন","Then fill in the two boxes below.":"তারপর নিচের দুটি ঘর পূরণ করুন।","Your sender number or bank account number":"আপনার প্রেরক নম্বর বা ব্যাংক অ্যাকাউন্ট নম্বর","Transaction ID":"ট্রানজ্যাকশন আইডি","I have paid":"আমি পেমেন্ট করেছি","Your plan starts when we confirm the payment. It shows as pending until then.":"পেমেন্ট নিশ্চিত হলে প্ল্যান শুরু হবে। তার আগে “অপেক্ষমাণ” দেখাবে।",
"Wrong email or password.":"ইমেইল বা পাসওয়ার্ড ভুল।","Please confirm your email first. Check your inbox for the link.":"আগে ইমেইল নিশ্চিত করুন। ইনবক্সে পাঠানো লিংক দেখুন।","This email already has an account. Log in instead.":"এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগ ইন করুন।","This transaction ID was already submitted.":"এই ট্রানজ্যাকশন আইডি আগেই জমা দেওয়া হয়েছে।","Too many emails were sent. Please wait a few minutes and try again.":"অনেকগুলো ইমেইল পাঠানো হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন।","Too many attempts from this connection. Wait 5 minutes, then press the button once.":"এই সংযোগ থেকে অনেকবার চেষ্টা হয়েছে। ৫ মিনিট অপেক্ষা করে একবার বাটন চাপুন।","The server is busy. Wait a minute, then try once more.":"সার্ভার ব্যস্ত। এক মিনিট পর আবার চেষ্টা করুন।",
"Log in to listen.":"শুনতে লগ ইন করুন।","Subscribe to unlock this chapter.":"এই অধ্যায় শুনতে সাবস্ক্রাইব করুন।","Subscribe to unlock the full audiobook.":"সম্পূর্ণ অডিওবুক শুনতে সাবস্ক্রাইব করুন।","Subscribe to keep listening.":"শুনতে থাকতে সাবস্ক্রাইব করুন।","Tap play to start.":"শুরু করতে প্লে চাপুন।","Audio not available, using voice.":"অডিও পাওয়া যায়নি, কণ্ঠ-সহায়ক ব্যবহার হচ্ছে।","Audio not available.":"অডিও পাওয়া যায়নি।","This chapter is locked.":"এই অধ্যায় বন্ধ।","Welcome to Kothok":"কথকে স্বাগতম","Welcome back":"আবার স্বাগতম","Logged out":"লগ আউট হয়েছে","Create an account first.":"আগে অ্যাকাউন্ট খুলুন।","Free trial started":"বিনামূল্যে ট্রায়াল শুরু হয়েছে","You already have or had a plan.":"আপনার প্ল্যান আছে, বা আগে ছিল।","Saved":"সংরক্ষিত","Request sent. We reply within 30 days.":"অনুরোধ পাঠানো হয়েছে। ৩০ দিনের মধ্যে উত্তর দেব।","Payment sent. Waiting for confirmation.":"পেমেন্ট পাঠানো হয়েছে। নিশ্চিতের অপেক্ষায়।",
"Now playing":"এখন চলছে","Previous":"আগেরটি","Next chapter":"পরের অধ্যায়","Open the player":"প্লেয়ার খুলুন","Seek":"এগোন বা পেছান","Playback speed":"গতি","Volume":"ভলিউম","Chapters and settings":"অধ্যায় ও সেটিংস","Minimise the player":"প্লেয়ার ছোট করুন","Stop and close the player":"থামিয়ে প্লেয়ার বন্ধ করুন","AI voice":"এআই কণ্ঠ","Read along":"পড়ে পড়ে শুনুন","Settings":"সেটিংস","Speed":"গতি","Skip buttons":"এগোন-পেছানোর বাটন","sec":"সেকেন্ড","Sleep timer":"স্লিপ টাইমার","Sleep":"স্লিপ","Off":"বন্ধ","min":"মিনিট","min left":"মিনিট বাকি","End of chapter":"অধ্যায়ের শেষে","Playback":"প্লেব্যাক","Play the next chapter automatically":"পরের অধ্যায় নিজে থেকে চালান","Colour the player like the book cover":"বইয়ের মলাটের রঙে প্লেয়ার সাজান","Read-along text size":"লেখার আকার","Smaller text":"ছোট লেখা","Larger text":"বড় লেখা","Pause":"পাজ","Loading":"লোড হচ্ছে","Back":"পেছান","Forward":"এগোন","seconds":"সেকেন্ড",
"Keys: Space play or pause, Left and Right arrows skip. The app remembers your speed, volume and where you stopped in each book.":"কিবোর্ড: স্পেস চাপলে প্লে বা পাজ, বাম-ডান তীর চাপলে এগোন-পেছান। প্রতিটি বইয়ে আপনার গতি, ভলিউম ও কোথায় থেমেছিলেন, মনে থাকে।",
"Read-along works chapter by chapter. Pick a chapter to see its text.":"পড়ে-শোনা অধ্যায় ধরে ধরে কাজ করে। লেখা দেখতে একটি অধ্যায় বেছে নিন।","Loading the text…":"লেখা লোড হচ্ছে…","Tap a sentence to jump to it.":"কোনো বাক্যে চাপলে সেখান থেকে শুরু হবে।","This chapter has a recorded voice, so the text does not follow along.":"এই অধ্যায়ে রেকর্ড করা কণ্ঠ আছে, তাই লেখা সঙ্গে সঙ্গে চলে না।","No chapters yet.":"এখনও কোনো অধ্যায় নেই।",
"Sleep timer: stopped at the end of the chapter.":"স্লিপ টাইমার: অধ্যায় শেষে থেমেছে।","Will stop at the end of this chapter.":"এই অধ্যায়ের শেষে থামবে।","Sleep timer: paused.":"স্লিপ টাইমার: থেমেছে।","Sleep timer:":"স্লিপ টাইমার:","minutes.":"মিনিট।"
};
const L=k=>S.lang==="bn"&&BN[k]?BN[k]:k;
const bn=()=>S.lang==="bn";
const nChapters=n=>bn()?n+"টি অধ্যায়":n+(n===1?" chapter":" chapters");
const nTitles=n=>bn()?n+"টি বই":n+(n===1?" title":" titles");
const fmtDur=m=>{m=Math.round(Number(m)||0);if(m<=0)return"";const h=Math.floor(m/60),r=m%60;return(bn()?(h?h+" ঘণ্টা ":"")+(r?r+" মিনিট":""):(h?h+" h ":"")+(r?r+" min":"")).trim()};
Object.assign(BN,{"Type your email first.":"আগে আপনার ইমেইল লিখুন।","We sent a reset link to your email.":"আপনার ইমেইলে রিসেট লিংক পাঠানো হয়েছে।","Sent again. It can take a minute.":"আবার পাঠানো হয়েছে। এক মিনিট লাগতে পারে।","Your account was erased":"আপনার অ্যাকাউন্ট মুছে ফেলা হয়েছে","Password changed":"পাসওয়ার্ড বদলানো হয়েছে","Set a new password":"নতুন পাসওয়ার্ড দিন","New password":"নতুন পাসওয়ার্ড","Erase your account?":"অ্যাকাউন্ট মুছবেন?","This deletes your login, profile, plan and payment records. It cannot be undone.":"এতে আপনার লগ ইন, প্রোফাইল, প্ল্যান ও পেমেন্ট রেকর্ড মুছে যাবে। আর ফেরানো যাবে না।","Yes, erase everything":"হ্যাঁ, সব মুছুন","Members only":"শুধু সদস্য","Check your email":"ইমেইল দেখুন"});
Object.assign(BN,{"audiobooks":"অডিওবুক","Pause the moving covers":"চলন্ত প্রচ্ছদ থামান"});
Object.assign(BN,{"Slower":"ধীরে","Faster":"দ্রুত","Audio has not been added yet.":"এই বইয়ের অডিও এখনো যোগ করা হয়নি।"});
const role=()=>S.profile?.role||"none",isAdmin=()=>["admin","super_admin"].includes(role()),isSuper=()=>role()==="super_admin";
const active=()=>!!S.sub&&new Date(S.sub.expires_at)>new Date()&&!S.profile?.suspended;
const daysLeft=d=>Math.max(0,Math.ceil((new Date(d)-Date.now())/DAY));
const fmtD=d=>d?new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}):"";
const planName=id=>(S.plans.find(p=>p.id===id)||{}).name||id;
const bookOf=id=>S.books.find(b=>b.id===id),chOf=id=>S.chs.filter(c=>c.book_id===id).sort((a,b)=>a.idx-b.idx);
const pubBooks=()=>S.books.filter(b=>!b.hidden||isAdmin());
const chTitle=t=>String(t||"").replace(/^\s*\d{1,3}\s*[-–.:]\s+/,"")||t;
const canPlay=c=>c.free||active()||isAdmin();
function toast(m){document.querySelectorAll(".toast").forEach(x=>x.remove());const t=document.createElement("div");t.className="toast";t.textContent=m;t.setAttribute("role","status");document.body.append(t);setTimeout(()=>t.remove(),3600)}
function errMsg(e){const m=(e&&e.message)||String(e);if(/Invalid login/i.test(m))return L("Wrong email or password.");if(/Email not confirmed/i.test(m))return L("Please confirm your email first. Check your inbox for the link.");if(/already registered/i.test(m))return L("This email already has an account. Log in instead.");if(/duplicate key/i.test(m))return L("This transaction ID was already submitted.");if(/over_email_send_rate_limit|email rate limit/i.test(m))return L("Too many emails were sent. Please wait a few minutes and try again.");if(/over_request_rate_limit|request rate limit|too many requests/i.test(m))return L("Too many attempts from this connection. Wait 5 minutes, then press the button once.");if(/context deadline|timeout|504/i.test(m))return L("The server is busy. Wait a minute, then try once more.");return m}
function openModal(h){$("#modal").innerHTML=`<div class="modal" data-act="mbg"><div class="box" role="dialog" aria-modal="true">${h}</div></div>`;const f=$("#modal input");if(f)f.focus()}
const closeModal=()=>{$("#modal").innerHTML=""};

/* ---------- data ---------- */
async function loadPublic(){
  const [b,c,p,s]=await Promise.all([sb.from("books").select("*").order("sort"),sb.from("chapters").select("*"),sb.from("plans").select("*").order("sort"),sb.from("settings").select("*")]);
  const er=b.error||c.error||p.error;if(er)throw er;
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
const LOGO='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 6h24c8.3 0 15 6.7 15 15v12c0 8.3-6.7 15-15 15H30L17 60V48C10.5 46.5 5 40.5 5 33V21C5 12.7 11.7 6 20 6z" fill="var(--accent)"/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M17 23v8" stroke="var(--accent-ink)"/><path d="M25 18v18" stroke="var(--accent-ink)"/><path d="M33 12v30" stroke="var(--ember)"/><path d="M41 21v12" stroke="var(--accent-ink)"/><path d="M49 24v6" stroke="var(--accent-ink)"/></g></svg>';
const ICON_USER='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>';
const ICON_GLOBE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.400 5.700 12 3z"/></svg>';
const ICON_EYE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function renderNav(){
  const h=location.hash.slice(1)||"home",cur=x=>h===x||h.startsWith(x+"/")?' aria-current="page"':"";
  document.documentElement.lang=S.lang;
  document.documentElement.dataset.bg=(window.KOTHOK&&window.KOTHOK.BG_STYLE)||"hero";
  $("#nav").innerHTML=`<a href="#library"${cur("library")+(h.startsWith("book")?' aria-current="page"':"")}>${L("Library")}</a><a href="#plans"${cur("plans")}>${L("Plans")}</a>${isAdmin()?`<a href="#admin"${cur("admin")}>${L("Admin")}</a>`:""}`;
  const tb=$("#tabbar");if(tb){const on=x=>cur(x)||(x==="library"&&h.startsWith("book/")?' aria-current="page"':"");
    tb.setAttribute("aria-label",L("Explore"));
    tb.innerHTML=[["home","home","Home"],["library","books","Library"],["plans","tag","Plans"],["account","user","Account"],...(isAdmin()?[["admin","gear","Admin"]]:[])].map(t=>`<a href="#${t[0]}"${on(t[0])}>${I(t[1],24)}<span>${L(t[2])}</span></a>`).join("")}
  document.body.classList.toggle("signed",!!S.user);
  const lang=`<button class="themetog langbtn" data-act="langtog" type="button" lang="${bn()?"en":"bn"}" aria-label="${bn()?"Switch to English":"বাংলায় দেখুন"}" title="${bn()?"English":"বাংলা"}">${ICON_GLOBE}</button>`;
  const isDark=S.theme==="dark",thLbl=L(isDark?"Switch to light mode":"Switch to dark mode");
  const themeBtn=`<button class="themetog" data-act="themetog" type="button" aria-label="${thLbl}" aria-pressed="${isDark}" title="${thLbl}">${isDark?ICON_SUN:ICON_MOON}</button>`;
  $("#acct").innerHTML=lang+(S.user?`<div class="pm"><button class="uic" data-act="pmenu" aria-haspopup="menu" aria-expanded="false" title="${esc(S.profile?.handle||S.user.email)}" aria-label="${L("Your account")}">${ICON_USER}</button><div class="pmenu" role="menu" hidden><div class="pmh"><b>${esc(S.profile?.handle||"")}</b><span>${esc(S.user.email||"")}</span></div><a href="#account" role="menuitem">${L("Your account")}</a><button data-act="logout" role="menuitem">${L("Log out")}</button></div></div>`:`<button class="themetog" data-act="login" type="button" aria-label="${L("Log in")}" title="${L("Log in")}">${ICON_USER}</button>`)+themeBtn;
  const sk=document.querySelector(".skip-link");if(sk)sk.textContent=L("Skip to main content");
  renderFooter();
}
function renderFooter(){
  const f=$("#foot");if(!f)return;
  f.innerHTML=`<div class="wrap"><div class="ftgrid"><div class="ftbrand"><a class="brand" href="#home">${LOGO}<span>কথক</span></a><p>${L("Stories in Bangla & English, made for listening.")}</p>${CFG.CONTACT_EMAIL?`<p><a href="mailto:${esc(CFG.CONTACT_EMAIL)}">${esc(CFG.CONTACT_EMAIL)}</a></p>`:""}</div><div class="col"><h4>${L("Explore")}</h4><a href="#library">${L("Library")}</a><a href="#plans">${L("Plans")}</a></div><div class="col"><h4>${L("Account")}</h4>${S.user?`<a href="#account">${L("Your account")}</a><button data-act="logout">${L("Log out")}</button>`:`<button data-act="login">${L("Log in")}</button><button data-act="signup">${L("Sign up")}</button>`}</div><div class="col"><h4>${L("Privacy")}</h4><a href="#privacy">${L("Privacy Notice")}</a></div></div><div class="ftbase"><span>© ${new Date().getFullYear()} Kothok</span></div></div>`;
}
/* A page header. An eyebrow is shown only when it is a breadcrumb link. */
function band(eyebrow,title,sub="",extra=""){return `<div class="pagehead">${/<a /.test(eyebrow)?`<span class="eyebrow">${eyebrow}</span>`:""}<h1>${title}</h1>${sub?`<p class="lead">${sub}</p>`:""}${extra}</div>`}
function libFilter(){const q=(($("#libq")||{}).value||"").trim().toLowerCase();let any=false;document.querySelectorAll("#view .card.book").forEach(c=>{const m=!q||c.dataset.s.includes(q);c.hidden=!m;if(m)any=true});const e=$("#libempty");if(e)e.hidden=any||!S.books.length}
function cover(b,cls=""){
  if(b.cover_url)return `<div class="cover img ${cls}" style="background:center/cover url('${esc(b.cover_url)}')"></div>`;
  return `<div class="cover ${cls}" aria-hidden="true" style="background:linear-gradient(150deg,${esc(b.color1||"#14516B")},${esc(b.color2||"#3AA1A0")})"><span class="g">${esc(b.glyph||b.title[0])}</span></div>`;
}
const LANGN={en:"English",bn:"বাংলা"};
const ICON_CLOCK=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
const ICON_PLAYBIG=`<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>`;
function bookCard(b){
  const dur=b.duration_min?fmtDur(b.duration_min):"";
  return `<div class="card book" data-s="${esc((b.title+" "+(b.en_title||"")+" "+(b.author||"")).toLowerCase())}"><a class="cl" href="#book/${esc(b.id)}" data-act="listen" data-b="${esc(b.id)}" aria-label="${L("Play")} ${esc(b.title)}${dur?", "+dur:""}"><div class="cv">${cover(b)}${dur?`<span class="dchip">${ICON_CLOCK}<span>${esc(dur)}</span></span>`:""}<span class="pov" aria-hidden="true">${ICON_PLAYBIG}</span></div><div class="bk"><h3 title="${esc(b.title)}">${esc(b.title)}</h3><div class="meta" title="${esc(b.author||"")}">${esc(b.author||"")}</div>${dur?`<div class="dur" title="${L("Length")}">${ICON_CLOCK}<span>${esc(dur)}</span></div>`:""}</div></a></div>`;
}
function probeDur(url){return new Promise(res=>{const a=new Audio();a.preload="metadata";let d=false;const done=v=>{if(d)return;d=true;try{a.removeAttribute("src");a.load()}catch(e){}res(v)};a.onloadedmetadata=()=>done(isFinite(a.duration)&&a.duration>0?Math.max(1,Math.round(a.duration/60)):0);a.onerror=()=>done(0);setTimeout(()=>done(0),25000);a.src=url})}
async function backfillDurations(){
  if(S.bfRan||!S.user||!isAdmin())return;S.bfRan=true;
  const todo=S.books.filter(b=>!b.duration_min&&b.full_audio_path);let changed=false;
  for(const b of todo){try{const r=await sb.storage.from("audio").createSignedUrl(b.full_audio_path,900);if(!r.data)continue;const m=await probeDur(r.data.signedUrl);if(m>0){const u=await sb.from("books").update({duration_min:m}).eq("id",b.id);if(!u.error){b.duration_min=m;changed=true}}}catch(e){console.error(e)}}
  if(changed){const h=location.hash.slice(1)||"home";if(h==="home"||h==="library"||h.startsWith("book"))route()}
}
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;const c=e.target.closest&&e.target.closest(".card.book");if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty("--rx",(-y*6).toFixed(2)+"deg");c.style.setProperty("--ry",(x*8).toFixed(2)+"deg")},{passive:true});
document.addEventListener("pointerout",e=>{const c=e.target.closest&&e.target.closest(".card.book");if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty("--rx");c.style.removeProperty("--ry")}});
const errorView=()=>`<section class="block"><div class="empty err"><h2>${L("Could not load the library")}</h2><p>${L("Check your connection, then try again.")}</p><div class="row" style="justify-content:center;margin-top:16px"><button class="primary" data-act="retry">${L("Try again")}</button></div></div></section>`;
/* last book the listener was in, from the saved positions */
function resumeInfo(){
  const all=JL.get("kothok.pos",{});let best=null;
  for(const id in all){const b=bookOf(id);if(!b)continue;const p=all[id];if(!best||(p.at||0)>(best.p.at||0))best={b,p}}
  if(!best)return null;const cs=chOf(best.b.id),c=best.p.full?null:cs.find(x=>x.idx===best.p.ci);
  if(best.p.full){if(!best.b.full_audio_path||!(active()||isAdmin()))return null}else if(!c||!canPlay(c))return null;
  return{b:best.b,full:!!best.p.full,c,k:c?cs.indexOf(c)+1:0};
}
function resumeCard(){
  const r=resumeInfo();if(!r)return"";
  return `<div class="resume"><div class="rc" aria-hidden="true">${cover(r.b)}</div><div class="rt"><h2>${L("Continue listening")}</h2><h3>${esc(r.b.title)}</h3><p class="meta">${r.full?L("Full audiobook"):L("Chapter")+" "+r.k+": "+esc(chTitle(r.c.title))}</p></div><button class="play" data-act="${r.full?"playfull":"play"}" data-b="${esc(r.b.id)}"${r.full?"":` data-i="${r.c.idx}"`}>${I("play",18)} ${L("Continue")}</button></div>`;
}

/* ---------- views ---------- */
function viewHome(){
  if(S.loadErr)return errorView();
  const pbk=pubBooks();
  /* one half of the wall must be wider than the screen, so short catalogs repeat */
  const half=pbk.length?Array.from({length:Math.max(14,pbk.length)},(_,i)=>`<span class="wi" data-act="listen" data-b="${esc(pbk[i%pbk.length].id)}">${cover(pbk[i%pbk.length])}</span>`).join(""):"";
  return `<section class="hero"><h1>${L("Stories to listen to, in English and বাংলা")}</h1><p class="lead">${L("Famous books read aloud. Start with a free trial, or subscribe for a set number of days and hear everything.")}</p><div class="cta">${S.user?`<a class="btn play" href="#library">${L("Browse the library")}</a><a class="btn" href="#plans">${L("See plans")}</a>`:`<button class="primary" data-act="signup">${L("Sign up free")}</button><a class="btn" href="#library">${L("Browse the library")}</a>`}</div>${half?`<div class="wall"><div class="track" aria-hidden="true"><div>${half}</div><div>${half}</div></div><button type="button" class="wallbtn" data-act="wallpause" aria-pressed="false" aria-label="${L("Pause the moving covers")}" title="${L("Pause the moving covers")}">${I("pause",16)}</button></div>`:""}${pbk.length?`<p class="herocount"><b>${pbk.length}</b> <span>${L("audiobooks")}</span></p>`:""}</section>
  ${resumeCard()?`<section class="block" style="padding-bottom:0">${resumeCard()}</section>`:""}
  <section class="block"><div class="shelfhead" style="margin-top:0"><h2>${L("Start here")}</h2><a href="#library" class="meta">${L("See all")}</a></div>${pbk.length?`<div class="grid">${pbk.map(b=>bookCard(b)).join("")}</div>`:`<div class="empty">${L("No books have been added yet. Come back soon.")}</div>`}</section>
  <section class="block"><h2>${L("How it works")}</h2><div class="steps"><div class="step"><b>1</b><h3>${L("Try it free")}</h3><p>${L("New accounts get a free trial of every audiobook.")}</p></div><div class="step"><b>2</b><h3>${L("Choose a plan")}</h3><p>${L("Pay once for a set number of days. No auto-renewal.")}</p></div><div class="step"><b>3</b><h3>${L("Pay by QR")}</h3><p>${L("Scan the QR, send the transaction ID, and your plan starts when we confirm.")}</p></div></div></section>
  ${S.user?"":`<section class="block"><div class="ctaband"><div><h2>${L("Start with a free chapter")}</h2><p>${L("Pick any title and press play. Make an account when you want to hear the rest.")}</p></div><div class="row"><a class="btn play" href="#library">${L("Browse the library")}</a><button class="primary" data-act="signup">${L("Sign up free")}</button></div></div></section>`}`;
}
function viewLibrary(){
  if(S.loadErr)return errorView();
  const pbk=pubBooks();
  return `${band("",L("Find your next story"),"",`<div class="libtools"><input type="search" id="libq" placeholder="${L("Search title or author")}" aria-label="${L("Search the library")}"></div>`)}<section class="block" style="padding-top:8px">${pbk.length?`<div class="shelf" data-lang="all"><div class="grid">${pbk.map(b=>bookCard(b)).join("")}</div></div>`:""}${pbk.length?"":`<div class="empty">${L("No books have been added yet. Come back soon.")}</div>`}<div class="empty" id="libempty" hidden>${L("No books match. Try another word.")}</div></section>`;
}
function viewBook(id){
  if(S.loadErr)return errorView();
  const b=bookOf(id);if(!b||(b.hidden&&!isAdmin()))return `${band("",L("Book not found."))}<section class="block"><div class="empty"><a class="btn" href="#library">${L("Back to library")}</a></div></section>`;
  const cs=chOf(id),full=active()||isAdmin(),sv=JL.get("kothok.pos",{})[id],svc=sv&&!sv.full?cs.find(c=>c.idx===sv.ci):null,svk=svc?cs.indexOf(svc)+1:0;
  const solo=!!b.full_audio_path,resume=sv&&(sv.full?(b.full_audio_path&&full):(svc&&canPlay(svc))),c1=cs[0];
  const main=solo?`<button class="play big" data-act="playfull" data-b="${esc(id)}">${full?I("play",20):I("lock",20)} ${sv&&sv.full&&full?L("Continue"):L("Play audiobook")}</button>`:resume?(sv.full?`<button class="play big" data-act="playfull" data-b="${esc(id)}">${I("play",20)} ${L("Continue")}: ${L("Full audiobook")}</button>`:`<button class="play big" data-act="play" data-b="${esc(id)}" data-i="${svc.idx}">${I("play",20)} ${L("Continue")}: ${L("Chapter")} ${svk}</button>`):(c1&&canPlay(c1)?`<button class="play big" data-act="play" data-b="${esc(id)}" data-i="${c1.idx}">${I("play",20)} ${L("Play chapter 1")}</button>`:"");
  const trial=S.plans.find(p=>!p.price),offer=!S.sub&&trial?`<div class="trialoffer"><span>${L("Try all chapters free for")} ${trial.days} ${L("days")}</span><button class="primary" data-act="choose" data-p="${esc(trial.id)}">${L("Start the free trial")}</button></div>`:"";
  const spec=[[L("Language"),LANGN[b.lang]],b.en_title&&b.lang==="bn"?[L("English title"),esc(b.en_title)]:null,solo?null:[L("Chapters"),cs.length],b.narrator?[L("Narrator"),esc(b.narrator)]:null,b.duration_min?[L("Length"),fmtDur(b.duration_min)]:null,[L("Access"),full?L("Full access: every chapter is unlocked."):(solo?L("Members only. Start the free trial or subscribe to listen."):L("Chapter 1 is free. Subscribe to hear the rest."))]].filter(Boolean);
  return `${band(`<a href="#library">${L("← Library")}</a>`,esc(b.title),esc(b.author||""))}<section class="block bookpage"><div class="split"><div class="side">${cover(b)}</div><div>
  <div class="row bookact">${main}</div>${offer}
  ${b.blurb?`<p class="blurb">${esc(b.blurb)}</p>`:""}
  <dl class="spec">${spec.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("")}</dl>
  ${solo?"":`<ul class="chapters">${cs.map((c,n)=>{const ok=canPlay(c);return `<li ${P.book===id&&P.ci===c.idx&&!P.full?'aria-current="true"':""}><span class="ct"><b>${n+1}. ${esc(chTitle(c.title))}</b></span>${c.free&&!full?`<span class="pill ok">${L("Free")}</span>`:""}<button class="${ok?"play":"ghost"}" data-act="play" data-b="${esc(id)}" data-i="${c.idx}" aria-label="${ok?L("Play"):L("Unlock")}: ${esc(chTitle(c.title))}">${I(ok?"play":"lock",18)}<span class="lbl">${ok?L("Play"):L("Unlock")}</span></button></li>`}).join("")}</ul>`}
  <div id="scr"></div></div></div></section>`;
}
function perMonth(p,base){const per=p.price&&p.days>30?Math.round(p.price/p.days*30):0;if(!per)return"";const save=base?Math.round((1-per/base.price)*100):0;return bn()?`মাসে প্রায় ৳${per}${save>0?`, ${save}% সাশ্রয়`:""}`:`About ৳${per} a month${save>0?`, save ${save}%`:""}`}
function viewPlans(){
  if(S.loadErr)return errorView();
  const cur=active()?S.sub.plan_id:null,base=S.plans.find(p=>p.price&&p.days===30);
  const card=p=>{const free=!p.price,lock=free&&!!S.sub,pm=perMonth(p,base),best=p.id==="quarterly";
    return `<div class="plan${best?" best":""}"${best?` data-badge="${L("Recommended")}"`:""}><div class="row" style="justify-content:space-between"><h3>${esc(p.name)}</h3>${cur===p.id?`<span class="pill ok">${L("Your plan")}</span>`:""}</div><div class="price">${free?L("Free"):"৳"+p.price.toLocaleString("en-US")} <small>/ ${p.days} ${L("days")}</small></div>${pm?`<div class="meta">${pm}</div>`:""}<ul><li>${p.days} ${L("days of access")}</li><li>${L("Every title, every chapter")}</li>${free?`<li>${L("One free trial per account")}</li>`:""}</ul><button class="${free?"":"primary"}" data-act="choose" data-p="${p.id}"${lock?" disabled":""}>${free?(lock?L("For new accounts only"):L("Start free trial")):(cur===p.id?L("Extend"):L("Subscribe"))}</button></div>`};
  const faq=[["When does my plan start?","After you pay, your plan shows as pending in your account. The days start counting when we confirm the payment."],["Does it renew by itself?","No. You pay once for the days you choose. When they end, your access ends until you pay again."],["Can I extend before my plan ends?","Yes. New days are added after the end of your current plan, so you lose nothing."],["How does the free trial work?","New accounts can try every chapter of every title for the trial days, once, with no payment."],["How do I pay?","Scan the QR code with your payment app, then enter the sender number and the transaction ID. We check it against our records."]];
  const me=S.user&&S.sub,okp=active(),pn=me?planName(S.sub.plan_id):"",tot=me?(S.plans.find(x=>x.id===S.sub.plan_id)?.days||30):30;
  const mine=me?`<div class="mysub ${okp?"on":"off"}"><div><span class="pill ${okp?"ok":"bad"}">${okp?L("Subscribed"):L("Expired")}</span><h2>${esc(pn)}</h2><p>${okp?`<b>${daysLeft(S.sub.expires_at)}</b> ${L("days left, ends")} ${fmtD(S.sub.expires_at)}`:`${L("Ended")} ${fmtD(S.sub.expires_at)}`}</p></div><div class="bar"><i style="width:${okp?Math.min(100,daysLeft(S.sub.expires_at)/tot*100):0}%"></i></div></div>`:"";
  return `${band("",L("Choose a plan"),L("Pay once for a set number of days. No auto-renewal."))}<section class="block" style="padding-top:8px">${mine}
  ${S.plans.length?`<div class="plans">${S.plans.map(card).join("")}</div>`:`<div class="empty">${L("No books have been added yet. Come back soon.")}</div>`}
  <div class="notice" style="margin-top:24px">${L("Prices are in Bangladeshi taka. Payment is by QR. Your plan starts when we confirm your payment.")}</div>
  <div class="faq"><h2>${L("Questions about plans")}</h2>${faq.map(f=>`<details><summary>${L(f[0])}</summary><p>${L(f[1])}</p></details>`).join("")}</div></section>`;
}
function viewAccount(){
  if(!S.user)return `${band("",L("Your account"))}<section class="block"><div class="empty"><h2>${L("Log in to see your account")}</h2><div class="row" style="justify-content:center;margin-top:16px"><button class="primary" data-act="login">${L("Log in")}</button><button data-act="signup">${L("Sign up")}</button></div></div></section>`;
  const p=S.profile||{},s=S.sub,ok=active();
  return `${band("",L("Your account"),esc(S.user.email))}<section class="block" style="padding-top:8px">
  <div class="plan" style="margin-top:20px"><h3>${L("Your plan")}</h3>${s?`<div><b>${esc(planName(s.plan_id))}</b> ${ok?`<span class="pill ok">${L("Active")}</span>`:`<span class="pill bad">${L("Expired")}</span>`}</div><div class="bar"><i style="width:${ok?Math.min(100,daysLeft(s.expires_at)/(S.plans.find(x=>x.id===s.plan_id)?.days||30)*100):0}%"></i></div><div class="meta">${ok?daysLeft(s.expires_at)+" "+L("days left, ends")+" ":L("Ended")+" "}${fmtD(s.expires_at)}</div>`:`<div class="meta">${L("No plan yet.")}</div>`}<div class="row"><a class="btn primary" href="#plans">${ok?L("Extend"):L("Choose a plan")}</a></div><div id="mypay"></div></div>
  <div class="plan" style="margin-top:20px"><h3>${L("Profile")}</h3><form id="profileForm" class="stackf"><label class="f">${L("Display name")}<input type="text" id="pfName" value="${esc(p.handle||"")}" required minlength="2"></label><label class="f">${L("Email")} <span class="meta">${S.user.email_confirmed_at?L("verified"):L("not verified")}</span><input type="email" value="${esc(S.user.email)}" disabled></label><label class="chk"><input type="checkbox" id="pfMkt" ${p.marketing?"checked":""}><span>${L("Send me news about new books (optional)")}</span></label><div class="row"><button class="primary" type="submit">${L("Save")}</button><button type="button" data-act="logout">${L("Log out")}</button></div></form></div>
  <div class="plan" style="margin-top:20px"><h3>${L("Your data (PDPA 2026)")}</h3><p class="meta">${L("You can download everything we hold about you, ask us to correct it, or erase your account.")}</p><div class="row"><button data-act="export">${L("Download my data")}</button><button class="danger" data-act="erase-ask">${L("Erase my account")}</button></div>
  <form id="dsrForm" class="stackf" style="margin-top:12px"><label class="f">${L("Written request")}<select id="dsrKind"><option value="access">${L("Copy of my data")}</option><option value="correction">${L("Correct my data")}</option><option value="erasure">${L("Erase my data")}</option><option value="objection">${L("Object to processing")}</option></select></label><label class="f">${L("Details")}<textarea id="dsrNote" rows="2"></textarea></label><div class="row"><button type="submit">${L("Send request")}</button></div></form><div id="mydsr"></div></div></section>`;
}
async function fillAccount(){
  if(!S.user)return;
  const [pay,dsr]=await Promise.all([sb.from("payments").select("*").eq("user_id",S.user.id).order("created_at",{ascending:false}),sb.from("data_requests").select("*").eq("user_id",S.user.id).order("created_at",{ascending:false})]);
  const a=$("#mypay"),d=$("#mydsr");
  if(a&&pay.data&&pay.data.length)a.innerHTML=`<h3 style="margin-top:12px">${L("Payments")}</h3><div class="tablewrap"><table><tr><th>${L("Date")}</th><th>${L("Plan")}</th><th>${L("Txn ID")}</th><th>${L("Status")}</th></tr>${pay.data.map(x=>`<tr><td>${fmtD(x.created_at)}</td><td>${esc(planName(x.plan_id))}</td><td>${esc(x.txn)}</td><td><span class="pill ${x.status==="confirmed"?"ok":x.status==="pending"?"warn":"bad"}">${L(x.status)}</span></td></tr>`).join("")}</table></div>`;
  if(d&&dsr.data&&dsr.data.length)d.innerHTML=`<h3 style="margin-top:12px">${L("Your requests")}</h3><div class="tablewrap"><table><tr><th>${L("Sent")}</th><th>${L("Type")}</th><th>${L("Due")}</th><th>${L("Status")}</th></tr>${dsr.data.map(x=>`<tr><td>${fmtD(x.created_at)}</td><td>${esc(x.kind)}</td><td>${fmtD(x.due_at)}</td><td>${esc(x.status)}</td></tr>`).join("")}</table></div>`;
}
const contactLine=()=>CFG.CONTACT_EMAIL?`<p>Write to <a href="mailto:${esc(CFG.CONTACT_EMAIL)}">${esc(CFG.CONTACT_EMAIL)}</a>.</p>`:`<p>Send us a written request from your <a href="#account">account page</a>.</p>`;
const englishOnly=()=>bn()?`<p class="meta" lang="bn">এই পাতা আপাতত শুধু ইংরেজিতে আছে।</p>`:"";
function viewTerms(){return `${band("",L("Terms and payments"))}<section class="block prose" lang="en">${englishOnly()}<p class="meta">Draft. Have your lawyer review it before launch.</p>
<h3>Plans</h3><p>You pay once for a set number of days. Plans do not renew by themselves. Chapter 1 of every title is free to listen to.</p>
<h3>How payment works</h3><p>Pay by QR code, then enter the sender number or account and the transaction ID. Your access starts after an admin confirms the payment. The days count from that confirmation.</p>
<h3>Refunds</h3><p>Add your refund rules here before launch.</p>
<h3>Audio and text</h3><p>Some chapters are read aloud by synthetic (AI) voices. Books and recordings are for your personal listening only. Do not copy or share them.</p>
<h3>Your account</h3><p>Keep your password private. You can download, correct or erase your data from the Account page. See the <a href="#privacy">privacy notice</a>.</p>
<h3>Contact</h3>${contactLine()}</section>`}
function viewPrivacy(){return `${band("",L("Privacy notice (PDPA 2026)"))}<section class="block prose" lang="en">${englishOnly()}<p class="meta">Version ${CONSENT_V}. Written to follow the Personal Data Protection Act 2026 of Bangladesh. Have your lawyer review it before launch.</p>
<h3>What we collect</h3><p>Your email, a display name, your plan and payment records (sender number or account and transaction ID), and your consent record.</p><h3>Why</h3><p>To run your account, confirm payments, and keep records the law requires. Marketing emails only if you tick the optional box.</p><h3>Who sees it</h3><p>Admins see display names and plans. Only the Super Admin sees payment records. Your email is not shown to other users.</p><h3>Your rights</h3><p>Download, correct or erase your data from the Account page. Written requests are answered within 30 days.</p><h3>Children</h3><p>If you are under 18, a parent or guardian must agree before you sign up.</p><h3>Contact</h3>${contactLine()}</section>`}
function view404(){return `${band("",L("Page not found"))}<section class="block"><div class="empty"><p>${L("This address does not lead anywhere. Go to the home page or browse the library.")}</p><div class="row" style="justify-content:center;margin-top:16px"><a class="btn primary" href="#home">${L("Home")}</a><a class="btn" href="#library">${L("Library")}</a></div></div></section>`}

/* ---------- admin ---------- */
function viewAdmin(){
  if(!isAdmin())return `<section class="block"><div class="empty"><h2>Admins only</h2></div></section>`;
  const tabs=[["overview","Overview"],["payments","Payments"],["members","Members"],["mgt","MGT"],["pdpa","PDPA requests"],["audit","Audit log"]];
  return `${band("Admin","Admin console","Signed in as "+role().replace("_"," ")+".")}<section class="block" style="padding-top:8px"><div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${S.tab===t[0]}" data-act="atab" data-t="${t[0]}">${t[1]}</button>`).join("")}</div><div id="adm"><div class="empty">Loading…</div></div></section>`;
}
function payMgt(){return `<div class="plan"><h3>Payment QR</h3><div class="payqr">${S.qr?`<img src="${esc(S.qr)}" alt="Payment QR" width="180">`:`<p class="meta">No QR uploaded yet.</p>`}</div><label class="f">Upload QR image<input type="file" accept="image/*" data-up="qr"></label></div>
<div class="plan" style="margin-top:16px"><h3>Payment note</h3><p class="meta">Shown to customers under the QR at checkout. For example the account name, or what to write in the payment reference.</p><form id="payNoteForm" class="stackf"><label class="f">Note (optional)<textarea id="pnNote" rows="3" maxlength="400">${esc(S.payNote||"")}</textarea></label><div class="row"><button class="primary" type="submit">Save note</button></div></form></div>`}
const TICK='<span class="tick" title="Uploaded" aria-label="Uploaded">✓</span>';
function catalogList(){
  const bs=[...S.books].sort((a,b)=>(a.sort||0)-(b.sort||0));
  return `<div class="row" style="justify-content:space-between"><p class="meta" style="margin:0">Order here = order on the home page and library.</p><button class="primary" data-act="newbook">+ Add New Book</button></div>
  <div class="booklist">${bs.length?bs.map((b,n)=>`<div class="bookrow2"><div class="ord"><button class="mini" data-act="bmove" data-id="${esc(b.id)}" data-d="-1" aria-label="Move up"${n===0?" disabled":""}>▲</button><button class="mini" data-act="bmove" data-id="${esc(b.id)}" data-d="1" aria-label="Move down"${n===bs.length-1?" disabled":""}>▼</button></div><button class="bookrow" data-act="openbook" data-id="${esc(b.id)}"><span class="bt"><b>${esc(b.title)}</b>${b.hidden?` <span class="pill warn">hidden</span>`:""}${b.full_audio_path?" "+TICK:""}<br><span class="meta">${esc(b.author||"")}</span></span><span class="meta">${b.created_at?new Date(b.created_at).toLocaleString(bn()?"bn-BD":"en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):""} ›</span></button></div>`).join(""):`<div class="empty">No books yet.</div>`}</div>`;
}
function bookMgt(b){
  const legacy=chOf(b.id).length&&!b.full_audio_path;
  return `<div class="row"><button data-act="closebook">‹ All books</button></div>
  <h2 style="margin:16px 0 4px">${esc(b.title)}${b.hidden?` <span class="pill warn">hidden</span>`:""}</h2>
  <div class="plan" style="margin-top:12px"><h3>Book details</h3><div class="mgtgrid"><div>${cover(b)}</div><form id="detailForm" data-id="${esc(b.id)}" class="stackf"><label class="f">Title<input type="text" id="dtTitle" required value="${esc(b.title)}"></label><label class="f">Writer<input type="text" id="dtAuthor" value="${esc(b.author||"")}"></label><label class="f">Length (minutes)<input type="number" id="dtDur" min="0" value="${esc(b.duration_min||"")}"></label><div class="row"><button class="primary" type="submit">Save details</button></div></form></div>
  <label class="f" style="margin-top:12px"><span>Cover image ${b.cover_url?TICK:""}</span><input type="file" accept="image/*" data-up="cover" data-b="${esc(b.id)}"></label></div>
  <div class="plan" style="margin-top:16px"><h3>Audiobook ${b.full_audio_path?TICK:""}</h3>${legacy?`<p class="meta">This book still plays its old chapters. Uploading an audiobook replaces them: the old chapters and their audio are deleted.</p>`:""}<label class="f">Upload audiobook (MP3, up to 50 MB)<input type="file" accept="audio/*" data-up="full" data-b="${esc(b.id)}"></label>${b.full_audio_path?`<div class="row"><button class="danger" data-act="delfull" data-id="${esc(b.id)}">Remove audiobook</button></div>`:""}</div>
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
const SPEEDS=[.5,.75,1,1.25,1.5,1.75,2];
const P={book:null,full:false,ci:0,audio:new Audio(),mode:null,tts:false,sents:[],si:0,playing:false,buf:false,open:false,tab:"chapters",sleepAt:0,sleepEnd:false,sleepM:"0",sleepIv:null,path:null,dragging:false,lastSave:0,covBook:null,qHtml:"",raKey:"",hl:null};
const A=P.audio;A.preload="metadata";A.defaultPlaybackRate=PS.speed;A.playbackRate=PS.speed;A.volume=PS.vol;
const fmtT=s=>{if(!isFinite(s)||s<0)return"0:00";s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,"0");return h?h+":"+String(m).padStart(2,"0")+":"+x:m+":"+x};
const IC={
  play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
  lock:'<path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  books:'<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3.5-.7L23 19.5l-3.5.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  user:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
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
  all[P.book]={ci:P.full?-1:P.ci,full:P.full,t:reset||P.mode!=="audio"?0:Math.floor(A.currentTime||0),si:reset?0:P.si,at:Date.now()};JL.set("kothok.pos",all);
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
  try{await A.play()}catch(e){P.playing=false;P.buf=false;if(!e||e.name!=="AbortError")toast(L("Tap play to start."))}
  syncPlayer();pushMeta();
}
async function loadChapter(bid,ci){
  const b=bookOf(bid),c=chOf(bid).find(x=>x.idx===ci);if(!b||!c)return;
  if(!canPlay(c)){if(!S.user){toast(L("Log in to listen."));signupModal()}else{toast(L("Subscribe to unlock this chapter."));location.hash="plans"}return}
  pauseAll();P.book=bid;P.full=false;P.ci=ci;P.si=0;P.mode=null;P.sents=[];
  const sv=JL.get("kothok.pos",{})[bid],same=sv&&!sv.full&&sv.ci===ci;
  P.buf=true;syncPlayer();
  if(c.audio_path){
    const r=await sb.storage.from("audio").createSignedUrl(c.audio_path,3600);
    if(P.book!==bid||P.ci!==ci||P.full)return;
    if(r.data&&r.data.signedUrl)return startAudio(r.data.signedUrl,c.audio_path,same&&sv.t>5?sv.t:0);
    toast(L("Audio not available, using voice."));
  }
  if(!S.texts[bid+":"+ci])await loadTexts(bid);
  if(P.book!==bid||P.ci!==ci||P.full)return;
  const txt=S.texts[bid+":"+ci];if(!txt){P.buf=false;P.book=null;syncPlayer();toast(L("This chapter is locked."));return}
  P.sents=txt.match(/[^।.!?]+[।.!?]*/g)||[txt];speakFrom(same&&sv.si>0&&sv.si<P.sents.length?sv.si:0);
}
async function loadFull(bid){
  const b=bookOf(bid);if(!b||!b.full_audio_path)return;
  if(!(active()||isAdmin())){if(!S.user){toast(L("Log in to listen."));signupModal()}else{toast(L("Subscribe to unlock the full audiobook."));location.hash="plans"}return}
  pauseAll();P.book=bid;P.full=true;P.ci=-1;P.mode=null;P.buf=true;syncPlayer();
  const sv=JL.get("kothok.pos",{})[bid];
  const r=await sb.storage.from("audio").createSignedUrl(b.full_audio_path,3600);
  if(P.book!==bid||!P.full)return;
  if(!r.data||!r.data.signedUrl){toast(L("Audio not available."));dropSheetState();P.open=false;P.full=false;P.book=null;P.buf=false;syncPlayer();return}
  startAudio(r.data.signedUrl,b.full_audio_path,sv&&sv.full&&sv.t>5?sv.t:0);
}
/* one tap on a book: full-page player, audio starts */
function openBook(bid){
  const b=bookOf(bid);if(!b)return;const solo=!!b.full_audio_path,cs=chOf(bid);
  if(!solo&&!cs.length){toast(L("Audio has not been added yet."));return}
  const sv=JL.get("kothok.pos",{})[bid],c=solo?null:(cs.find(x=>sv&&x.idx===sv.ci&&canPlay(x))||cs[0]);
  const load=()=>solo?loadFull(bid):loadChapter(bid,c.idx);
  if(!(solo?(active()||isAdmin()):canPlay(c)))return load(); /* asks to log in or subscribe */
  if(!P.open&&!(history.state&&history.state.sheet))history.pushState({sheet:1},"");
  P.open=true;
  if(P.book===bid&&P.mode){if(!P.playing)togglePlay();else syncPlayer();return}
  return load();
}
function chapterEnded(){
  if(P.sleepEnd){clearSleep();pauseAll();toast(L("Sleep timer: stopped at the end of the chapter."));return}
  nextChapter(true);
}
function nextChapter(auto){
  if(P.full){P.playing=false;syncPlayer();return}
  const cs=chOf(P.book),k=cs.findIndex(c=>c.idx===P.ci),n=cs[k+1];
  if(!n||(auto===true&&!PS.auto)){P.playing=false;syncPlayer();return}
  if(canPlay(n))loadChapter(P.book,n.idx);else{P.playing=false;syncPlayer();if(auto===true)toast(L("Subscribe to keep listening."))}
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
  if(m==="end"){P.sleepEnd=true;toast(L("Will stop at the end of this chapter."))}
  else if(+m>0){P.sleepAt=Date.now()+(+m)*60000;toast(L("Sleep timer:")+" "+m+" "+L("minutes."));
    P.sleepIv=setInterval(()=>{const left=P.sleepAt-Date.now();if(left<=0){clearSleep();pauseAll();toast(L("Sleep timer: paused."));return}if(P.mode==="audio"&&left<8000)A.volume=PS.vol*Math.max(.05,left/8000);updSleepUI()},1000)}
  updSleepUI();
}
function updSleepUI(){
  const left=P.sleepAt?Math.max(0,P.sleepAt-Date.now()):0,txt=P.sleepEnd?L("End of chapter"):P.sleepAt?Math.ceil(left/60000)+" "+L("min left"):L("Sleep");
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
<button class="pm-open" data-act="pexpand" aria-label="${L("Open the player")}"><span class="pcov js-cov"></span><span class="ptxt"><b class="js-title"></b><span class="js-sub"></span></span></button>
<div class="pm-mid"><div class="pbtns"><button class="pb" data-act="prev" aria-label="${L("Previous")}">${I("prev")}</button><button class="pb js-skipb" data-act="pback"></button><button class="pplay js-play" data-act="toggle"></button><button class="pb js-skipf" data-act="pfwd"></button><button class="pb" data-act="next" aria-label="${L("Next chapter")}">${I("next")}</button></div>
<div class="pseekrow"><span class="js-tc">0:00</span><input type="range" class="pr js-seek" min="0" max="1000" value="0" aria-label="${L("Seek")}"><span class="js-td">0:00</span></div></div>
<div class="pm-right"><button class="pchip js-speedb" data-act="pspeed" aria-label="${L("Playback speed")}"></button><label class="pvol" title="${L("Volume")}">${I("vol",18)}<input type="range" class="pr js-vol" min="0" max="100" aria-label="${L("Volume")}"></label><button class="pb" data-act="pexpand" aria-label="${L("Chapters and settings")}">${I("list")}</button></div>
<div class="pm-mob"><button class="pplay js-play" data-act="toggle"></button><button class="pb" data-act="next" aria-label="${L("Next chapter")}">${I("next")}</button></div>
</div>
<div class="psheet" role="dialog" aria-label="${L("Now playing")}">
<div class="ps-top"><button class="pb" data-act="pcollapse" aria-label="${L("Minimise the player")}">${I("down",26)}</button><span class="ps-hd">${L("Now playing")}</span><button class="pb" data-act="pclose" aria-label="${L("Stop and close the player")}">${I("x")}</button></div>
<div class="ps-body">
<div class="ps-main">
<div class="pbig js-bigcov"></div>
<div class="ps-meta"><h2 class="js-title"></h2><p class="js-sub"></p><p class="js-auth"></p><span class="pmode js-mode" hidden>${L("AI voice")}</span></div>
<div class="pseekrow big"><span class="js-tc">0:00</span><input type="range" class="pr js-seek" min="0" max="1000" value="0" aria-label="${L("Seek")}"><span class="js-td">0:00</span></div>
<div class="pbtns big"><button class="pb js-skipb" data-act="pback"></button><button class="pb" data-act="prev" aria-label="${L("Previous")}">${I("prev",28)}</button><button class="pplay big js-play" data-act="toggle"></button><button class="pb" data-act="next" aria-label="${L("Next chapter")}">${I("next",28)}</button><button class="pb js-skipf" data-act="pfwd"></button></div><div class="pbtns big"><button class="pchip pstep js-slow" data-act="pstep" data-d="-1" aria-label="${L("Slower")}" title="${L("Slower")}">−</button><button class="pchip js-speedb" data-act="pspeedone" aria-label="${L("Playback speed")}" title="${L("Playback speed")}"></button><button class="pchip pstep js-fast" data-act="pstep" data-d="1" aria-label="${L("Faster")}" title="${L("Faster")}">+</button><button class="pchip js-sleepb" data-act="ptab" data-t="set" aria-label="${L("Sleep timer")}">${I("moon",16)}<span class="js-sleepl">${L("Sleep")}</span></button></div>
</div>
<div class="ps-side">
<div class="ptabs" role="tablist"><button role="tab" data-act="ptab" data-t="chapters">${L("Chapters")}</button><button role="tab" data-act="ptab" data-t="ra">${L("Read along")}</button><button role="tab" data-act="ptab" data-t="set">${L("Settings")}</button></div>
<div class="ppanel js-p-chapters"></div>
<div class="ppanel js-p-ra" hidden></div>
<div class="ppanel pset js-p-set" hidden>
<h4>${L("Speed")}</h4><div class="pchips">${chips("pspeedset","speed",SPEEDS,v=>v+"×")}</div>
<h4>${L("Skip buttons")}</h4><div class="pchips">${chips("pskipset","skip",[10,15,30],v=>v+" "+L("sec"))}</div>
<h4>${L("Sleep timer")}</h4><div class="pchips"><button class="pchip" data-act="psleep" data-m="0" aria-pressed="true">${L("Off")}</button>${[10,15,30,45,60].map(m=>`<button class="pchip" data-act="psleep" data-m="${m}" aria-pressed="false">${m} ${L("min")}</button>`).join("")}<button class="pchip" data-act="psleep" data-m="end" aria-pressed="false">${L("End of chapter")}</button></div>
<h4>${L("Playback")}</h4>
<button class="pswitch js-auto" role="switch" data-act="pauto" aria-checked="true"><span>${L("Play the next chapter automatically")}</span><i></i></button>
<button class="pswitch js-tint" role="switch" data-act="ptint" aria-checked="true"><span>${L("Colour the player like the book cover")}</span><i></i></button>
<h4>${L("Read-along text size")}</h4><div class="pchips"><button class="pchip" data-act="ptxt" data-d="-1" aria-label="${L("Smaller text")}">A−</button><span class="js-txv pchipv"></span><button class="pchip" data-act="ptxt" data-d="1" aria-label="${L("Larger text")}">A+</button></div>
<p class="pnote">${L("Keys: Space play or pause, Left and Right arrows skip. The app remembers your speed, volume and where you stopped in each book.")}</p>
</div>
</div></div></div>`;
  el.dataset.built="1";
  el.querySelectorAll(".js-vol").forEach(v=>{v.value=Math.round(PS.vol*100)});
}
function renderQueue(){
  const el=$(".js-p-chapters");if(!el||!P.book)return;
  const b=bookOf(P.book),cs=chOf(P.book);let h="";
  if(b.full_audio_path){const ok=active()||isAdmin();h+=`<button class="pqrow${P.full?" now":""}" data-act="playfull" data-b="${esc(P.book)}"><span class="pqn">${P.full&&P.playing?EQ:"★"}</span><span class="pqt">${L("Full audiobook")}</span><span class="pqm">${ok?"":L("Members")}</span></button>`}
  h+=cs.map((c,k)=>{const now=!P.full&&c.idx===P.ci;return `<button class="pqrow${now?" now":""}" data-act="play" data-b="${esc(P.book)}" data-i="${c.idx}"><span class="pqn">${now&&P.playing?EQ:k+1}</span><span class="pqt">${esc(chTitle(c.title))}</span><span class="pqm">${canPlay(c)?(c.free?L("Free"):""):L("Members")}</span></button>`}).join("");
  if(!h)h=`<div class="empty">${L("No chapters yet.")}</div>`;
  if(h!==P.qHtml){P.qHtml=h;el.innerHTML=h}
}
function renderRA(){
  const el=$(".js-p-ra");if(!el||!P.book)return;
  const key=P.book+":"+P.ci+":"+P.full+":"+(S.texts[P.book+":"+P.ci]?1:0);if(key===P.raKey)return;P.raKey=key;P.hl=null;
  if(P.full){el.innerHTML=`<div class="empty">${L("Read-along works chapter by chapter. Pick a chapter to see its text.")}</div>`;return}
  const t=S.texts[P.book+":"+P.ci];
  if(!t){el.innerHTML=`<div class="empty">${L("Loading the text…")}</div>`;const bk=P.book;loadTexts(bk).then(()=>{if(P.book===bk)renderRA()});return}
  const ss=t.match(/[^।.!?]+[।.!?]*/g)||[t];
  el.innerHTML=`<p class="pnote" style="margin:0 0 12px">${P.mode==="tts"?L("Tap a sentence to jump to it."):L("This chapter has a recorded voice, so the text does not follow along.")}</p><div class="pra">${ss.map((s,i)=>`<span class="s" data-act="psent" data-i="${i}">${esc(s)}</span>`).join("")}</div>`;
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
  const k=P.full?0:chOf(P.book).findIndex(x=>x.idx===P.ci)+1,sub=P.full?L("Full audiobook"):`${L("Chapter")} ${k}: ${chTitle(c.title)}`;
  el.querySelectorAll(".js-title").forEach(x=>x.textContent=b.title);
  el.querySelectorAll(".js-sub").forEach(x=>x.textContent=sub);
  el.querySelectorAll(".js-auth").forEach(x=>x.textContent=b.author||"");
  if(P.covBook!==P.book){P.covBook=P.book;el.querySelectorAll(".js-cov").forEach(x=>x.innerHTML=thumb(b));el.querySelectorAll(".js-bigcov").forEach(x=>x.innerHTML=cover(b));P.qHtml="";P.raKey=""}
  const ico=P.buf?"spin":P.playing?"pause":"play",lbl=P.playing?L("Pause"):L("Play");
  el.querySelectorAll(".js-play").forEach(x=>{x.innerHTML=I(ico,x.classList.contains("big")?34:24);x.setAttribute("aria-label",P.buf?L("Loading"):lbl)});
  el.querySelectorAll(".js-skipb").forEach(x=>{x.innerHTML=skipI(-1,PS.skip);x.setAttribute("aria-label",L("Back")+" "+PS.skip+" "+L("seconds"))});
  el.querySelectorAll(".js-skipf").forEach(x=>{x.innerHTML=skipI(1,PS.skip);x.setAttribute("aria-label",L("Forward")+" "+PS.skip+" "+L("seconds"))});
  el.querySelectorAll(".js-speedb").forEach(x=>{x.textContent=PS.speed+"×"});
  el.querySelectorAll(".js-slow").forEach(x=>x.disabled=PS.speed<=SPEEDS[0]);el.querySelectorAll(".js-fast").forEach(x=>x.disabled=PS.speed>=SPEEDS[SPEEDS.length-1]);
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
    case "pexpand":if(!P.open&&!(history.state&&history.state.sheet))history.pushState({sheet:1},"");P.open=true;syncPlayer();setTimeout(()=>{const x=$(".psheet [data-act=pcollapse]");if(x)x.focus()},0);return true;
    case "pcollapse":dropSheetState();P.open=false;syncPlayer();setTimeout(()=>{const x=$(".pm-open");if(x)x.focus()},0);return true;
    case "pclose":dropSheetState();pauseAll();savePos();P.book=null;P.open=false;P.mode=null;P.covBook=null;clearSleep();syncPlayer();return true;
    case "pback":skipBy(-PS.skip);return true;
    case "pfwd":skipBy(PS.skip);return true;
    case "pspeed":setSpeed(SPEEDS[(SPEEDS.indexOf(PS.speed)+1)%SPEEDS.length]||1);return true;
    case "pstep":{const n=SPEEDS.filter(v=>+t.dataset.d>0?v>PS.speed:v<PS.speed);if(n.length)setSpeed(+t.dataset.d>0?n[0]:n[n.length-1]);return true}
    case "pspeedone":setSpeed(1);return true;
    case "pspeedset":setSpeed(+t.dataset.v);return true;
    case "pskipset":PS.skip=+t.dataset.v;savePS();syncPlayer();return true;
    case "psleep":setSleep(t.dataset.m);return true;
    case "pauto":PS.auto=!PS.auto;savePS();syncPlayer();return true;
    case "ptint":PS.tint=!PS.tint;savePS();syncPlayer();return true;
    case "ptxt":PS.txt=Math.min(1.8,Math.max(.8,+(PS.txt+.1*(+t.dataset.d)).toFixed(2)));savePS();syncPlayer();return true;
    case "ptab":{P.tab=t.dataset.t;P.open=true;syncPlayer();const sd=$(".ps-side");if(sd&&matchMedia("(max-width:860px)").matches)sd.scrollIntoView({block:"start",behavior:"smooth"});return true}
    case "psent":if(P.mode==="tts")speakFrom(+t.dataset.i);return true;
  }
  return false;
}
const dropSheetState=()=>{if(history.state&&history.state.sheet)history.back()};
function closeSheet(){if(P.open){P.open=false;syncPlayer()}}
window.addEventListener("popstate",closeSheet);
window.addEventListener("hashchange",closeSheet);
let swipeY=null;
document.addEventListener("touchstart",e=>{const t=e.target,b=$(".ps-body");swipeY=P.open&&t.closest&&t.closest(".ps-top,.pbig,.ps-meta")&&b&&b.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
document.addEventListener("touchend",e=>{if(swipeY!==null&&e.changedTouches[0].clientY-swipeY>90){dropSheetState();closeSheet()}swipeY=null},{passive:true});
/* phone layout turns tables into cards: each cell needs its column name */
function labelTables(){document.querySelectorAll("#view .tablewrap table").forEach(tb=>{const hs=[...tb.querySelectorAll("th")].map(x=>x.textContent);tb.querySelectorAll("tr").forEach(tr=>tr.querySelectorAll("td").forEach((td,i)=>{td.dataset.l=hs[i]||""}))})}
new MutationObserver(labelTables).observe($("#view"),{childList:true,subtree:true});
document.addEventListener("input",e=>{
  const el=e.target;if(!el||!el.classList)return;
  if(el.classList.contains("js-seek")){P.dragging=true;previewSeek(el.value/1000);document.querySelectorAll(".js-seek").forEach(x=>{x.value=el.value;setFill(x)})}
  else if(el.classList.contains("js-vol")){PS.vol=el.value/100;A.volume=PS.vol;savePS();document.querySelectorAll(".js-vol").forEach(x=>{x.value=el.value;setFill(x)})}
});
document.addEventListener("change",e=>{const el=e.target;if(el&&el.classList&&el.classList.contains("js-seek")){commitSeek(el.value/1000);P.dragging=false;updProg()}});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&P.open){dropSheetState();P.open=false;syncPlayer();return}
  if(!P.book||e.ctrlKey||e.metaKey||e.altKey)return;
  const tg=e.target,tag=tg&&tg.tagName;if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||(tg&&tg.isContentEditable))return;
  if(e.code==="Space"&&tag!=="BUTTON"&&tag!=="A"){e.preventDefault();togglePlay()}
  else if(e.key==="ArrowLeft")skipBy(-PS.skip);else if(e.key==="ArrowRight")skipBy(PS.skip);
});

/* ---------- modals ---------- */
const pwField=(id,label,ac,extra="")=>`<label class="f">${label}<div class="pwrap"><input type="password" id="${id}" required ${extra} autocomplete="${ac}"><button type="button" class="pwtog" data-act="pwtog" data-for="${id}" aria-label="${L("Show password")}" aria-pressed="false">${ICON_EYE}</button></div></label>`;
function signupModal(){openModal(`<h2>${L("Create your account")}</h2><form id="signupForm" class="stackf"><label class="f">${L("Display name")}<input type="text" id="suName" required minlength="2" autocomplete="nickname"></label><label class="f">${L("Email")}<input type="email" id="suEmail" required autocomplete="email"></label>${pwField("suPw",L("Password (8 or more characters)"),"new-password",'minlength="8"')}
<label class="chk"><input type="checkbox" id="suC1" required><span>${L("I have read the")} <a href="#privacy" data-act="mclose">${L("privacy notice")}</a> ${L("and agree to my data being used to run my account.")}</span></label><label class="chk"><input type="checkbox" id="suAge" required><span>${L("I am 18 or older, or my parent or guardian has agreed.")}</span></label><label class="chk"><input type="checkbox" id="suMkt"><span>${L("Send me news about new books (optional).")}</span></label>
<div class="row"><button class="primary" type="submit">${L("Sign up")}</button><button type="button" data-act="login">${L("I already have an account")}</button><button type="button" data-act="mclose">${L("Cancel")}</button></div><div id="suErr" class="meta" role="alert"></div></form>`)}
function loginModal(){openModal(`<h2>${L("Log in")}</h2><form id="loginForm" class="stackf"><label class="f">${L("Email")}<input type="email" id="lgEmail" required autocomplete="email"></label>${pwField("lgPw",L("Password"),"current-password")}<div class="row"><button class="primary" type="submit">${L("Log in")}</button><button type="button" data-act="signup">${L("Create an account")}</button><button type="button" data-act="forgot">${L("Forgot password")}</button></div><div id="lgErr" class="meta" role="alert"></div></form>`)}
function checkoutModal(pid){
  const p=S.plans.find(x=>x.id===pid);
  openModal(`<h2>${esc(p.name)}: ৳${p.price}</h2><div class="payqr">${S.qr?`<img src="${esc(S.qr)}" alt="QR" width="220"><p class="meta">${L("Scan and pay")} ৳${p.price}. ${L("Then fill in the two boxes below.")}</p>${S.payNote?`<p class="meta" style="white-space:pre-line">${esc(S.payNote)}</p>`:""}`:`<div class="notice warn">The payment QR is not set up yet. Please try again later.</div>`}</div>
  <form id="checkoutForm" data-p="${esc(pid)}" class="stackf"><label class="f">${L("Your sender number or bank account number")}<input type="text" id="ckSender" required></label><label class="f">${L("Transaction ID")}<input type="text" id="ckTxn" required minlength="6"></label><div class="row"><button class="primary" type="submit" ${S.qr?"":"disabled"}>${L("I have paid")}</button><button type="button" data-act="mclose">${L("Cancel")}</button></div><div id="ckErr" class="meta" role="alert"></div></form><p class="meta">${L("Your plan starts when we confirm the payment. It shows as pending until then.")}</p>`);
}

function bookModal(){openModal(`<h2>Add New Book</h2><form id="bookForm" class="stackf"><label class="f">Title<input type="text" id="bkTitle" required></label><label class="f">Writer<input type="text" id="bkAuthor" required></label><label class="f"><span>Cover image <span class="tick" id="bkTick" hidden>✓</span></span><input type="file" id="bkCover" accept="image/*"></label><div class="row"><button class="primary" type="submit">Add book</button><button type="button" data-act="mclose">Cancel</button></div><div id="bkErr" class="meta" role="alert"></div></form>`)}
async function chapterModal(bid,idx){
  const c=idx==null?null:chOf(bid).find(x=>x.idx===idx);let body="";
  if(c){const r=await sb.from("chapter_text").select("body").eq("book_id",bid).eq("idx",idx).maybeSingle();body=(r.data&&r.data.body)||""}
  openModal(`<h2>${c?"Edit chapter":"Add a chapter"}</h2><form id="chForm" data-b="${esc(bid)}" data-i="${c?c.idx:""}" class="stackf"><label class="f">Chapter title<input type="text" id="chTitle" required value="${esc(c?c.title:"")}"></label><label class="f">Text of the chapter<textarea id="chBody" rows="10" required>${esc(body)}</textarea></label><label class="chk"><input type="checkbox" id="chFree" ${(c?c.free:!chOf(bid).length)?"checked":""}><span>Free for everyone (use for the first chapter only)</span></label><div class="row"><button class="primary" type="submit">Save</button><button type="button" data-act="mclose">Cancel</button></div><div id="chErr" class="meta" role="alert"></div></form>`);
}
const slug=t=>{const s=(t||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);return s||"book-"+Date.now().toString(36)};
const logAdmin=(action,target)=>sb.from("audit_log").insert({actor:S.user.id,action,target}).then(()=>{},()=>{});

/* ---------- routing ---------- */
function authHash(){
  const h=location.hash.slice(1);if(!/(^|&)(access_token|refresh_token|error|error_code|error_description|type)=/.test(h))return false;
  if(!S.authSeen){S.authSeen=true;const q=new URLSearchParams(h),d=q.get("error_description");if(d)setTimeout(()=>toast(d),400)}
  return true;
}
async function route(){
  renderNav();const h=location.hash.slice(1)||"home",[v,arg]=authHash()?["home"]:h.split("/"),el=$("#view");
  if(!S.ready){el.innerHTML=`<div class="empty" style="margin-top:40px">${L("Loading…")}</div>`;return}
  const views={home:viewHome,library:viewLibrary,plans:viewPlans,account:viewAccount,admin:viewAdmin,privacy:viewPrivacy,terms:viewTerms,book:()=>viewBook(arg)};
  el.innerHTML=(views[v]||view404)();
  const bk=v==="book"?bookOf(arg):null,titles={home:"Kothok — "+L("Stories to listen to, in English and বাংলা"),library:L("Library")+" — Kothok",plans:L("Plans")+" — Kothok",account:L("Your account")+" — Kothok",admin:"Admin — Kothok",privacy:L("Privacy notice (PDPA 2026)")+" — Kothok",terms:L("Terms and payments")+" — Kothok"};
  document.title=bk?bk.title+" — Kothok":(titles[v]||L("Page not found")+" — Kothok");
  window.scrollTo(0,0);
  if(v==="book"&&bk){await loadTexts(arg);const sc=$("#scr");const cs=chOf(arg),i=P.book===arg?P.ci:(cs[0]?cs[0].idx:0),cur=cs.find(c=>c.idx===i),t=S.texts[arg+":"+i];if(sc&&t)sc.innerHTML=`<div class="script"><h3>${esc(cur?cur.title:"")}</h3><p style="margin-top:8px">${esc(t)}</p></div>`}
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
  if(a==="pmenu"){const m=t.parentNode.querySelector(".pmenu");m.hidden=!m.hidden;t.setAttribute("aria-expanded",String(!m.hidden));return}
  if(a==="langtog"){S.lang=bn()?"en":"bn";LS.set("kothok.lang",S.lang);const pe=$("#player");if(pe)delete pe.dataset.built;P.qHtml="";P.raKey="";P.covBook=null;syncPlayer();route();return}
  if(a==="themetog"){applyTheme(S.theme==="dark"?"light":"dark");LS.set("kothok.theme",S.theme);renderNav();return}
  if(a==="skip"){e.preventDefault();const v=$("#view");v.focus();v.scrollIntoView();return}
  if(a==="retry"){S.loadErr=false;S.ready=false;route();try{await loadPublic()}catch(err){console.error(err);S.loadErr=true}S.ready=true;route();return}
  if(a==="pwtog"){const inp=document.getElementById(t.dataset.for);if(inp){const show=inp.type==="password";inp.type=show?"text":"password";t.setAttribute("aria-pressed",String(show));t.setAttribute("aria-label",L(show?"Hide password":"Show password"))}return}
  if(a==="mclose")closeModal();
  else if(a==="wallpause"){const p=t.closest(".wall").classList.toggle("paused");t.setAttribute("aria-pressed",String(p));t.innerHTML=I(p?"play":"pause",16)}
  else if(a==="signup")signupModal();else if(a==="login")loginModal();
  else if(a==="logout"){pauseAll();P.book=null;renderPlayer();await sb.auth.signOut();toast(L("Logged out"));location.hash="home";await refresh()}
  else if(a==="resend"){if(t.disabled)return;t.disabled=true;const r=await sb.auth.resend({type:"signup",email:t.dataset.email,options:{emailRedirectTo:location.origin+location.pathname}});const m=$("#rsMsg");if(r.error){if(m)m.textContent=errMsg(r.error);setTimeout(()=>{t.disabled=false},30000)}else{if(m)m.textContent=L("Sent again. It can take a minute.");setTimeout(()=>{t.disabled=false},60000)}}
  else if(a==="forgot"){const em=($("#lgEmail")||{}).value;if(!em){$("#lgErr").textContent=L("Type your email first.");return}const r=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});$("#lgErr").textContent=r.error?errMsg(r.error):L("We sent a reset link to your email.")}
  else if(a==="play")loadChapter(t.dataset.b,+t.dataset.i);
  else if(a==="toggle")togglePlay();
  else if(a==="next")nextChapter();else if(a==="prev")prevChapter();
  else if(a==="choose"){const p=S.plans.find(x=>x.id===t.dataset.p);if(!S.user){toast(L("Create an account first."));signupModal();return}
    if(!p.price){const r=await sb.rpc("start_trial");if(r.error)toast(r.error.message.includes("already")?L("You already have or had a plan."):errMsg(r.error));else{toast(L("Free trial started"));await refresh()}}else checkoutModal(p.id)}
  else if(a==="export"){const [p,s,pay,d]=await Promise.all([sb.from("profiles").select("*").eq("id",S.user.id),sb.from("subscriptions").select("*").eq("user_id",S.user.id),sb.from("payments").select("*").eq("user_id",S.user.id),sb.from("data_requests").select("*").eq("user_id",S.user.id)]);
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),email:S.user.email,profile:p.data,subscription:s.data,payments:pay.data,requests:d.data},null,2)],{type:"application/json"});const l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download="my-kothok-data.json";l.click()}
  else if(a==="erase-ask")openModal(`<h2>${L("Erase your account?")}</h2><p>${L("This deletes your login, profile, plan and payment records. It cannot be undone.")}</p><div class="row"><button class="danger" data-act="erase">${L("Yes, erase everything")}</button><button data-act="mclose">${L("Cancel")}</button></div>`);
  else if(a==="erase"){const r=await sb.rpc("erase_me");if(r.error)throw r.error;await sb.auth.signOut();closeModal();toast(L("Your account was erased"));location.hash="home";await refresh()}
  else if(a==="atab"){S.tab=t.dataset.t;route()}
  else if(a==="payok"||a==="payno"){if(a==="payok"&&!confirm("Confirm this payment and start the plan?"))return;const r=await sb.rpc("decide_payment",{p_id:t.dataset.id,p_ok:a==="payok"});if(r.error)throw r.error;toast(a==="payok"?"Payment confirmed":"Payment rejected");fillAdmin()}
  else if(a==="suspend"){const r=await sb.from("profiles").update({suspended:t.dataset.v==="true"}).eq("id",t.dataset.id);if(r.error)throw r.error;fillAdmin()}
  else if(a==="hide"){const r=await sb.from("books").update({hidden:t.dataset.v==="true"}).eq("id",t.dataset.id);if(r.error)throw r.error;await loadPublic();fillAdmin()}
  else if(a==="m1"){S.m1=t.dataset.v;fillAdmin()}
  else if(a==="m2"){S.m2=t.dataset.v;S.mbook=null;fillAdmin()}
  else if(a==="openbook"){S.mbook=t.dataset.id;fillAdmin();window.scrollTo(0,0)}
  else if(a==="closebook"){S.mbook=null;fillAdmin()}
  else if(a==="newbook")bookModal();
  else if(a==="bmove"){const bs=[...S.books].sort((x,y)=>(x.sort||0)-(y.sort||0)),i=bs.findIndex(x=>x.id===t.dataset.id),j=i+ +t.dataset.d;if(i<0||j<0||j>=bs.length)return;bs.splice(j,0,bs.splice(i,1)[0]);const rs=await Promise.all(bs.map((x,n)=>(x.sort===n+1?Promise.resolve({}):sb.from("books").update({sort:n+1}).eq("id",x.id))));const er=rs.find(x=>x.error);if(er)throw er.error;await logAdmin("reorder books",bs[j].title);await loadPublic();fillAdmin()}
  else if(a==="delfull"){const b=bookOf(t.dataset.id);if(!b||!confirm("Remove the full audio of \""+b.title+"\"?"))return;const r=await sb.from("books").update({full_audio_path:null}).eq("id",b.id);if(r.error)throw r.error;if(b.full_audio_path){const rm=await sb.storage.from("audio").remove([b.full_audio_path]);if(rm.error)toast("Removed, but the file could not be deleted: "+errMsg(rm.error))}await logAdmin("remove full audio",b.title);await loadPublic();toast("Full audio removed");fillAdmin()}
  else if(a==="playfull")loadFull(t.dataset.b);
  else if(a==="listen"){e.preventDefault();openBook(t.dataset.b)}
  else if(a==="newch")chapterModal(t.dataset.id,null);
  else if(a==="editch")chapterModal(t.dataset.b,+t.dataset.i);
  else if(a==="delch"){const c=chOf(t.dataset.b).find(x=>x.idx===+t.dataset.i);if(!c||!confirm("Remove chapter \""+c.title+"\"? Its text and audio are deleted."))return;const r=await sb.from("chapters").delete().eq("book_id",c.book_id).eq("idx",c.idx);if(r.error)throw r.error;if(c.audio_path)sb.storage.from("audio").remove([c.audio_path]);await logAdmin("remove chapter",c.book_id+" / "+c.title);await loadPublic();toast("Chapter removed");fillAdmin()}
  else if(a==="delbook"){const b=bookOf(t.dataset.id);if(!b||!confirm("Delete the whole book \""+b.title+"\" with all chapters and audio? This cannot be undone."))return;const paths=chOf(b.id).map(c=>c.audio_path).filter(Boolean);if(b.full_audio_path)paths.push(b.full_audio_path);const r=await sb.from("books").delete().eq("id",b.id);if(r.error)throw r.error;if(paths.length){const rm=await sb.storage.from("audio").remove(paths);if(rm.error)toast("Book deleted, but some audio files were not removed: "+errMsg(rm.error))}const cp=(b.cover_url||"").split("/covers/")[1];if(cp)await sb.storage.from("covers").remove([decodeURIComponent(cp.split("?")[0])]);S.mbook=null;await logAdmin("delete book",b.title);await loadPublic();toast("Book deleted");fillAdmin()}
  else if(a==="ddone"){const r=await sb.from("data_requests").update({status:"done"}).eq("id",t.dataset.id);if(r.error)throw r.error;fillAdmin()}
  }catch(err){toast(errMsg(err))}
});
document.addEventListener("change",async e=>{
  const t=e.target;try{
  if(t.dataset.act==="setrole"){if(!confirm("Change this person's role?")){fillAdmin();return}const r=await sb.from("profiles").update({role:t.value}).eq("id",t.dataset.id);if(r.error)throw r.error;await sb.from("audit_log").insert({actor:S.user.id,action:"set role "+t.value,target:t.dataset.id});toast("Role updated");fillAdmin()}
  else if(t.dataset.up&&t.files[0]){const f=t.files[0],k=t.dataset.up;toast("Uploading…");
    if(k==="audio"){if(f.size>50*1048576)return toast("File is over 50 MB.");const old=chOf(t.dataset.b).find(c=>c.idx===+t.dataset.i),path=`${t.dataset.b}/${t.dataset.i}-${Date.now()}.mp3`;let r=await sb.storage.from("audio").upload(path,f,{contentType:f.type||"audio/mpeg"});if(r.error)throw r.error;if(old&&old.audio_path)sb.storage.from("audio").remove([old.audio_path]);r=await sb.from("chapters").update({audio_path:path}).eq("book_id",t.dataset.b).eq("idx",+t.dataset.i);if(r.error)throw r.error;await loadPublic()}
    else if(k==="cover"){const path=`${t.dataset.b}-${Date.now()}.${(f.name.split(".").pop()||"jpg").toLowerCase()}`;let r=await sb.storage.from("covers").upload(path,f,{upsert:true});if(r.error)throw r.error;r=await sb.from("books").update({cover_url:sb.storage.from("covers").getPublicUrl(path).data.publicUrl}).eq("id",t.dataset.b);if(r.error)throw r.error;await loadPublic()}
    else if(k==="full"){if(f.size>50*1048576)return toast("File is over 50 MB (free plan limit).");const bk=bookOf(t.dataset.b),path=`${t.dataset.b}/full-${Date.now()}.mp3`;let r=await sb.storage.from("audio").upload(path,f,{contentType:f.type||"audio/mpeg"});if(r.error)throw r.error;let dm=0;try{const ou=URL.createObjectURL(f);try{dm=await probeDur(ou)}finally{URL.revokeObjectURL(ou)}}catch(e){}const upd={full_audio_path:path};if(dm>0)upd.duration_min=dm;r=await sb.from("books").update(upd).eq("id",t.dataset.b);if(r.error)throw r.error;const old=[];if(bk&&bk.full_audio_path)old.push(bk.full_audio_path);const lc=chOf(t.dataset.b);if(lc.length){lc.forEach(c=>{if(c.audio_path)old.push(c.audio_path)});r=await sb.from("chapters").delete().eq("book_id",t.dataset.b);if(r.error)throw r.error}if(old.length){const rm=await sb.storage.from("audio").remove(old);if(rm.error)toast("Saved, but some old files were not removed: "+errMsg(rm.error))}await loadPublic()}
    else if(k==="qr"){const path=`payment-qr-${Date.now()}.${(f.name.split(".").pop()||"png").toLowerCase()}`;let r=await sb.storage.from("covers").upload(path,f);if(r.error)throw r.error;r=await sb.from("settings").upsert({key:"qr_path",value:path});if(r.error)throw r.error;await loadPublic()}
    toast(L("Saved"));fillAdmin()}
  }catch(err){toast(errMsg(err))}
});
document.addEventListener("submit",async e=>{
  e.preventDefault();const id=e.target.id;
  const frm=e.target;if(frm.dataset.busy==="1")return;frm.dataset.busy="1";const sbtn=frm.querySelector("button[type=submit]"),sold=sbtn&&sbtn.textContent;if(sbtn){sbtn.disabled=true;sbtn.textContent=L("Please wait…")}
  try{
  if(id==="signupForm"){
    const handle=$("#suName").value.trim(),email=$("#suEmail").value.trim(),pw=$("#suPw").value;
    LS.set("kothok.consent",JSON.stringify({marketing:$("#suMkt").checked}));
    const r=await sb.auth.signUp({email,password:pw,options:{data:{handle},emailRedirectTo:location.origin+location.pathname}});
    if(r.error){$("#suErr").textContent=errMsg(r.error);return}
    if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0){$("#suErr").textContent=L("This email already has an account. Log in instead.");return}
    if(r.data.session){closeModal();toast(L("Welcome to Kothok"));location.hash="plans";await refresh()}
    else openModal(`<h2>${L("Check your email")}</h2><p>${bn()?`আমরা <b>${esc(email)}</b> ঠিকানায় একটি নিশ্চিতকরণ লিংক পাঠিয়েছি। লিংকটি খুলুন, তারপর ফিরে এসে লগ ইন করুন। এক মিনিটের মধ্যে না এলে স্প্যাম দেখুন, তারপর একবার “আবার ইমেইল পাঠান” চাপুন।`:`We sent a confirmation link to <b>${esc(email)}</b>. Open it, then come back and log in. No email after a minute? Check spam, then press Resend once.`}</p><div class="row"><button class="primary" data-act="login">${L("Log in")}</button><button data-act="resend" data-email="${esc(email)}">${L("Resend email")}</button></div><div id="rsMsg" class="meta" role="status"></div>`);
  }else if(id==="loginForm"){
    const r=await sb.auth.signInWithPassword({email:$("#lgEmail").value.trim(),password:$("#lgPw").value});
    if(r.error){$("#lgErr").textContent=errMsg(r.error);return}
    closeModal();toast(L("Welcome back"));await refresh();
  }else if(id==="checkoutForm"){
    const r=await sb.rpc("submit_payment",{p_plan:e.target.dataset.p,p_sender:$("#ckSender").value,p_txn:$("#ckTxn").value});
    if(r.error){$("#ckErr").textContent=errMsg(r.error);return}
    closeModal();toast(L("Payment sent. Waiting for confirmation."));location.hash="account";route();
  }else if(id==="bookForm"){
    if(!isSuper())return;const title=$("#bkTitle").value.trim(),lang=/[\u0980-\u09FF]/.test(title)?"bn":"en",cf=$("#bkCover").files[0];let sid=slug(title);if(sid.startsWith("book-")||bookOf(sid))sid+="-"+Date.now().toString(36).slice(-4);
    const hue=Math.floor(Math.random()*360),sort=S.books.reduce((m,b)=>Math.max(m,b.sort||0),0)+1;let cu=null;
    if(cf){const path=`${sid}-${Date.now()}.${(cf.name.split(".").pop()||"jpg").toLowerCase()}`,u=await sb.storage.from("covers").upload(path,cf,{upsert:true});if(u.error){$("#bkErr").textContent=errMsg(u.error);return}cu=sb.storage.from("covers").getPublicUrl(path).data.publicUrl}
    const r=await sb.from("books").insert({id:sid,title,author:$("#bkAuthor").value.trim(),lang,cover_url:cu,blurb:"",color1:`hsl(${hue},55%,28%)`,color2:`hsl(${(hue+40)%360},60%,45%)`,glyph:Array.from(title).slice(0,2).join(""),sort});
    if(r.error){$("#bkErr").textContent=errMsg(r.error);return}
    await logAdmin("add book",title);await loadPublic();S.m1="catalog";S.mbook=sid;closeModal();toast("Book added. Now upload its audiobook.");fillAdmin();
  }else if(id==="detailForm"){
    if(!isSuper())return;
    const r=await sb.from("books").update({title:$("#dtTitle").value.trim(),author:$("#dtAuthor").value.trim(),duration_min:Math.round(Number($("#dtDur").value))||null}).eq("id",e.target.dataset.id);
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
    if(r.error)throw r.error;toast(L("Saved"));await refresh();
  }else if(id==="dsrForm"){
    const r=await sb.from("data_requests").insert({user_id:S.user.id,kind:$("#dsrKind").value,note:$("#dsrNote").value.trim()});
    if(r.error)throw r.error;toast(L("Request sent. We reply within 30 days."));$("#dsrNote").value="";fillAccount();
  }}catch(err){toast(errMsg(err))}finally{frm.dataset.busy="";if(sbtn&&sbtn.isConnected){sbtn.disabled=false;sbtn.textContent=sold}}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
sb.auth.onAuthStateChange(ev=>{if(ev==="PASSWORD_RECOVERY"){openModal(`<h2>${L("Set a new password")}</h2><form id="newpwForm" class="stackf">${pwField("npw",L("New password"),"new-password",'minlength="8"')}<button class="primary" type="submit">${L("Save")}</button></form>`)}});
document.addEventListener("submit",async e=>{if(e.target.id!=="newpwForm")return;e.preventDefault();const r=await sb.auth.updateUser({password:$("#npw").value});if(r.error)toast(errMsg(r.error));else{closeModal();toast(L("Password changed"))}});

(async function init(){
  await Promise.all([loadPublic().catch(e=>{console.error(e);S.loadErr=true}),loadUser().catch(e=>console.error(e))]);
  S.ready=true;renderNav();await route();backfillDurations();
})();

document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-act=pmenu]"))return;document.querySelectorAll(".pmenu:not([hidden])").forEach(m=>{m.hidden=true;const b=m.parentNode.querySelector("[data-act=pmenu]");if(b)b.setAttribute("aria-expanded","false")})});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".pmenu:not([hidden])").forEach(m=>m.hidden=true)});

/* logo always goes home (also scrolls up when already there) */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a.brand");if(!a)return;e.preventDefault();window.scrollTo({top:0});if((location.hash.slice(1)||"home")!=="home")location.hash="home"});

document.addEventListener("change",e=>{if(e.target.id==="bkCover"){const t=$("#bkTick");if(t)t.hidden=!e.target.files.length}});
