'use strict';
const $=(id)=>document.getElementById(id);
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const b=(th,en)=>'<span class="th" lang="th">'+E(th)+'</span><span class="en" lang="en">'+E(en)+'</span>';
const prefix='nordic-r20-private:', storeKey=prefix+'state', dbName='NordicWinterR20Private';
const defaultState={lang:'th',checks:{},bags:{},skips:{},costs:{},lastDay:'d22'};
let state=loadState(), data=null, page='index', filter='all', timer;
function loadState(){try{return {...defaultState,...JSON.parse(localStorage.getItem(storeKey)||'{}')}}catch{return {...defaultState}}}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast('Storage unavailable / อาจไม่บันทึกสถานะ')}}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function msg(th,en){return state.lang==='th'?th:en}
function setLanguage(lang){state.lang=lang==='en'?'en':'th';document.body.dataset.lang=state.lang;document.documentElement.lang=state.lang;$('thBtn').setAttribute('aria-pressed',state.lang==='th');$('enBtn').setAttribute('aria-pressed',state.lang==='en');persist();status();if($('jump'))$('jump').options[0].textContent=msg('เลือกวันที่','Choose date');if($('cultureSearch'))$('cultureSearch').placeholder=msg('ค้นหาชื่อสถานที่','Search stories');document.querySelectorAll('[data-langtext]').forEach(o=>o.textContent=msg(o.dataset.th,o.dataset.en))}
$('thBtn').onclick=()=>setLanguage('th');$('enBtn').onclick=()=>setLanguage('en');
function status(t){if(t){$('status').textContent=t;return} $('status').textContent=(navigator.onLine?msg('ออนไลน์','Online'):msg('ออฟไลน์','Offline'))+' · '+msg('เวลาเที่ยวในท้องถิ่น CET · ไม่มีการสมมติสิทธิ์เดินทาง','Local CET travel times · no assumed ticket coverage')}
window.addEventListener('online',()=>status());window.addEventListener('offline',()=>status());
const openDB=()=>new Promise((resolve,reject)=>{const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore('private');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
async function readLocal(){try{const db=await openDB();return await new Promise((res,rej)=>{const tx=db.transaction('private','readonly'),req=tx.objectStore('private').get('data');req.onsuccess=()=>{db.close();res(req.result)};req.onerror=()=>{db.close();rej(req.error)}})}catch{return null}}
async function saveLocal(value){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction('private','readwrite');if(value)tx.objectStore('private').put(value,'data');else tx.objectStore('private').delete('data');tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>{db.close();rej(tx.error)}})}
function valid(o){return o&&typeof o==='object'&&Array.isArray(o.days)&&o.days.length===18&&o.days.every(x=>/^d\d{2}$/.test(x)&&typeof o.sections?.[x]==='string'&&Array.isArray(o.checklist?.[x]))&&o.schema==='nordic-r20-private-1'}
function safeHtml(s){
 const t=document.createElement('template');t.innerHTML=s;
 t.content.querySelectorAll('script,iframe,object,embed,link,meta,base,form[action]').forEach(x=>x.remove());
 t.content.querySelectorAll('*').forEach(x=>{for(const a of [...x.attributes]){if(a.name.startsWith('on'))x.removeAttribute(a.name);if((a.name==='href'||a.name==='src')&&!/^(https?:\/\/|#|data:image\/(jpeg|png|webp);base64,)/i.test(a.value))x.removeAttribute(a.name)}});
 return t.content;
}
const NAV=[['index','ภาพรวม','Overview','⌂'],['day','รายวัน','Days','▤'],['bags','กระเป๋า','Luggage','▣'],['checklist','เช็กลิสต์','Tickets','✓'],['more','เพิ่มเติม','More','⋯']];
const EXTRA=[['canal','19 จุดริมคลอง','19 canal landmarks'],['art','Glyptotek · 14 ช่วง','Glyptotek · 14 blocks'],['stops','Fashion · 12 จุด','Fashion · 12 stops'],['culture','เรื่องราวสถานที่','Cultural stories'],['budget','เปรียบเทียบพาส','Pass comparison'],['extras','คำนวณงบ','Cost calculator'],['audit','การชำระและการจอง','Payments & bookings'],['todo','รายการก่อนเที่ยว','Pre-trip tasks'],['review','ตรวจหลักฐาน R20','R20 evidence'],['sources','แหล่งอ้างอิง','Sources'],['scope','ขอบเขตการตรวจเดิม','Earlier audit scope'],['archive','ประวัติเก่า (ไม่ใช่แผน)','Archive (not active plan)']];
const cityTH=['สลาเอลเซอ','โอเดนเซอ','สลาเอลเซอ','สลาเอลเซอ','ออร์ฮูส','ออร์ฮูส → โคเปนเฮเกน','โคเปนเฮเกน','ฮิลเลอร็อด · ลุงบือ','โคเปนเฮเกน','สลาเอลเซอ','โคเปนเฮเกน','เรือไปออสโล','ออสโล','ออสโล → เยอเตอบอร์ย','เยอเตอบอร์ย','เฮลซิงเออร์ → โคเปนเฮเกน','โคเปนเฮเกน','สนามบิน CPH'];
function dateLabel(k){let n=+k.slice(1);return k.slice(1)+(n>=22?' DEC':' JAN')}
function city(k){let i=data.days.indexOf(k);return b(cityTH[i],data.infographicR20?.[i]?.city||'')}
function category(key){return data?.days.includes(key)?'day':key==='index'?'index':key==='bags'?'bags':key==='checklist'?'checklist':'more'}
function navBtn(item,extra=''){let [k,th,en,icon]=item;return '<button data-nav="'+k+'" class="'+extra+(category(page)===k?' nav-active':'')+'">'+(icon?'<span class="sym">'+icon+'</span>':'')+' '+b(th,en)+'</button>'}
function navs(){
 $('bottomNav').innerHTML=NAV.map(x=>navBtn(x)).join('');
 if(!data){$('sidebar').innerHTML='';return}
 $('sidebar').innerHTML='<h4>'+b('ทริป','Trip')+'</h4>'+NAV.slice(0,4).map(x=>navBtn(x)).join('')+'<h4>'+b('วันที่','Dates')+'</h4>'+data.days.map(k=>'<button class="date-btn'+(page===k?' nav-active':'')+'" data-nav="'+k+'"><span class="date-pill">'+dateLabel(k)+'</span><span class="date-city">'+city(k)+'</span></button>').join('')+'<h4>'+b('คู่มือและหลักฐาน','Guides & evidence')+'</h4>'+EXTRA.filter(x=>x[0]!=='archive').map(x=>navBtn(x)).join('');
}
function navigate(k,fromHash=false){if(!data){page='index';render();return}if(k==='day')k=data.days.includes(state.lastDay)?state.lastDay:data.days[0];if(!['index','checklist','more',...Object.keys(data.sections)].includes(k))k='index';page=k;filter='all';if(data.days.includes(k)){state.lastDay=k;persist()}if(!fromHash&&location.hash!=='#'+k)history.pushState(null,'','#'+k);render();window.scrollTo({top:0,behavior:'instant'});}
window.addEventListener('hashchange',()=>{const key=location.hash.slice(1);if(data&&(['index','checklist','more',...Object.keys(data.sections)].includes(key)))navigate(key,true)});window.addEventListener('popstate',()=>{if(data&&location.hash.slice(1)!==page)navigate(location.hash.slice(1),true)});
function dayControls(k){const i=data.days.indexOf(k);return '<div class="day-controls"><button data-nav="'+(data.days[i-1]||k)+'" '+(!i?'disabled':'')+'>‹</button><select class="dayPicker" aria-label="Choose date">'+data.days.map((j,n)=>'<option value="'+j+'" '+(j===k?'selected':'')+'>'+dateLabel(j)+' · '+E(data.infographicR20?.[n]?.city||'')+'</option>').join('')+'</select><button data-nav="'+(data.days[i+1]||k)+'" '+(i===17?'disabled':'')+'>›</button></div>'}
function checklistItem(it){const t=it.type,labels={check:['ตรวจ','Check'],buy:['ซื้อ/ชำระเมื่อยืนยัน','Buy / pay if confirmed'],do:['สิ่งที่ต้องทำ','Action'],paid:['จ่ายแล้วตามหลักฐาน','Paid per record']};let l=labels[t]||labels.do;return '<label class="check-item '+(state.checks[it.id]?'done':'')+'"><input type="checkbox" data-check="'+E(it.id)+'" '+(state.checks[it.id]?'checked':'')+'><span class="check-text"><span class="label '+E(t)+'">'+b(...l)+'</span><div>'+b(it.th,it.en)+'</div></span></label>'}
function progress(k){const items=k?data.checklist[k]:Object.values(data.checklist).flat(),n=items.filter(x=>state.checks[x.id]).length;return '<div class="progress-info"><span>'+b('ทำแล้ว','Completed')+'</span><b data-progress-count="'+(k||'all')+'">'+n+' / '+items.length+'</b></div><progress data-progress="'+(k||'all')+'" max="'+Math.max(items.length,1)+'" value="'+n+'"></progress>'}
function ticketLedger(k){const list=data.ticketLedgerR20?.[k]||[];const statuses={paid:['ชำระตาม R19','Paid per R19'],record:['พบหลักฐานเดิม / ตรวจต้นฉบับ','Recorded / verify original'],host:['เจ้าภาพจัด','Host-led'],onsite:['ซื้อหน้างาน / ตรวจราคา','Onsite / verify'],target:['เป้าหมาย / ยังไม่ยืนยัน','Target / unconfirmed'],check:['ตรวจเงื่อนไข','Check conditions']};return '<h3>'+b('สถานะตั๋วและการจอง','Ticket & booking evidence')+'</h3>'+list.map(x=>'<article class="ledger"><div class="tagrow"><span class="label '+(x.status==='paid'?'paid':x.status==='target'||x.status==='onsite'?'buy':'check')+'">'+b(...(statuses[x.status]||statuses.check))+'</span></div><b>'+E(x.name)+'</b><div class="ticket-price">'+E(x.price)+'</div><p>'+b(x.th,x.en)+'</p></article>').join('')}
function dailyChecklist(k){const list=data.checklist[k];return '<section class="daily-tasks"><div class="section-heading"><h2>'+b('Booking & Tickets Checklist','Booking & Tickets Checklist')+'</h2><small>'+dateLabel(k)+'</small></div>'+ticketLedger(k)+progress(k)+'<div class="check-list">'+(list.length?list.map(checklistItem).join(''):'<p>'+b('ไม่มีรายการเพิ่มที่ยืนยันแล้ว','No additional confirmed actions')+'</p>')+'</div></section>'}
function refreshProgress(){document.querySelectorAll('[data-progress]').forEach(p=>{let k=p.dataset.progress,items=k==='all'?Object.values(data.checklist).flat():data.checklist[k];p.value=items.filter(x=>state.checks[x.id]).length;let n=document.querySelector('[data-progress-count="'+k+'"]');if(n)n.textContent=p.value+' / '+items.length})}
function home(){let done=Object.values(data.checklist).flat().filter(x=>state.checks[x.id]).length;
 return '<div class="hero"><div class="sub">Denmark · Norway · Sweden</div><h1>Nordic Winter<br>Travel Companion</h1><p>'+b('แผนเดินทาง 4 คน • 18 วัน • ใช้ R20 ฉบับตรวจแก้','Four travellers · 18 days · R20 reconciled plan')+'</p><div class="route">Slagelse · Aarhus · København · Oslo · Göteborg · Helsingør</div></div><div class="summary-grid"><div class="summary-card"><strong>18</strong><small>'+b('วัน','Dates')+'</small></div><div class="summary-card"><strong>8</strong><small>'+b('กระเป๋า 4+4','Bags 4+4')+'</small></div><div class="summary-card"><strong>'+done+'/'+Object.values(data.checklist).flat().length+'</strong><small>'+b('เช็กลิสต์เสร็จ','Tasks completed')+'</small></div></div><div class="section-heading"><h2>'+b('แผนการเดินทาง','Itinerary')+'</h2><button data-nav="'+state.lastDay+'" class="primary">'+b('เปิดวันล่าสุด','Open last day')+'</button></div><p class="muted">'+b('เวลาเป็นแผนเป้าหมายที่อนุมัติหรือข้อมูลจากตั๋วเดิม ไม่ใช่การยืนยันว่าจองทุกกิจกรรมแล้ว','Times are approved targets or recorded ticket times, not confirmation that every activity is booked.')+'</p><div class="overview-list">'+data.infographicR20.map((x,i)=>'<article><small>'+E(x.date)+'</small><h3>'+city(data.days[i])+'</h3>'+(x.note?'<p>'+E(x.note)+'</p>':'')+'<ul>'+x.visits.map(a=>'<li><time>'+E(a.time)+'</time> '+E(a.place)+'</li>').join('')+'</ul><button data-nav="'+data.days[i]+'">'+b('ดูรายละเอียด','Open day')+' ›</button></article>').join('')+'</div><p>'+b('* เป้าหมายรอบ/ตั๋ว ยังต้องยืนยันก่อนซื้อ','* Target slot or ticket still to be secured')+'</p>'}
function more(){return '<h2>'+b('คู่มือและเครื่องมือ','Guides & tools')+'</h2><div class="overview-list">'+EXTRA.map(([k,th,en])=>'<article><h3>'+b(th,en)+'</h3><button data-nav="'+k+'">'+b('เปิด','Open')+' ›</button></article>').join('')+'</div><button id="openFile">'+b('นำเข้า / สำรองข้อมูล','Import / backup')+'</button>'}
function noData(){return '<div class="hero"><div class="sub">22 DEC 2026 – 08 JAN 2027</div><h1>Nordic Winter<br>Travel Companion</h1><p>'+b('ตัวแอปสาธารณะไม่บรรจุข้อมูลทริปส่วนตัวของครอบครัว นำเข้าไฟล์ PRIVATE R20 เพื่อเปิดแผนทั้งหมด','This public app shell contains no private family itinerary. Import the PRIVATE R20 file to open the complete trip.')+'</p></div><button id="startImport" class="primary">'+b('นำเข้า R20 JSON','Import R20 JSON')+'</button>'}
function classify(a){
 const heading=(a.querySelector('time')?.textContent||'')+' '+(a.querySelector('h3')?.textContent||'');
 const mainText=[...a.querySelectorAll(':scope > p .en')].map(x=>x.textContent).join(' ');
 if(/BACKUP ONLY|backup only/i.test(heading))return 'backup';
 if(/Open Sky \(if open\)|Via Vai|Karla, Dantes Plads/i.test(heading)||/is an optional dinner venue/i.test(mainText))return 'optional';
 return 'plan';
}
function enhanceCards(){
 document.querySelectorAll('article[data-event-id]').forEach(a=>{const kind=classify(a);a.dataset.kind=kind;const id=a.dataset.eventId;
 let tag=kind==='backup'?b('แผนสำรอง','BACKUP'):kind==='optional'?b('เสริม / เงื่อนไข','OPTIONAL / conditional'):b('แผนหลัก / เป้าหมาย','MAIN / planned');
 const row=document.createElement('div');row.className='tagrow';row.innerHTML='<span class="label '+kind+'">'+tag+'</span>';
 if(kind!=='plan'){a.classList.add(kind+'-card');let bt=document.createElement('button');bt.dataset.skip=id;bt.innerHTML=state.skips[id]?b('คืนกิจกรรม','Restore'):b('ข้ามถ้าช้า','Skip if late');row.append(bt);if(state.skips[id])a.classList.add('skipped')}
 a.prepend(row);
 // original copy controls and map links. Imported inline handlers are stripped.
 a.querySelectorAll('button').forEach(btn=>{if(!btn.dataset.skip&&(/copy|คัดลอก|⧉/i.test(btn.textContent))){btn.dataset.copy='1';btn.innerHTML=b('คัดลอกชื่อ','Copy name')}})
 a.querySelectorAll('a').forEach(l=>{if(/^Map\s*↗?$/i.test(l.textContent.trim()))l.innerHTML=b('แผนที่ ↗','Map ↗')})
 });
 document.querySelectorAll('#canal article').forEach(a=>a.querySelectorAll('button').forEach(btn=>btn.dataset.copy='1'));
}
function skipGuide(k){return '<div class="skip-tip"><b>'+b('MAIN / OPTIONAL / BACKUP · เมื่อล่าช้า','MAIN / OPTIONAL / BACKUP · if running late')+'</b><p>'+b('รักษาเที่ยวรถที่มีตั๋วและเวลาที่อนุมัติแล้วก่อน ตัด OPTIONAL หรือ BACKUP ที่ไม่จำเป็นก่อน ไม่ถือว่าป้าย MAIN คือการจอง หากจำเป็นต้องตัดกิจกรรมหลักให้ตัดสินใจจากผลกระทบจริง','Protect purchased transport and approved visit times. Drop optional or unnecessary backup stops first. MAIN does not mean booked. If a main visit must change, decide using real consequences.')+'</p></div><div class="chips">'+[['all','ทั้งหมด','All'],['plan','หลัก / เป้าหมาย','Main / planned'],['optional','เสริม','Optional'],['backup','สำรอง','Backup']].map(([v,th,en])=>'<button data-filter="'+v+'" class="'+(v===filter?'nav-active':'')+'">'+b(th,en)+'</button>').join('')+'</div>'}
function calc(){
 const inputs=[...document.querySelectorAll('#extras input')];if(!$('total'))return;
 let sum=Number(data.budgetBase?.items?.reduce?.((a,b)=>a+Number(b.amount),0))||5613;
 // R19 baseline is canonical (DKK 5,613); user-inserted costs are group totals.
 sum=5613;
 inputs.forEach((o,i)=>{if(o.type==='checkbox'){if(o.checked)sum+=Number(o.value)||0}else sum+=Math.max(0,Number(o.value)||0);state.costs[i]=o.type==='checkbox'?o.checked:o.value});
 $('total').textContent=sum.toLocaleString('en-US',{maximumFractionDigits:2})+' DKK';if($('avg'))$('avg').textContent=(sum/4).toFixed(2);persist();
}
function render(){
 navs();setLanguage(state.lang);$('toolbar').innerHTML=data?'<div class="toolbar"><div class="grow"><select id="jump" aria-label="Jump to date"><option value="">'+msg('เลือกวันที่','Choose date')+'</option>'+data.days.map((k,i)=>'<option value="'+k+'">'+dateLabel(k)+' · '+E(data.infographicR20[i].city)+'</option>').join('')+'</select></div><button data-nav="bags">'+b('กระเป๋า','Luggage')+'</button><button data-nav="checklist">'+b('เช็กลิสต์','Checklist')+'</button><button data-nav="more">'+b('เพิ่มเติม','More')+'</button></div>':'';
 let p=$('page');p.innerHTML='';
 if(!data){p.innerHTML=noData();$('filePanel').open=true;return;}
 if(page==='index'){p.innerHTML=home();return}
 if(page==='more'){p.innerHTML=more();return}
 if(page==='checklist'){p.innerHTML='<h2>'+b('Booking & Tickets Checklist','Booking & Tickets Checklist')+'</h2>'+progress(null)+data.days.map(k=>'<details class="daily-box"><summary>'+dateLabel(k)+' · '+city(k)+'</summary>'+dailyChecklist(k)+'</details>').join('');return}
 if(data.days.includes(page)){
 p.innerHTML=dayControls(page)+skipGuide(page);
 p.append(safeHtml(data.sections[page]));p.insertAdjacentHTML('beforeend',dailyChecklist(page)+dayControls(page));enhanceCards();return;
 }
 if(data.sections[page]){p.append(safeHtml(data.sections[page]));enhanceCards();
 if(page==='bags'){p.querySelectorAll('.lj-task').forEach(o=>{const v=!!state.bags[o.dataset.key];o.setAttribute('aria-pressed',v);o.dataset.done=v?'1':'0'})}
 if(page==='extras'){p.querySelectorAll('input').forEach((o,i)=>{if(o.type==='checkbox')o.checked=!!state.costs[i];else o.value=state.costs[i]??''});calc()}
 if(page==='culture'){let s=document.createElement('input');s.className='search-input';s.id='cultureSearch';s.type='search';s.placeholder=msg('ค้นหาชื่อสถานที่','Search stories');p.prepend(s)}
 }
}
function copyName(btn){
 let a=btn.closest('article');if(!a)return;
 let name=(a.querySelector('h3,b')?.innerText||'').trim();if(!name)return;
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(name).then(()=>toast(msg('คัดลอกแล้ว: ','Copied: ')+name)).catch(()=>fallbackCopy(name));else fallbackCopy(name);
}
function fallbackCopy(name){let t=document.createElement('textarea');t.value=name;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.focus();t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();if(ok)toast(msg('คัดลอกแล้ว: ','Copied: ')+name);else prompt(msg('คัดลอกชื่อ','Copy name'),name)}
document.addEventListener('click',ev=>{
 let btn=ev.target.closest('button');
 if(btn?.dataset.nav){navigate(btn.dataset.nav);return}
 if(btn?.dataset.copy){copyName(btn);return}
 if(btn?.dataset.skip){const id=btn.dataset.skip;state.skips[id]=!state.skips[id];persist();btn.closest('article').classList.toggle('skipped',state.skips[id]);btn.innerHTML=state.skips[id]?b('คืนกิจกรรม','Restore'):b('ข้ามถ้าช้า','Skip if late');return}
 if(btn?.dataset.filter){filter=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(o=>o.classList.toggle('nav-active',o.dataset.filter===filter));document.querySelectorAll('article[data-kind]').forEach(a=>a.classList.toggle('hidden',filter!=='all'&&a.dataset.kind!==filter));return}
 if(btn?.classList.contains('lj-task')){const k=btn.dataset.key;state.bags[k]=!state.bags[k];btn.setAttribute('aria-pressed',!!state.bags[k]);btn.dataset.done=state.bags[k]?'1':'0';persist();return}
 if(btn?.id==='openFile'||btn?.id==='startImport'){$('filePanel').open=true;$('filePanel').scrollIntoView({behavior:'smooth'});return}
 const link=ev.target.closest('a[href^="#"]');if(link){const key=link.getAttribute('href').slice(1);if(data&&(['index','checklist','more',...Object.keys(data.sections)].includes(key))){ev.preventDefault();navigate(key)}else {const target=document.getElementById(key);if(target){ev.preventDefault();target.scrollIntoView({behavior:'smooth'})}}}
});
document.addEventListener('change',ev=>{
 const x=ev.target;
 if(x.classList.contains('dayPicker')||x.id==='jump'){if(x.value)navigate(x.value)}
 if(x.dataset.check){state.checks[x.dataset.check]=x.checked;x.closest('.check-item').classList.toggle('done',x.checked);persist();refreshProgress()}
});
document.addEventListener('input',ev=>{if(ev.target.closest('#extras')&&ev.target.matches('input'))calc();if(ev.target.id==='cultureSearch'){const q=ev.target.value.trim().toLowerCase();document.querySelectorAll('#culture article').forEach(a=>a.classList.toggle('hidden',!a.textContent.toLowerCase().includes(q)))}})
$('importFile').addEventListener('change',async ev=>{
 const f=ev.target.files[0];if(!f)return;
 try{const raw=JSON.parse(await f.text());let obj=raw.data||raw;if(!valid(obj))throw Error('R20 PRIVATE JSON required');data=obj;
 if(raw.progress&&typeof raw.progress==='object'){state={...defaultState,...raw.progress,lang:state.lang};persist()}
 try{await saveLocal(obj);$('storageStatus').innerHTML=b('บันทึกข้อมูลในเครื่องแล้ว','Private data saved locally')}catch{$('storageStatus').innerHTML=b('เปิดข้อมูลได้ แต่ไม่สามารถเก็บถาวรในเบราว์เซอร์นี้','Data loaded, but this browser cannot persist it')}
 $('filePanel').open=false;navigate('index');toast(msg('นำเข้า R20 สำเร็จ','R20 imported'));
 }catch(e){toast(msg('เปิดไฟล์ไม่ได้: ','Import failed: ')+e.message)}
 ev.target.value='';
});
$('exportBtn').onclick=()=>{if(!data){toast(msg('ยังไม่มีข้อมูล','No data loaded'));return}const blob=new Blob([JSON.stringify({data,progress:state},null,2)],{type:'application/json'});let a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='Nordic_PRIVATE_R20_Backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
$('clearBtn').onclick=async()=>{if(!confirm(msg('ล้างข้อมูลที่นำเข้าและสถานะในเบราว์เซอร์นี้? ไฟล์ต้นฉบับจะไม่ถูกลบ','Clear imported data and progress on this browser? Your original file is not deleted.')))return;try{await saveLocal(null)}catch{}try{localStorage.removeItem(storeKey)}catch{}state={...defaultState,lang:state.lang,checks:{},bags:{},skips:{},costs:{}};const embedded=$('embedded');data=embedded?JSON.parse(embedded.textContent):null;navigate('index')};
async function start(){
 setLanguage(state.lang);let embedded=$('embedded');if(embedded){try{const obj=JSON.parse(embedded.textContent);if(valid(obj))data=obj}catch{}}
 let saved=await readLocal();if(valid(saved))data=saved;
 if(data){$('storageStatus').innerHTML=b('ไฟล์พร้อมใช้งานในเครื่อง','Private file ready on this device');navigate(location.hash.slice(1)||'index',true)}else{render();$('filePanel').open=true}
 if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){if('serviceWorker' in navigator && document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js').catch(()=>{})}
}
start();
