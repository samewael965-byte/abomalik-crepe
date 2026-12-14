/* ===== الإعدادات: غيّر الأرقام دي بس ===== */
const CONFIG={
  SERVICE:2,          // خدمة كل فاتورة بالجنيه
  COUPONS_NEEDED:10,  // عدد الكوبونات المطلوبة للخصم
  DISCOUNT:20,        // قيمة الخصم بالجنيه لما تجمع الكوبونات
  WHATSAPP:'201125254120', // رقم الواتساب لاستقبال الطلبات
  SHEET_URL:'https://script.google.com/macros/s/AKfycbw4bkbKaxE_GwizjKQws7lSwneFqPOcQutsPoBHtlHaB37HJoIJTBdEC8P_zHkdLw/exec' // لينك Google Apps Script (الرقم السري بيتراجع من هناك)
};

/* ===== المنيو: الاسم|سعر كل مقاس بالترتيب (0 = مش متاح) ===== */
const MENU=[
{n:'🌯 كريب',l:['M','L','RM','RL'],d:`بانيه|35|60|90|120
استربس|60|90|120|140
شيش|70|90|120|140
شيش/استربس|70|90|120|140
شيش/بانيه|70|90|120|140
استربس/بانيه|70|90|120|140
كوكتيل فراخ|70|90|120|140
كوكتيل لحم|70|100|130|150
فاهيتا|70|100|130|150
كفتة|60|90|120|140
برجر|60|90|120|140
سوسيس|60|90|120|140
سجق|60|90|120|140
شاورما لحم|90|110|130|150
شاورما فراخ|90|110|130|150
بطاطس|35|60|80|100
بطاطس/بانيه|50|80|120|140
بطاطس/استربس|70|90|120|140
بطاطس/شيش|80|100|120|140
بطاطس/سجق|70|90|120|140
بطاطس/سوسيس|70|90|120|140
بطاطس/كفتة|70|90|120|140
جبنه ميكس|40|60|0|0
استربس/سوسيس|80|100|130|150
استربس/برجر|80|100|130|150
استربس/كفتة|80|100|130|150
استربس/سجق|80|100|130|150
بانيه/سوسيس|70|90|120|140
ميكس مالك|80|100|130|150
ميكس العتاوله|120|150|170|200`},
{n:'🍕 بيتزا كريب',l:['M','L'],d:`بانيه|150|170
استربس|200|230
شيش|200|230
كوكتيل فراخ|210|240
كوكتيل لحم|210|240
جمبري|220|260
ميكس مالك|200|230`},
{n:'🍫 كريب الحلو',l:['M','L'],d:`كريب شوكلاته|30|50
كريب سوس شوكلاته|35|55
كريب شوكلاته فواكه|50|70`},
{n:'🍟 المقبلات',l:['M','L'],d:`باكيت بطاطس|15|30
باكيت بطاطس شيدر|40|60
باكيت بطاطس + هالبينو + شيدر|40|60`},
{n:'🧀 إضافات',l:['M','L'],d:`كاتشب|10|0
شطة|10|0
فلفل هالبينو|10|0
شيدر|10|0
جبنه جريل|10|20`}
];

const $=s=>document.querySelector(s);
const sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const ld=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
let cart={},coupons=+ld('abuMalekCp')||0,useC=true;
$('#svcT').textContent=CONFIG.SERVICE;

/* ---- المنيو ---- */
const tabs=$('#tabs'),menu=$('#menu');
MENU.forEach((c,ci)=>{
  const t=document.createElement('b');t.textContent=c.n;t.onclick=()=>show(ci);tabs.append(t);
});
function show(ci){
  [...tabs.children].forEach((t,i)=>t.classList.toggle('on',i==ci));
  const c=MENU[ci];menu.innerHTML='';
  c.d.split('\n').forEach(r=>{
    const p=r.split('|'),n=p[0],box=document.createElement('div');
    box.className='it';box.innerHTML=`<h3>${n}</h3><div class="op"></div>`;
    p.slice(1).forEach((v,i)=>{
      if(+v>0){const b=document.createElement('button');
        b.innerHTML=`${c.l[i]} <span>${v} ج</span>`;
        b.onclick=e=>add(n,c.l[i],+v,e);box.lastChild.append(b)}
    });
    menu.append(box);
  });
}
show(0);

/* ---- السلة ---- */
function add(n,l,p,e){
  const k=n+'|'+l;cart[k]=cart[k]||{n,l,p,q:0};cart[k].q++;
  const f=document.createElement('div');f.className='fly';f.textContent='🌯';
  const r=e.target.getBoundingClientRect(),c=$('#cp').getBoundingClientRect();
  f.style.left=r.left+'px';f.style.top=r.top+'px';document.body.append(f);
  f.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${c.left+c.width/2-r.left}px,${c.top-r.top}px) scale(.4)`,opacity:.2}],{duration:800,easing:'cubic-bezier(.5,0,.8,.4)'}).onfinish=()=>{f.remove();upd();$('#cp').classList.remove('sq');void $('#cp').offsetWidth;$('#cp').classList.add('sq')};
}
const sub=()=>Object.values(cart).reduce((a,x)=>a+x.p*x.q,0);
const qty=()=>Object.values(cart).reduce((a,x)=>a+x.q,0);
function upd(){
  $('#cnt').textContent=qty();$('#cs').textContent=sub()+' ج';
  const need=CONFIG.COUPONS_NEEDED,can=coupons>=need;
  $('#cpn').innerHTML=can?`🎁 معاك ${coupons} كوبون، خصم ${CONFIG.DISCOUNT} جنيه على طلبك الجاي!`:`🎟️ كل طلب = كوبون. اجمع ${need} كوبونات واحصل على خصم ${CONFIG.DISCOUNT} جنيه. كوبوناتك: ${coupons}/${need}`;
  const ls=$('#ls');ls.innerHTML='';
  const ks=Object.keys(cart);
  if(!ks.length)ls.innerHTML='<p style="color:var(--mut);padding:14px 0">السلة فاضية</p>';
  ks.forEach(k=>{const x=cart[k],d=document.createElement('div');d.className='ln';
    d.innerHTML=`<div>${x.n}<br><small>${x.l} · ${x.p} ج</small></div><div class="q"><button>−</button><b>${x.q}</b><button>+</button></div><b>${x.p*x.q}</b>`;
    const b=d.querySelectorAll('button');
    b[0].onclick=()=>{if(--x.q<=0)delete cart[k];upd()};
    b[1].onclick=()=>{x.q++;upd()};ls.append(d)});
  const disc=can&&useC&&ks.length?CONFIG.DISCOUNT:0;
  const tot=Math.max(0,sub()+(ks.length?CONFIG.SERVICE:0)-disc);
  $('#sm').innerHTML=`<div class="row"><span>المجموع</span><b>${sub()} ج</b></div>
  <div class="row"><span>خدمة</span><b>${ks.length?CONFIG.SERVICE:0} ج</b></div>
  <div class="pg"><i style="width:${Math.min(100,coupons/need*100)}%"></i></div>
  <div class="row"><span>🎟️ كوبوناتك ${coupons}/${need}</span>${can?`<label><input type="checkbox" id="uc" ${useC?'checked':''}> استخدم الخصم (−${CONFIG.DISCOUNT})</label>`:'<span></span>'}</div>
  <div class="row tot"><span>الإجمالي</span><span>${tot} ج</span></div>`;
  const uc=$('#uc');if(uc)uc.onchange=()=>{useC=uc.checked;upd()};
  upd.tot=tot;upd.disc=disc;
}
$('#cp').onclick=()=>{$('#mv').style.display='';$('#done').style.display='none';upd();$('#dr').classList.add('on')};
$('#cl').onclick=()=>$('#dr').classList.remove('on');
$('#dr').onclick=e=>{if(e.target.id=='dr')$('#dr').classList.remove('on')};

/* تسجيل الطلب تلقائي في Google Sheets */
function post(o){
  return fetch(CONFIG.SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify(o),keepalive:true});
}
function flush(){
  if(!CONFIG.SHEET_URL)return;
  let q=JSON.parse(ld('abuPend')||'[]');if(!q.length)return;
  sv('abuPend','[]');
  q.forEach(o=>post(o).catch(()=>{const r=JSON.parse(ld('abuPend')||'[]');r.push(o);sv('abuPend',JSON.stringify(r))}));
}
function report(o){
  if(!CONFIG.SHEET_URL)return;
  post(o).catch(()=>{const r=JSON.parse(ld('abuPend')||'[]');r.push(o);sv('abuPend',JSON.stringify(r))});
}
flush();
function copyTxt(t,btn){
  const ok=()=>{if(btn){const o=btn.textContent;btn.textContent='تم النسخ ✓';setTimeout(()=>btn.textContent=o,1500)}};
  const fb=()=>{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove();ok()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
}
$('#sd').onclick=()=>{
  if(!qty())return;upd();
  let m='*طلب جديد - كريب أبو مالك*\n';
  Object.values(cart).forEach(x=>m+=`• ${x.n} (${x.l}) × ${x.q} = ${x.p*x.q} ج\n`);
  m+=`\nالمجموع: ${sub()} ج\nخدمة: ${CONFIG.SERVICE} ج\n`;
  if(upd.disc)m+=`خصم كوبونات: -${upd.disc} ج\n`;
  m+=`*الإجمالي: ${upd.tot} ج*\n\nالاسم: ${$('#nm').value}\nالعنوان: ${$('#ad').value}`;
  if(upd.disc)coupons-=CONFIG.COUPONS_NEEDED;
  coupons++;sv('abuMalekCp',coupons);
  const ob={id:Date.now()+'-'+Math.random().toString(36).slice(2,7),t:Date.now(),a:upd.tot,n:$('#nm').value,ad:$('#ad').value,x:m};
  report(ob);
  $('#wa').href='https://wa.me/'+CONFIG.WHATSAPP+'?text='+encodeURIComponent(m);
  $('#msg').value=m;
  $('#mv').style.display='none';$('#done').style.display='block';
  cart={};upd();
};
$('#cpy').onclick=e=>copyTxt($('#msg').value,e.target);
$('#callb').onclick=()=>$('#pm').classList.add('on');
$('#nums').onclick=e=>{e.preventDefault();$('#pm').classList.add('on')};
$('#pc').onclick=()=>$('#pm').classList.remove('on');
$('#pm').onclick=e=>{if(e.target.id=='pm')$('#pm').classList.remove('on')};
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>copyTxt(b.dataset.c,b));
upd();

/* ---- السلايدر ---- */
const S=[...document.querySelectorAll('.s')],D=[...document.querySelectorAll('.ds i')];
let cur=0,tm;
function go(n,d){
  n=(n+S.length)%S.length;if(n==cur)return;
  const o=S[cur];o.classList.remove('on');o.classList.add('out');
  setTimeout(()=>o.classList.remove('out'),700);
  S[n].style.transition='none';S[n].style.transform=`translateX(${d>0?'-100%':'100%'})`;
  void S[n].offsetWidth;S[n].style.transition='';S[n].style.transform='';
  if(d>0)o.style.transform='translateX(100%)';
  S[n].classList.add('on');
  D[cur].classList.remove('on');D[n].classList.add('on');cur=n;auto();
}
function auto(){clearInterval(tm);tm=setInterval(()=>go(cur+1,-1),4500)}
$('#nx').onclick=()=>go(cur+1,-1);$('#pv').onclick=()=>go(cur-1,1);
D.forEach((x,i)=>x.onclick=()=>go(i,i<cur?1:-1));
let tx=0;const h=$('#hero');
h.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
h.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>40)go(cur+(dx<0?1:-1),dx<0?-1:1)});
document.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')go(cur+1,-1);if(e.key=='ArrowRight')go(cur-1,1)});
document.addEventListener('visibilitychange',()=>document.hidden?clearInterval(tm):auto());
auto();

/* ===== غرفة المدير (سرية): اضغط على اللوجو 5 مرات ===== */
let mrows=[],mkey='',mvd=new Date(),mtg={},taps=0,tapT;
mvd.setDate(1);try{mtg=JSON.parse(ld('abuMalekTargets'))||{}}catch(e){}
const mk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const fm=n=>Number(n).toLocaleString('en');
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const mflash=(t,c)=>{const e=$('#mmsg');e.textContent=t;e.style.color=c||'var(--mut)'};
$('#logo').onclick=()=>{taps++;clearTimeout(tapT);tapT=setTimeout(()=>taps=0,2500);if(taps>=5){taps=0;$('#mg').classList.add('on');$('#mpin').focus()}};
function mClose(){$('#mg').classList.remove('on');mkey='';mrows=[];$('#mpin').value='';mflash('');$('#mapp').style.display='none';$('#mgate').style.display='block'}
$('#mx1').onclick=mClose;$('#mx2').onclick=mClose;

async function mFetch(k){
  if(!CONFIG.SHEET_URL)throw new Error('cfg');
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
  let r;
  try{
    r=await fetch(CONFIG.SHEET_URL+'?key='+encodeURIComponent(k)+'&_='+Date.now(),{signal:ctl.signal});
  }catch(e){throw new Error('net')}
  finally{clearTimeout(to)}
  let j;
  try{j=await r.json()}catch(e){throw new Error('bad')}
  if(!j.ok)throw new Error('key');
  return j.rows||[];
}
async function mEnter(k){
  if(!k)return mflash('اكتب الرقم السري','#ff8a80');
  mflash('جاري التحقق...');
  try{
    mrows=await mFetch(k);mkey=k;
    $('#mgate').style.display='none';$('#mapp').style.display='block';mdraw();
    $('#msrc').textContent='مصدر البيانات: كل الطلبات من كل الزباين';
    mflash('');
  }catch(e){
    const M={
      key:'الرقم السري غلط',
      net:'مفيش اتصال بالإنترنت أو اللينك غلط',
      bad:'الـ Apps Script مش منشور صح. تأكد إن الوصول Anyone وانشر نسخة جديدة',
      cfg:'SHEET_URL فاضي في الإعدادات'
    };
    mflash(M[e.message]||'حصل خطأ غير متوقع','#ff8a80');
  }
}
$('#mgo').onclick=()=>mEnter($('#mpin').value);
$('#mpin').addEventListener('keydown',e=>{if(e.key=='Enter')mEnter($('#mpin').value)});
$('#mrf').onclick=async()=>{try{mrows=await mFetch(mkey);mdraw();$('#mds').textContent='اتحدّث ✓'}catch(e){$('#mds').textContent='معرفتش أحدّث'}};
function mT(){return mtg[mk(mvd)]||{o:300,r:30000}}
function mbar(p,s,v,t,u){
  const pc=t>0?Math.min(100,v/t*100):0;
  $(p).firstChild.style.width=pc+'%';$(p).classList.toggle('ok',pc>=100);
  $(s).textContent=`${fm(v)} من ${fm(t)} ${u} (${Math.round(pc)}%)`;
}
function mdraw(){
  const k=mk(mvd),T=mT();
  const list=mrows.filter(r=>mk(new Date(r.t))==k);
  const n=list.length,sum=list.reduce((a,r)=>a+Number(r.a),0);
  $('#mmt').textContent=MN[mvd.getMonth()]+' '+mvd.getFullYear();
  $('#mco').textContent=fm(n);$('#mre').textContent=fm(sum)+' ج';
  $('#mto').value=T.o;$('#mtr').value=T.r;
  mbar('#mp1','#ms1',n,T.o,'طلب');mbar('#mp2','#ms2',sum,T.r,'ج');
  const now=new Date();let m='';
  if(n>=T.o&&sum>=T.r)m='🎉 حققت التارجت بتاع الشهر!';
  else if(mk(now)==k){
    const dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),left=dim-now.getDate()+1;
    m=`باقي ${left} يوم، محتاج حوالي ${Math.ceil(Math.max(0,T.o-n)/left)} طلب في اليوم عشان توصل للتارجت.`;
  }
  $('#mds').textContent=m;
  const L=$('#mls');L.innerHTML='';
  if(!list.length)L.innerHTML='<div class="k" style="padding:8px 0">مفيش طلبات في الشهر ده</div>';
  list.slice().reverse().slice(0,50).forEach(r=>{
    const d=new Date(r.t),row=document.createElement('div');row.className='ml';
    const h=document.createElement('div');h.className='h';
    const a=document.createElement('span'),b=document.createElement('b');
    a.textContent=`${d.getDate()}/${d.getMonth()+1} · ${d.toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})}${r.n?' · '+r.n:''}`;
    b.textContent=fm(r.a)+' ج';h.append(a,b);
    const p=document.createElement('pre');p.textContent=r.x||'';
    row.append(h,p);row.onclick=()=>row.classList.toggle('o');L.append(row);
  });
}
$('#mpv').onclick=()=>{mvd.setMonth(mvd.getMonth()-1);mdraw()};
$('#mnx').onclick=()=>{mvd.setMonth(mvd.getMonth()+1);mdraw()};
['#mto','#mtr'].forEach(id=>$(id).onchange=()=>{
  mtg[mk(mvd)]={o:+$('#mto').value||0,r:+$('#mtr').value||0};sv('abuMalekTargets',JSON.stringify(mtg));mdraw()});


/* ===== تثبيت التطبيق بضغطة ===== */
let dp=null;
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ib=$('#instb');
if(!isApp())ib.style.display='';
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e});
window.addEventListener('appinstalled',()=>{ib.style.display='none';dp=null});
ib.onclick=()=>{
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const A='<div style="margin-bottom:14px"><b style="color:var(--or)">🤖 أندرويد (Chrome)</b><br>١) افتح الموقع في <b>Chrome</b>.<br>٢) اضغط على <b>⋮</b> (التلات نقط) فوق.<br>٣) اختار <b>Install app</b> أو <b>Add to Home screen</b> (تثبيت التطبيق).<br>٤) اضغط <b>Install</b> (تثبيت).</div>';
  const I='<div style="margin-bottom:14px"><b style="color:var(--or)">🍎 أيفون (Safari)</b><br>١) افتح الموقع في <b>Safari</b>.<br>٢) اضغط زر المشاركة <b>⬆️</b> اللي تحت.<br>٣) اختار <b>Add to Home Screen</b> (إضافة إلى الشاشة الرئيسية).<br>٤) اضغط <b>Add</b> (إضافة).</div>';
  $('#it').innerHTML=ios?I+A:A+I;
  $('#idoit').style.display=dp?'':'none';
  $('#im').classList.add('on');
};
$('#idoit').onclick=async()=>{
  if(!dp)return;
  dp.prompt();try{await dp.userChoice}catch(e){}
  dp=null;$('#im').classList.remove('on');
};
$('#ic').onclick=()=>$('#im').classList.remove('on');
$('#im').onclick=e=>{if(e.target.id=='im')$('#im').classList.remove('on')};


/* تثبيت التطبيق */
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
