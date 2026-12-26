'use strict';
const $=(id)=>document.getElementById(id);
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const b=(th,en)=>'<span class="th" lang="th">'+E(th)+'</span><span class="en" lang="en">'+E(en)+'</span>';
const prefix='nordic-r20-private:', storeKey=prefix+'state', dbName='NordicWinterR20Private';
const defaultState={lang:'th',checks:{},bags:{},skips:{},costs:{},visits:{},lastDay:'d26'};
let state=loadState(), data=null, page='index', filter='all', timer;
function loadState(){try{return {...defaultState,...JSON.parse(localStorage.getItem(storeKey)||'{}')}}catch{return {...defaultState}}}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{toast('Storage unavailable / อาจไม่บันทึกสถานะ')}}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function msg(th,en){return state.lang==='th'?th:en}
function setLanguage(lang){state.lang=lang==='en'?'en':'th';document.body.dataset.lang=state.lang;document.documentElement.lang=state.lang;$('thBtn').setAttribute('aria-pressed',state.lang==='th');$('enBtn').setAttribute('aria-pressed',state.lang==='en');persist();status();if(data&&document.querySelector('.dayPicker'))document.querySelectorAll('.dayPicker option').forEach(o=>o.textContent=familyDate(o.value,state.lang)+' · '+localCity(o.value,state.lang));if($('jump'))$('jump').options[0].textContent=msg('เลือกวันที่','Choose date');if($('cultureSearch'))$('cultureSearch').placeholder=msg('ค้นหาชื่อสถานที่','Search stories');if($('guideLocalSearch'))$('guideLocalSearch').placeholder=msg('ค้นหาสถานที่หรือเรื่องที่อยากอ่าน','Search places or topics');if($('sourceFilter'))$('sourceFilter').placeholder=msg('ค้นหาแหล่งอ้างอิง','Search sources');if($('globalSearch'))$('globalSearch').placeholder=msg('ไทย · English · Deutsch','Thai · English · Deutsch');document.querySelectorAll('[data-langtext]').forEach(o=>o.textContent=msg(o.dataset.th,o.dataset.en))}
$('thBtn').onclick=()=>setLanguage('th');$('enBtn').onclick=()=>setLanguage('en');
function status(t){if(t){$('status').textContent=t;return} $('status').textContent=(navigator.onLine?msg('ออนไลน์','Online'):msg('ออฟไลน์','Offline'))+' · '+msg('เวลาเที่ยวในท้องถิ่น CET · ไม่มีการสมมติสิทธิ์เดินทาง','Local CET travel times · no assumed ticket coverage')}
window.addEventListener('online',()=>status());window.addEventListener('offline',()=>status());
const openDB=()=>new Promise((resolve,reject)=>{const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore('private');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
async function readLocal(){try{const db=await openDB();return await new Promise((res,rej)=>{const tx=db.transaction('private','readonly'),req=tx.objectStore('private').get('data');req.onsuccess=()=>{db.close();res(req.result)};req.onerror=()=>{db.close();rej(req.error)}})}catch{return null}}
async function saveLocal(value){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction('private','readwrite');if(value)tx.objectStore('private').put(value,'data');else tx.objectStore('private').delete('data');tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>{db.close();rej(tx.error)}})}
function valid(o){return o&&typeof o==='object'&&Array.isArray(o.days)&&[14,18].includes(o.days.length)&&o.days.every(x=>/^d\d{2}$/.test(x)&&typeof o.sections?.[x]==='string'&&Array.isArray(o.checklist?.[x]))&&o.schema==='nordic-r20-private-1'}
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
function city(k){return '<span class="city-label">'+b(localCity(k,'th'),localCity(k,'en'))+'</span>'}
function category(key){return data?.days.includes(key)?'day':key==='index'?'index':key==='bags'?'bags':key==='checklist'?'checklist':'more'}
function navBtn(item,extra=''){let [k,th,en,icon]=item;return '<button data-nav="'+k+'" class="'+extra+(category(page)===k?' nav-active':'')+'">'+(icon?'<span class="sym">'+icon+'</span>':'')+' '+b(th,en)+'</button>'}
function navs(){
 $('sidebar').innerHTML='';$('bottomNav').innerHTML='';
}
function navigate(k,fromHash=false){if(!data){page='index';if(location.hash!=='#index')history.replaceState(null,'','#index');render();return}if(k==='day')k=data.days.includes(state.lastDay)?state.lastDay:data.days[0];if(!['index','checklist','guide','references','more',...Object.keys(data.sections)].includes(k))k='index';page=k;filter='all';if(data.days.includes(k)){state.lastDay=k;persist()}if(!fromHash&&location.hash!=='#'+k)history.pushState(null,'','#'+k);render();window.scrollTo({top:0,behavior:'instant'});if(hubFor(k)&&k!==hubFor(k))requestAnimationFrame(()=>revealTarget('hub-'+k)||revealTarget(k));}
window.addEventListener('hashchange',()=>{const key=location.hash.slice(1);if(data&&(['index','checklist','guide','references','more',...Object.keys(data.sections)].includes(key)))navigate(key,true)});window.addEventListener('popstate',()=>{if(data&&location.hash.slice(1)!==page)navigate(location.hash.slice(1),true)});
function dayControls(k,bottom=false){
 const i=data.days.indexOf(k),prev=data.days[i-1],next=data.days[i+1];
 const arrow=(key,th,en,icon)=>'<button '+(key?'data-nav="'+key+'"':'disabled')+' class="family-day-arrow" aria-label="'+E(msg(th,en))+'">'+icon+(bottom?' '+b(th,en):'')+'</button>';
 return bottom?'<div class="family-bottom-days">'+arrow(prev,'วันก่อน','Previous day','‹')+'<button data-nav="index">'+b('ทุกวันที่เที่ยว','All dates')+'</button>'+arrow(next,'วันถัดไป','Next day','›')+'</div>':'<div class="day-controls family-day-controls">'+arrow(prev,'วันก่อน','Previous day','‹')+'<select class="dayPicker" aria-label="'+E(msg('เลือกวันเดินทาง','Choose date'))+'">'+data.days.map(j=>'<option value="'+j+'" '+(j===k?'selected':'')+'>'+E(familyDate(j,state.lang)+' · '+localCity(j,state.lang))+'</option>').join('')+'</select>'+arrow(next,'วันถัดไป','Next day','›')+'</div>';
}

function checklistItem(it){const t=it.type,labels={check:['ตรวจ','Check'],buy:['ซื้อ/ชำระเมื่อยืนยัน','Buy / pay if confirmed'],do:['สิ่งที่ต้องทำ','Action'],paid:['จ่ายแล้วตามหลักฐาน','Paid per record']};let l=labels[t]||labels.do;return '<label class="check-item '+(state.checks[it.id]?'done':'')+'"><input type="checkbox" data-check="'+E(it.id)+'" '+(state.checks[it.id]?'checked':'')+'><span class="check-text"><span class="label '+E(t)+'">'+b(...l)+'</span><div>'+b(it.th,it.en)+'</div></span></label>'}
function progress(k){const items=k?data.checklist[k]:Object.values(data.checklist).flat(),n=items.filter(x=>state.checks[x.id]).length;return '<div class="progress-info"><span>'+b('ทำแล้ว','Completed')+'</span><b data-progress-count="'+(k||'all')+'">'+n+' / '+items.length+'</b></div><progress data-progress="'+(k||'all')+'" max="'+Math.max(items.length,1)+'" value="'+n+'"></progress>'}
function ticketLedger(k){const list=data.ticketLedgerR20?.[k]||[];const statuses={paid:['ชำระตาม R19','Paid per R19'],record:['พบหลักฐานเดิม / ตรวจต้นฉบับ','Recorded / verify original'],host:['เจ้าภาพจัด','Host-led'],onsite:['ซื้อหน้างาน / ตรวจราคา','Onsite / verify'],target:['เป้าหมาย / ยังไม่ยืนยัน','Target / unconfirmed'],check:['ตรวจเงื่อนไข','Check conditions']};return '<h3>'+b('สถานะตั๋วและการจอง','Ticket & booking evidence')+'</h3>'+list.map(x=>'<article class="ledger"><div class="tagrow"><span class="label '+(x.status==='paid'?'paid':x.status==='target'||x.status==='onsite'?'buy':'check')+'">'+b(...(statuses[x.status]||statuses.check))+'</span></div><b>'+E(x.name)+'</b><div class="ticket-price">'+E(x.price)+'</div><p>'+b(x.th,x.en)+'</p></article>').join('')}
function dailyChecklist(k){const list=data.checklist[k];return '<section class="daily-tasks"><div class="section-heading"><h2>'+b('Booking & Tickets Checklist','Booking & Tickets Checklist')+'</h2><small>'+dateLabel(k)+'</small></div>'+ticketLedger(k)+progress(k)+'<div class="check-list">'+(list.length?list.map(checklistItem).join(''):'<p>'+b('ไม่มีรายการเพิ่มที่ยืนยันแล้ว','No additional confirmed actions')+'</p>')+'</div></section>'}
function refreshProgress(){document.querySelectorAll('[data-progress]').forEach(p=>{let k=p.dataset.progress,items=k==='all'?Object.values(data.checklist).flat():data.checklist[k];p.value=items.filter(x=>state.checks[x.id]).length;let n=document.querySelector('[data-progress-count="'+k+'"]');if(n)n.textContent=p.value+' / '+items.length});document.querySelectorAll('[data-hub-count]').forEach(n=>{let items=data.checklist[n.dataset.hubCount]||[];n.textContent=items.filter(x=>state.checks[x.id]).length+'/'+items.length})}
function home(){let done=Object.values(data.checklist).flat().filter(x=>state.checks[x.id]).length;
 return '<div class="hero"><div class="sub">Denmark · Norway · Sweden</div><h1>Nordic Winter<br>Travel Companion</h1><p>'+b('แผนเดินทาง 4 คน • R20.1','Four travellers · R20.1')+'</p><div class="route">Slagelse · Aarhus · København · Oslo · Göteborg · Helsingør</div></div><div class="summary-grid"><div class="summary-card"><strong>'+data.days.length+'</strong><small>'+b('วัน','Dates')+'</small></div><div class="summary-card"><strong>8</strong><small>'+b('กระเป๋า 4+4','Bags 4+4')+'</small></div><div class="summary-card"><strong>'+done+'/'+Object.values(data.checklist).flat().length+'</strong><small>'+b('เช็กลิสต์เสร็จ','Tasks completed')+'</small></div></div><div class="section-heading"><h2>'+b('แผนการเดินทาง','Itinerary')+'</h2><button data-nav="'+state.lastDay+'" class="primary">'+b('เปิดวันล่าสุด','Open last day')+'</button></div><p class="muted">'+b('เวลาเป็นแผนเป้าหมายที่อนุมัติหรือข้อมูลจากตั๋วเดิม ไม่ใช่การยืนยันว่าจองทุกกิจกรรมแล้ว','Times are approved targets or recorded ticket times, not confirmation that every activity is booked.')+'</p><div class="overview-list">'+data.infographicR20.map((x,i)=>'<article><small>'+E(x.date)+'</small><h3>'+city(data.days[i])+'</h3>'+(x.note?'<p>'+E(x.note)+'</p>':'')+'<ul>'+x.visits.map(a=>'<li><time>'+E(a.time)+'</time> '+E(a.place)+'</li>').join('')+'</ul><button data-nav="'+data.days[i]+'">'+b('ดูรายละเอียด','Open day')+' ›</button></article>').join('')+'</div><p>'+b('* เป้าหมายรอบ/ตั๋ว ยังต้องยืนยันก่อนซื้อ','* Target slot or ticket still to be secured')+'</p>'}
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
 a.querySelectorAll('a').forEach(l=>{if(/^Map\s*↗?$/i.test(l.textContent.trim()))l.innerHTML=b('ดูตำแหน่ง ↗','Map ↗')})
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
 navs();setLanguage(state.lang);$('filePanel').hidden=!!data&&page!=='index'&&page!=='more';document.body.dataset.page=data?.days.includes(page)?'daily':page;
 $('toolbar').innerHTML=data&&page!=='index'?'<div class="page-top"><button data-result="emergency" class="emergency-quick">🆘 '+b('ฉุกเฉิน','Emergency')+'</button><button data-nav="index" class="home-back">‹ '+b('ทุกวันที่เที่ยว','All dates')+'</button></div>':'';
 let p=$('page');p.innerHTML='';
 if(!data){p.innerHTML=newHome();$('filePanel').open=true;return;}
 if(page==='index'||page==='more'){p.innerHTML=newHome();$('filePanel').open=false;return}
 if(hubFor(page)==='checklist'){renderTicketHub(p);return}
 if(hubFor(page)==='guide'){renderGuideHub(p);return}
 if(hubFor(page)==='references'){renderReferencesHub(p);return}
 if(data.days.includes(page)){
 p.innerHTML=dayControls(page);
 p.append(safeHtml(data.sections[page]));removeObsoleteStops(p,page);p.querySelectorAll('img').forEach(img=>{img.loading='lazy';img.decoding='async'});for(const [name,fn] of [['cards',()=>enhanceCards()],['stories',()=>referenceStory(p,page)],['timeline',()=>buildTimeline(p,page)],['approved',()=>applyApprovedRoute(p.querySelector('#'+page)||p,page)],['reader',()=>readerJan2(p,page)],['transport',()=>formatTransportCards(p)],['boarding',()=>dkDayModes(p,page)],['context',()=>familyDayContext(p,page)],['text',()=>simplifyTravel(p)],['tickets',()=>attachPrivateDocuments(p)]]){try{fn()}catch(e){console.error(name,e)}}; const cards=[...p.querySelectorAll('.timeline-event')];let cursor=0;function annotateNext(){if(!cards[cursor]||!p.contains(cards[cursor]))return;try{markReadings(cards[cursor])}catch(e){console.error(e)}cursor++;if(cursor<cards.length)setTimeout(annotateNext,30)}setTimeout(annotateNext,50);
 p.insertAdjacentHTML('beforeend','<details class="day-settings family-settings"><summary>'+b('แผนเสริมและทางเลือกเมื่อล่าช้า','Optional stops and fallback choices')+'</summary>'+skipGuide(page)+'</details>'+dayControls(page,true));return;
 }
 if(data.sections[page]){p.append(safeHtml(data.sections[page]));enhanceCards();if(['culture','canal','art','stops'].includes(page))referenceStory(p,page);else rewriteSources(p);if(page==='bags')formatLuggage(p);else formatReferencePages(p,page);markReadings(p);
 if(page==='bags'){p.querySelectorAll('.lj-task').forEach(o=>{const v=!!state.bags[o.dataset.key];o.setAttribute('aria-pressed',v);o.dataset.done=v?'1':'0'})}
 if(page==='extras'){p.querySelectorAll('input').forEach((o,i)=>{if(o.type==='checkbox')o.checked=!!state.costs[i];else o.value=state.costs[i]??''});calc()}
 if(page==='culture'){let s=document.createElement('input');s.className='search-input';s.id='cultureSearch';s.type='search';s.placeholder=msg('ค้นหาชื่อสถานที่ / เรื่องควรรู้','Search places and stories');p.prepend(s)}
 }
}
function copyName(btn){
 let a=btn.closest('article');if(!a)return;
 let h=a.querySelector('h3,b');let name=a.dataset.copyName||h?.textContent||'';name=name.replace(/\*/g,'').trim();if(!name)return;
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(name).then(()=>toast(msg('คัดลอกแล้ว: ','Copied: ')+name)).catch(()=>fallbackCopy(name));else fallbackCopy(name);
}
function fallbackCopy(name){let t=document.createElement('textarea');t.value=name;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.focus();t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();if(ok)toast(msg('คัดลอกแล้ว: ','Copied: ')+name);else prompt(msg('คัดลอกชื่อ','Copy name'),name)}
document.addEventListener('click',ev=>{
 let btn=ev.target.closest('button');
 if(btn?.classList.contains('pron-star')){ev.preventDefault();ev.stopPropagation();showReading(btn);return}
 if(btn?.dataset.visited){const id=btn.dataset.visited;state.visits=state.visits||{};state.visits[id]=!state.visits[id];btn.setAttribute('aria-pressed',!!state.visits[id]);btn.innerHTML=state.visits[id]?b('✓ เที่ยวแล้ว','✓ Visited'):b('เที่ยวแล้ว','Mark visited');persist();return}
 if(btn?.dataset.hubAnchor){ev.preventDefault();revealTarget(btn.dataset.hubAnchor);return}
 if(btn?.dataset.result){jumpTo(btn.dataset.result,btn.dataset.target);return}
 if(btn?.dataset.nav){navigate(btn.dataset.nav);return}
 if(btn?.dataset.copy){copyName(btn);return}
 if(btn?.dataset.skip){const id=btn.dataset.skip;state.skips[id]=!state.skips[id];persist();btn.closest('article').classList.toggle('skipped',state.skips[id]);btn.innerHTML=state.skips[id]?b('คืนกิจกรรม','Restore'):b('ข้ามถ้าช้า','Skip if late');return}
 if(btn?.dataset.filter){filter=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(o=>o.classList.toggle('nav-active',o.dataset.filter===filter));document.querySelectorAll('article[data-kind]').forEach(a=>a.classList.toggle('hidden',filter!=='all'&&a.dataset.kind!==filter));return}
 if(btn?.classList.contains('lj-task')){const k=btn.dataset.key;state.bags[k]=!state.bags[k];btn.setAttribute('aria-pressed',!!state.bags[k]);btn.dataset.done=state.bags[k]?'1':'0';persist();return}
 if(btn?.id==='openFile'||btn?.id==='startImport'||btn?.dataset.import){$('filePanel').open=true;$('filePanel').scrollIntoView({behavior:'smooth'});return}
 const link=ev.target.closest('a[href^="#"]');if(link){const key=link.getAttribute('href').slice(1);if(data&&hubFor(key)&&hubFor(key)===hubFor(page)&&document.getElementById(key)){ev.preventDefault();revealTarget(key)}else if(data&&(['index','checklist','guide','references','more',...Object.keys(data.sections)].includes(key))){ev.preventDefault();navigate(key)}else {const target=document.getElementById(key);if(target){ev.preventDefault();let fold=target.closest('details');while(fold){fold.open=true;fold=fold.parentElement?.closest('details')}target.scrollIntoView({behavior:'smooth'})}}}
});
document.addEventListener('change',ev=>{
 const x=ev.target;
 if(x.classList.contains('dayPicker')||x.id==='jump'){if(x.value)navigate(x.value)}
 if(x.dataset.check){state.checks[x.dataset.check]=x.checked;x.closest('.check-item').classList.toggle('done',x.checked);persist();refreshProgress()}
});
document.addEventListener('input',ev=>{if(ev.target.closest('#extras')&&ev.target.matches('input'))calc();if(ev.target.id==='globalSearch')searchTrip(ev.target.value);if(ev.target.id==='cultureSearch'){const q=ev.target.value.trim();document.querySelectorAll('#culture article').forEach(a=>a.classList.toggle('hidden',!matches(norm(a.textContent),q)))}})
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
$('clearBtn').onclick=async()=>{if(!confirm(msg('ล้างข้อมูลที่นำเข้าและสถานะในเบราว์เซอร์นี้? ไฟล์ต้นฉบับจะไม่ถูกลบ','Clear imported data and progress on this browser? Your original file is not deleted.')))return;try{await saveLocal(null)}catch{}try{localStorage.removeItem(storeKey)}catch{}state={...defaultState,lang:state.lang,checks:{},bags:{},skips:{},costs:{},visits:{}};const embedded=$('embedded');data=embedded?JSON.parse(embedded.textContent):null;navigate('index')};
async function start(){
 setLanguage(state.lang);let embedded=$('embedded');if(embedded){try{const obj=JSON.parse(embedded.textContent);if(valid(obj))data=obj}catch{}}
 let saved=await readLocal();if(valid(saved))data=saved;
 if(data){$('storageStatus').innerHTML=b('ไฟล์พร้อมใช้งานในเครื่อง','Private file ready on this device');navigate(location.hash.slice(1)||'index',true)}else{render();$('filePanel').open=true}
 if(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'){if('serviceWorker' in navigator && document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('./sw.js').catch(()=>{})}
}
/* Hamburg-inspired, R20 data-preserving navigation and guide. */
const GROUPS=[['emergency','red','🆘','กรณีฉุกเฉินและพลัดหลง','Emergencies & lost contact'],['plan','blue','🗓','แผนเที่ยวรายวัน','Daily itinerary'],['luggage','purple','🧳','เส้นทางกระเป๋า','Luggage journey'],['tickets','green','🎟','ตั๋วและค่าใช้จ่าย','Tickets & costs'],['knowledge','gold','📖','คู่มือชมสถานที่','Sightseeing guide'],['evidence','orange','📋','ข้อมูลอ้างอิง','Travel references']];
const ARTICLE_SOURCES={
 'https://politi.dk/en/contact-the-police/emergency-112':'Emergency 112 — Danish Police',
 'https://politi.dk/en/about-the-police/contact-the-police/service-114':'Service (+45) 114 — Danish Police',
 'https://polisen.se/en/contacting-the-police':'Contacting the Police — Swedish Police Authority',
 'https://www.politiet.no/en/contact-the-police':'Contact the police — Norwegian Police',
 'https://www.helsenorge.no/en/help-services-in-the-municipalities/out-of-hours-medical-service':'Out-of-hours medical service — Helsenorge',
 'https://www.gov.uk/foreign-travel-advice/norway/getting-help':'Getting help — Norway travel advice',
 'https://www.thedanishparliament.dk/democracy/the-constitutional-act':'The Constitutional Act — Danish Parliament',
 'https://denkongeligesamling.dk/en/the-collection/persons/christian-iv-1577-1648/':'Christian IV (1577–1648) — Royal Danish Collection',
 'https://www.folkekirken.dk/tro/reformation/i-dag/folkekirken':'Folkekirken — the Danish Reformation',
 'https://www.visitdenmark.com/denmark/inspiration/christmas/traditions':'Christmas traditions in Denmark — VisitDenmark',
 'https://www.visitcopenhagen.com/copenhagen/planning/stroget-gdk414471':'Strøget — shopping area in Copenhagen',
 'https://denkongeligesamling.dk/en/christiansborg-palace/':'Christiansborg Palace — Royal Danish Collection',
 'https://www.oresundslinjen.com/timetable':'Ferry timetable — Øresundslinjen',
 'https://www.visitcopenhagen.com/copenhagen/things-to-do/biking/bike-rules-in-copenhagen':'Bike rules in Copenhagen — VisitCopenhagen',
 'https://glyptoteket.com/explore/art':'The art of the Glyptotek',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/glyptotek-architecture':'Behind the Façade — Discover the Architecture of the Glyptotek',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/greek-roman-sculpture':'Greek and Roman Sculpture — Glyptoteket',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/egyptian-collection':'Egyptian Collection — Glyptoteket',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/middle-east':'The Middle East, Cyprus, Etruria and Palmyra — Glyptoteket',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/french-art-1800':'French Art 1800–1870 — Glyptoteket',
 'https://glyptoteket.com/exhibitions/permanent-exhibitions/french-art-1870':'French Art 1870–1925 — Glyptoteket',
 'https://glyptoteket.com/exhibitions/current-exhibitions/power-fashion':'The Power of Fashion in the Roman Empire — Glyptoteket',
 'https://www.kongehuset.dk/en/the-monarchy-in-denmark/history':'History of the Danish monarchy — Royal House',
 'https://www.gov.uk/foreign-travel-advice/norway/getting-help':'Getting help — Norway travel advice'
};
/* Explicit mapping, not positional or inferred associations. */
const SUP={n01:['https://www.thedanishparliament.dk/democracy/the-constitutional-act','https://www.kongehuset.dk/en/the-monarchy-in-denmark/history'],n02:['https://denkongeligesamling.dk/en/the-collection/persons/christian-iv-1577-1648/'],n04:['https://www.folkekirken.dk/tro/reformation/i-dag/folkekirken'],n05:['https://glyptoteket.com/exhibitions/permanent-exhibitions/greek-roman-sculpture'],n09:['https://www.visitdenmark.com/denmark/inspiration/christmas/traditions'],n20:['https://www.visitcopenhagen.com/copenhagen/planning/stroget-gdk414471'],n28:['https://denkongeligesamling.dk/en/christiansborg-palace/'],n45:['https://www.oresundslinjen.com/timetable'],n47:['https://www.visitcopenhagen.com/copenhagen/things-to-do/biking/bike-rules-in-copenhagen'],n52:['https://glyptoteket.com/exhibitions/permanent-exhibitions/glyptotek-architecture'],n54:['https://glyptoteket.com/exhibitions/permanent-exhibitions/greek-roman-sculpture'],n56:['https://glyptoteket.com/exhibitions/permanent-exhibitions/egyptian-collection'],n57:['https://glyptoteket.com/exhibitions/permanent-exhibitions/middle-east'],n61:['https://glyptoteket.com/exhibitions/permanent-exhibitions/french-art-1800'],n62:['https://glyptoteket.com/exhibitions/permanent-exhibitions/french-art-1870']};
SUP.n03=['https://www.metmuseum.org/essays/gothic-art','https://www.metmuseum.org/essays/the-rediscovery-of-classical-antiquity','https://www.metmuseum.org/essays/architecture-in-renaissance-italy'];SUP.n30=['https://www.visitdenmark.com/denmark/inspiration/seasons/new-years-eve'];SUP.n33=['https://www.gonordiccruiseline.com/about-us/'];
Object.assign(ARTICLE_SOURCES,{'https://www.metmuseum.org/essays/gothic-art':'Gothic Art — The Metropolitan Museum of Art','https://www.metmuseum.org/essays/the-rediscovery-of-classical-antiquity':'The Rediscovery of Classical Antiquity — The Met','https://www.metmuseum.org/essays/architecture-in-renaissance-italy':'Architecture in Renaissance Italy — The Met','https://www.visitdenmark.com/denmark/inspiration/seasons/new-years-eve':'Spend New Year’s Eve in Denmark — VisitDenmark','https://www.gonordiccruiseline.com/about-us/':'About us — Go Nordic Cruiseline'});
Object.assign(SUP,{'canal-04':['https://um.dk/en/about-us/organisation/contact-information/find-the-danish-mfa/'],'canal-07':['https://www.kglteater.dk/en/meeting-venues/main-stage-opera-house/'],'canal-08':['https://copenhagencard.com/attractions/1681'],'canal-09':['https://www.visitcopenhagen.com/copenhagen/planning/langelinie-gdk414235'],'canal-15':['https://www.hovedstadshistorie.dk/frederiksholm/frederiksholms-kanal/'],n50:['https://havnerundfart.dk/canaltours/index.php?page=engsejlrute.php']});
Object.assign(ARTICLE_SOURCES,{'https://um.dk/en/about-us/organisation/contact-information/find-the-danish-mfa/':'Find the Danish MFA — Ministry of Foreign Affairs','https://www.kglteater.dk/en/meeting-venues/main-stage-opera-house/':'Main Stage, Opera House — Royal Danish Theatre','https://copenhagencard.com/attractions/1681':'Mast Crane — Copenhagen Card attraction','https://www.visitcopenhagen.com/copenhagen/planning/langelinie-gdk414235':'Langelinie — VisitCopenhagen','https://www.hovedstadshistorie.dk/frederiksholm/frederiksholms-kanal/':'Frederiksholms Kanal — Kend København','https://havnerundfart.dk/canaltours/index.php?page=engsejlrute.php':'The tour — Netto-Bådene'});
const fashionSource='https://glyptoteket.com/exhibitions/current-exhibitions/power-fashion';for(let i=66;i<=78;i++)SUP['n'+i]=[fashionSource];
function sourceName(url){if(ARTICLE_SOURCES[url])return ARTICLE_SOURCES[url];try{let u=new URL(url);let slug=decodeURIComponent(u.pathname.split('/').filter(Boolean).pop()||'').replace(/-gdk\d+$/i,'').replace(/[-_]+/g,' ').trim();return (slug&&slug.length>2?slug.replace(/^./,s=>s.toUpperCase())+' · ':'')+u.hostname.replace(/^www\./,'')}catch{return msg('แหล่งข้อมูล','Reference')}}
function sourceLink(url,label){return '<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(label||sourceName(url))+' ↗</a>'}
function emergencyContent(){return '<div class="emergency-body"><h3>'+b('เบอร์ฉุกเฉินตามประเทศ','Emergency numbers by country')+'</h3><ul class="emergency-numbers"><li><b>🇩🇰 '+b('เดนมาร์ก','Denmark')+'</b><div><a class="dial" href="tel:112">112</a> '+b('อุบัติเหตุ ตำรวจ ดับเพลิง รถพยาบาล','Police, fire, ambulance')+'</div><div><a href="tel:+45114">+45 114</a> '+b('ตำรวจกรณีไม่เร่งด่วน (ซิมต่างประเทศ)','Non-emergency police (foreign SIM)')+'</div></li><li><b>🇳🇴 '+b('นอร์เวย์','Norway')+'</b><div><a class="dial" href="tel:113">113</a> '+b('รถพยาบาล','Ambulance')+' · <a class="dial" href="tel:112">112</a> '+b('ตำรวจ','Police')+' · <a class="dial" href="tel:110">110</a> '+b('ดับเพลิง','Fire')+'</div></li><li><b>🇸🇪 '+b('สวีเดน','Sweden')+'</b><div><a class="dial" href="tel:112">112</a> '+b('ตำรวจ ดับเพลิง รถพยาบาล','Police, fire, ambulance')+'</div><div><a href="tel:+46771141400">+46 77 114 14 00</a> '+b('ตำรวจกรณีไม่เร่งด่วน (ซิมต่างประเทศ)','Non-emergency police (foreign SIM)')+'</div></li></ul><details class="knowledge-item"><summary>'+b('หากพลัดหลงหรือโทรศัพท์หาย','If separated or a phone is lost')+'</summary><ol><li>'+b('หยุดที่สถานที่ปลอดภัยและมีเจ้าหน้าที่ เช่น เคาน์เตอร์สถานีหรือพิพิธภัณฑ์','Stop somewhere safe and staffed, such as a station or museum desk.')+'</li><li>'+b('ติดต่อครอบครัวหรือเจ้าภาพ แจ้งชื่อสถานที่และจุดนัดพบอย่างชัดเจน','Contact family or hosts; state the location and meeting point clearly.')+'</li><li>'+b('หากมีอันตรายเร่งด่วน ให้โทรหมายเลขฉุกเฉินของประเทศที่อยู่จริง','If there is immediate danger, call the emergency number for the country you are actually in.')+'</li></ol></details><details class="source-small"><summary>'+b('แหล่งอ้างอิงทางการ','Official sources')+'</summary>'+['https://politi.dk/en/contact-the-police/emergency-112','https://politi.dk/en/about-the-police/contact-the-police/service-114','https://www.politiet.no/en/contact-the-police','https://www.gov.uk/foreign-travel-advice/norway/getting-help','https://www.helsenorge.no/en/help-services-in-the-municipalities/out-of-hours-medical-service','https://polisen.se/en/contacting-the-police'].map(u=>sourceLink(u)).join('')+'</details></div>'}
function groupHTML(g,content){return '<details class="guide-group group-'+g[1]+'" data-group="'+g[0]+'"><summary><span class="group-icon" aria-hidden="true">'+g[2]+'</span><span>'+b(g[3],g[4])+'</span></summary><div class="group-body">'+content+'</div></details>'}
function sectionBtn(k,th,en,sub=''){return '<button class="topic-button" data-nav="'+k+'">'+b(th,en)+(sub?'<small>'+sub+'</small>':'')+'<span class="chevron" aria-hidden="true">›</span></button>'}
const toolsByGroup={luggage:['bags'],tickets:['checklist','budget','extras','audit','todo'],knowledge:['culture','canal','art','stops'],evidence:['review','sources','scope','archive']};
const allNav=()=>[['bags','เส้นทางกระเป๋าทั้ง 8 ใบ','All eight bags'],['checklist','ตั๋วและค่าใช้จ่าย','Tickets & costs'],['guide','คู่มือชมสถานที่','Sightseeing guide'],['references','ข้อมูลอ้างอิง','References'],...EXTRA];
function groupButtons(key){return toolsByGroup[key].map(k=>{let item=allNav().find(x=>x[0]===k);return sectionBtn(...item)}).join('')}
function familyDate(k,lang='th'){
 const n=Number(k.slice(1));return n+' '+(n>=22?(lang==='th'?'ธ.ค.':'Dec'):(lang==='th'?'ม.ค.':'Jan'));
}
function familyToday(){
 if(!data)return null;
 const now=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Copenhagen',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const iso=Object.fromEntries(now.map(x=>[x.type,x.value]));
 const key='d'+iso.day;
 return ((iso.year==='2026'&&iso.month==='12'&&+iso.day>=22)||(iso.year==='2027'&&iso.month==='01'&&+iso.day<=8))&&data.days.includes(key)?key:null;
}
function familyDayRow(k){
 const current=familyToday()===k;
 return '<button class="family-date-row'+(current?' is-today':'')+'" data-nav="'+k+'"><span class="family-date">'+b(familyDate(k),familyDate(k,'en'))+'</span><span class="family-dest">'+city(k)+overnightLine(k)+(current?'<small>'+b('วันนี้','Today')+'</small>':'')+'</span><span class="family-next" aria-hidden="true">›</span></button>';
}
function newHome(){
 const emergency=groupHTML(GROUPS[0],emergencyContent());
 if(!data)return emergency+'<div class="family-welcome"><h1>'+b('แผนเที่ยวครอบครัว','Family itinerary')+'</h1><p>'+b('นำเข้าไฟล์ R20 ส่วนตัวครั้งเดียว เพื่อเปิดแผนเที่ยวทั้งหมดในเครื่องนี้','Import your private R20 file once to open the itinerary on this device.')+'</p><button id="startImport" class="primary">'+b('เปิดไฟล์แผนเที่ยว R20','Open R20 itinerary file')+'</button></div>';
 const extras=GROUPS.slice(2).map(g=>groupHTML(g,sectionBtn(({luggage:'bags',tickets:'checklist',knowledge:'guide',evidence:'references'})[g[0]],...({luggage:['ดูกระเป๋าทั้งทริป','View all bags'],tickets:['ดูตั๋วและงบทั้งทริป','View all tickets and costs'],knowledge:['เปิดสารบัญเรื่องน่ารู้','Browse all stories'],evidence:['เปิดแหล่งข้อมูลและหลักฐาน','View sources and records']})[g[0]]))).join('');
 const search='<details class="family-search"><summary>⌕ '+b('ค้นหาสถานที่หรือข้อมูล','Find a place or information')+'</summary><div class="guide-search"><input id="globalSearch" type="search" autocomplete="off" placeholder="'+E(msg('ไทย · English · Deutsch','Thai · English · Deutsch'))+'" aria-label="'+E(msg('ค้นหาทั้งทริป','Search the trip'))+'"><div id="searchResults" aria-live="polite"></div></div></details>';
 return emergency+'<div class="family-welcome"><h1>'+b('แผนเที่ยวรายวัน','Daily itinerary')+'</h1><p>'+b('26 ธันวาคม 2026 – 8 มกราคม 2027','26 December 2026 – 8 January 2027')+'</p></div>'+search+'<div id="homeGroups"><section class="family-day-list" data-group="plan">'+data.days.map(familyDayRow).join('')+'</section><section class="family-extras"><h2>'+b('ข้อมูลเพิ่มเติม','More information')+'</h2>'+extras+'</section></div>';
}

// Index the private content locally; no external search, no network or logging.
let guideIndexData=null,guideIndex=[],canon=new Map();
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/ß/g,'ss').replace(/[’']/g,'');
const german={notfall:'emergency ฉุกเฉิน',polizei:'police ตำรวจ',krankenwagen:'ambulance รถพยาบาล',feuerwehr:'fire ดับเพลิง',gepack:'luggage กระเป๋า',koffer:'bag กระเป๋า',bahnhof:'station สถานี',zug:'train รถไฟ',fahrkarte:'ticket ตั๋ว',fahrkarten:'ticket ตั๋ว',bus:'bus รถบัส',schiff:'ferry เรือ',fahre:'ferry เรือ',flughafen:'airport สนามบิน',flug:'flight เที่ยวบิน',schloss:'castle palace ปราสาท พระราชวัง',kirche:'church โบสถ์',museum:'museum พิพิธภัณฑ์',kunst:'art ศิลปะ',geschichte:'history ประวัติศาสตร์',offnungszeiten:'hours เวลาเปิด',eintritt:'admission ค่าเข้า',buchung:'booking จอง',kopenhagen:'copenhagen københavn โคเปนเฮเกน',danemark:'denmark denmark เดนมาร์ก',norwegen:'norway นอร์เวย์',schweden:'sweden สวีเดน',goteborg:'gothenburg göteborg เยอเตอบอร์ย',gotenburg:'gothenburg',weihnachten:'christmas คริสต์มาส',silvester:'new year ปีใหม่',fahrrad:'cycling bike จักรยาน',kosten:'cost ค่าใช้จ่าย',konig:'king กษัตริย์',konige:'kings กษัตริย์',wasser:'water น้ำ',essen:'food meal อาหาร'};
function storyTitle(node,lang){let s=node.querySelector('summary .'+lang)?.textContent||node.querySelector('summary')?.textContent||'';return s.replace(/^(?:อ่านเรื่องราวเพิ่มเติม|Read more)\s*·\s*/,'').trim()}
function cacheIndex(){if(!data||guideIndexData===data)return;guideIndexData=data;guideIndex=[];canon=new Map();for(let k of [...data.days,'canal','art','stops','culture']){let t=document.createElement('template');t.innerHTML=data.sections[k]||'';let ars=[...t.content.querySelectorAll(k.startsWith('d')?'article[data-event-id]':'section > article')];ars.forEach((a,i)=>{let h=a.querySelector('h3,b'),th=h?.querySelector('.th')?.textContent||h?.textContent||'',en=h?.querySelector('.en')?.textContent||h?.textContent||'';if(/hotel cancellations/i.test(h?.textContent||''))return;let s=a.querySelector('details.story'),key=s?storyTitle(s,'th'):'';if(!th&&s){th=key;en=storyTitle(s,'en')}let target=a.dataset.eventId||'topic-'+k+'-'+i;let text=norm(a.textContent+' '+th+' '+en+' '+(data.days.includes(k)?dateLabel(k)+' '+cityTH[data.days.indexOf(k)]+' '+data.infographicR20[data.days.indexOf(k)].city:''));if(th||en)guideIndex.push({k,target,th,en,text,key});if(key&&!canon.has(key))canon.set(key,{k,target,th,en});})}}
function matches(text,query){return norm(query).trim().split(/\s+/).filter(Boolean).every(w=>text.includes(w)||(german[w]||'').split(' ').some(v=>v&&text.includes(norm(v))))}
function searchTrip(q){let results=$('searchResults');if(!results)return;let groups=$('homeGroups');if(!q.trim()){results.innerHTML='';groups.hidden=false;return}cacheIndex();groups.hidden=true;let list=[{k:'emergency',th:'กรณีฉุกเฉินและพลัดหลง',en:'Emergency and lost contact',text:norm('ฉุกเฉิน พลัดหลง ตำรวจ รถพยาบาล emergency police ambulance fire 112 113 110 notfall')},...allNav().map(([k,th,en])=>({k,th,en,text:norm(th+' '+en)})),...guideIndex];let used=new Set();let hits=list.filter(x=>matches(x.text,q)).filter(x=>{let id=x.key||x.k+'|'+(x.target||'');if(used.has(id))return false;used.add(id);return true});results.innerHTML=hits.length?hits.slice(0,60).map(x=>'<button class="search-hit" data-result="'+E(x.k)+'" data-target="'+E(x.target||'')+'">'+b(x.th,x.en)+(data.days.includes(x.k)?'<small>'+dateLabel(x.k)+'</small>':'')+'</button>').join('')+(hits.length>60?'<p>'+b('แสดง 60 รายการแรก ลองค้นให้เฉพาะเจาะจงขึ้น','Showing the first 60 results. Try a more specific query.')+'</p>':''):'<p>'+b('ไม่พบข้อมูล ลองชื่อสถานที่หรือคำค้นสั้น ๆ','No results. Try a place name or a shorter keyword.')+'</p>'}
function jumpTo(k,target){if(target&&hubFor(k)&&hubFor(k)===hubFor(page)&&revealTarget(target)){const a=document.getElementById(target);a?.querySelectorAll(':scope > details').forEach(d=>d.open=true);return}if(k==='emergency'){if(page!=='index')navigate('index');let e=document.querySelector('[data-group="emergency"]');e.open=true;e.scrollIntoView({block:'start'});return}navigate(k);if(!target)return;requestAnimationFrame(()=>{let a=document.getElementById(target)||document.querySelector('[data-event-id="'+CSS.escape(target)+'"]');if(a){let f=a.closest('details');while(f){f.open=true;f=f.parentElement?.closest('details')}a.querySelectorAll(':scope > details,:scope > details > .event-body > details.story').forEach(d=>d.open=true);if(a.tagName==='DETAILS')a.open=true;a.scrollIntoView({block:'start'})}})}
function storySources(s){let key=storyTitle(s,'th');let n=(data.culturalNotesR20||[]).find(x=>x.title===key)||(data.canalNotesR20||[]).find(x=>x.title===key);let urls=[...new Set([...(n?.id==='n05'?[]:(n?.sources||[])),...(SUP[n?.id]||[]),...([...s.querySelectorAll('a[href^="http"]')].map(a=>a.href).filter(u=>n?.id!=='n05'||u.includes('glyptoteket.com')))].map(u=>u.replace(/[.,;)]+$/,'')))];s.querySelectorAll('div.th p,div.en p').forEach(p=>{let t=p.textContent.trim();if(/^(แหล่ง(?:อ่านเพิ่มเติม)?\s*:|Official \/ reference source)/.test(t)){p.remove();return}const marker=p.innerHTML.search(/\n(?:แหล่ง(?:อ่านเพิ่มเติม)?\s*:)/);if(marker>=0)p.innerHTML=p.innerHTML.slice(0,marker)});s.querySelectorAll('a[href^="http"]').forEach(a=>{a.textContent=sourceName(a.href)+' ↗'});let existing=s.querySelector(':scope > small');if(existing)existing.remove();let refs=document.createElement('details');refs.className='source-small';let isPrivateRecord=['n06','n23','n55','n59','n65','n79'].includes(n?.id);refs.innerHTML='<summary>'+b('แหล่งข้อมูลและข้อจำกัด','Sources & evidence limits')+'</summary>'+(urls.length?urls.map(u=>sourceLink(u)).join(''):'')+'<p class="evidence-note">'+(urls.length?b('เนื้อหาจากคู่มือเชิงอรรถ R19/R20 แหล่งข้างต้นใช้ตรวจบริบท ห้ามถือว่าลิงก์เดียวพิสูจน์ทุกข้อความหรือเวลาจอง','Narrative from the R19/R20 footnote guide. These links support context, not proof of every detail or booking time.'):(isPrivateRecord?b('ที่มา: แผน R20 และข้อกำหนดของผู้เดินทาง เป็นแผนปฏิบัติ ไม่ใช่การยืนยันจากหน่วยงานภายนอก','Source: R20 itinerary and traveller instructions. This is a practical plan, not external confirmation.'):b('ที่มาคือคู่มือเชิงอรรถ/แผนที่ผู้เดินทางส่งให้ ยังไม่มีลิงก์ต้นฉบับเฉพาะหัวข้อนี้ จึงเป็นข้อมูลรอตรวจ ไม่ถือว่าตรวจสอบครบ','From the supplied footnote guide or itinerary; no topic-specific primary link is recorded. Pending source verification.')))+'</p>'+(n&&Number(n.id?.slice(1))>=66&&Number(n.id?.slice(1))<=78?'<p class="evidence-note">'+b('รหัสวัตถุ ห้อง และหน้าบทเสียงมาจาก R19 ต้องตรวจจากเอกสารนิทรรศการต้นฉบับ ลิงก์หน้านิทรรศการไม่ยืนยันรายละเอียดแต่ละชิ้น','Object codes, rooms and audio page numbers are R19 transcriptions; verify with the original exhibition material. The exhibition page does not verify individual objects.')+'</p>':'');if(!urls.length&&!isPrivateRecord){let flag=document.createElement('p');flag.className='evidence-note unverified-story';flag.innerHTML=b('ยังไม่มีแหล่งต้นฉบับเฉพาะหัวข้อนี้ · รอตรวจสอบ','Topic-specific primary source not recorded · verification pending');s.querySelector('summary').after(flag)}s.append(refs)}
function rewriteSources(root){root.querySelectorAll('a[href^="http"]').forEach(a=>{let raw=a.textContent.trim();if(/^(?:↗\s*)?https?:\/\//i.test(raw)||/^Official \/ reference source/i.test(raw))a.textContent=sourceName(a.href)+' ↗';a.rel='noopener noreferrer'});root.querySelectorAll('.pron').forEach(p=>p.querySelectorAll('.th,.en').forEach(l=>{let val=l.textContent.replace(/^(?:คำอ่านโดยประมาณ|Thai phonetic guide):\s*/,'').trim();if(val&&!val.startsWith('('))l.textContent='('+val+')'}))}
function storyDisclosureLabel(th,en){
 const topic=localPlaceName(String(th||en||'').trim());
 const lead=/^(ทำไม|เรื่อง|วิธี|ข้อควร|การปั่น)/.test(topic)?'เรื่องน่ารู้: ':'เรื่องน่ารู้เกี่ยวกับ ';
 return '<span class="disclosure-icon" aria-hidden="true">ⓘ</span><span class="disclosure-label">'+b(lead+topic,'About '+(en||topic))+'</span>';
}
function referenceStory(root,k){cacheIndex();let ars=[...root.querySelectorAll(k.startsWith('d')?'article[data-event-id]':'section > article')];ars.forEach((a,i)=>{let target=a.dataset.eventId||'topic-'+k+'-'+i;a.id=target;let story=a.querySelector('details.story');if(story){let key=storyTitle(story,'th'),en=storyTitle(story,'en'),loc=canon.get(key),label=storyDisclosureLabel(key,en);if(!data.days.includes(k)&&loc&&(loc.k!==k||loc.target!==target)){let btn=document.createElement('button');btn.className='story-link';btn.dataset.result=loc.k;btn.dataset.target=loc.target;btn.innerHTML=label;story.replaceWith(btn)}else{storySources(story);const summary=story.querySelector(':scope > summary');if(summary){summary.classList.add('story-disclosure');summary.innerHTML=label}}}let figs=[...a.querySelectorAll(':scope > figure')];if(figs.length>1){let more=document.createElement('details');more.className='more-photos';more.innerHTML='<summary>'+b('ภาพเพิ่มเติม','More photos')+'</summary>';figs[0].after(more);figs.slice(1).forEach(f=>more.append(f))}});rewriteSources(root)}
function collapseEvents(root){root.querySelectorAll('article[data-event-id]').forEach(a=>{let header=a.querySelector(':scope > h3');if(!header)return;let time=a.querySelector(':scope > time'),pron=a.querySelector(':scope > .pron');let d=document.createElement('details');d.className='event-detail';let sum=document.createElement('summary');sum.className='event-summary';if(time)sum.append(time);sum.append(header);if(a.dataset.kind!=='plan'){let tag=document.createElement('span');tag.className='summary-kind';tag.innerHTML=a.dataset.kind==='backup'?b('แผนสำรอง','BACKUP'):b('เสริม / เงื่อนไข','OPTIONAL / conditional');sum.append(tag)}if(pron)sum.append(pron);d.append(sum);let content=document.createElement('div');content.className='event-body';[...a.childNodes].forEach(n=>content.append(n));if(!content.querySelector('.story,.story-link')&&/(?:train|station|bus|metro|ferry|transfer|check.in|airport|luggage|storage|walk|ticket)/i.test(header.textContent+' '+content.textContent)){let ps=[...content.querySelectorAll(':scope > p')];if(ps.length){let ul=document.createElement('ul');ul.className='practical-steps';ps[0].before(ul);ps.forEach(p=>{let li=document.createElement('li');li.append(...p.childNodes);ul.append(li);p.remove()})}}d.append(content);a.append(d);});}
function makeGuidePage(root){cacheIndex();root.querySelectorAll('#culture article').forEach((a,i)=>{let s=a.querySelector('details.story');if(s&&!a.querySelector('h3')){let key=storyTitle(s,'th'),loc=canon.get(key);if(loc&&(loc.k!=='culture'||loc.target!=='topic-culture-'+i)){/* referenceStory handles duplicate */}}});}

/* Daily timeline: the imported file remains the only source of itinerary and bookings. */
const LOCAL_CITIES={
 'Hamburg':['Hamburg','Germany','ฮัมบวร์ค'],'Slagelse':['Slagelse','Denmark','สลาเอลเซอ'],'Odense':['Odense','Denmark','โอเดนเซอ'],'Aarhus':['Aarhus','Denmark','ออร์ฮูส'],'Copenhagen':['København','Denmark','เคอเบินฮาวน์'],'København':['København','Denmark','เคอเบินฮาวน์'],'Oslo':['Oslo','Norway','อุสลู'],'Gothenburg':['Göteborg','Sweden','เยอเตอบอร์ย'],'Göteborg':['Göteborg','Sweden','เยอเตอบอร์ย'],'Hillerød':['Hillerød','Denmark','ฮิลเลอร็อด'],'Lyngby':['Kongens Lyngby','Denmark','คองเงินส์ ลุงบือ'],'Vallensbæk':['Vallensbæk','Denmark','วัลเลินส์เบ็ก'],'Helsingør':['Helsingør','Denmark','เฮลซิงเออร์'],'Helsingborg':['Helsingborg','Sweden','เฮลซิงบอร์ย']
};
function localCity(k,lang='th'){
 const i=data.days.indexOf(k),label=data.infographicR20?.[i]?.city||'';
 const raw=(data.sections[k]||'').match(/<h2>([\s\S]*?)<\/h2>/)?.[1]||'';
 const header=(raw.match(/<span class="th">([\s\S]*?)<\/span>/)?.[1]||raw).replace(/<[^>]+>/g,'');
 const names=[...Object.keys(LOCAL_CITIES)].sort((a,b)=>b.length-a.length);
 const matches=(s)=>[...s.matchAll(new RegExp(names.join('|'),'g'))].map(m=>LOCAL_CITIES[m[0]]);
 const main=matches(label),fromHeader=matches(header);
 const ordered=header.includes('→')?(fromHeader.length>1?fromHeader:(fromHeader.length&&main.length&&fromHeader[0][0]!==main[0][0]?(header.trim().split('→')[0].includes(fromHeader[0][0])?[...fromHeader,...main]:[...main,...fromHeader]):[...main,...fromHeader])):[...main,...fromHeader];
 const distinct=[...new Map(ordered.map(a=>[a[0],a])).values()];
 return distinct.length?distinct.map(a=>a[0]+', '+a[1]+(lang==='th'?' ('+a[2]+')':'')).join(header.includes('→')?' → ':' · '):label;
}
// Structural index for the R20 private schema, checked against counts before use.
// No booking details, times, names, addresses or seat numbers are embedded here.
const DAY_BINDINGS={
 d22:[4,[3],[2,4,4]],d23:[3,[1,3],[1]],d24:[1,[1],[1]],d25:[1,[1],[1,1]],
 d26:[14,[2,5,7,3,13],[1,3,5,7,11,12,6,1,3,6]],d27:[9,[7,1,9],[1,5,6,7,9]],
 d28:[15,[3,12,1],[3,1,12]],d29:[7,[2,5,1],[1,2,6]],d30:[15,[10,4,1],[1,2,8,10,14,4]],
 d31:[3,[2,3],[1,3]],d01:[8,[2,3,5],[3,3,5,5,8,7]],
 d02:[7,[2,1,4,7],[1,2,4,5,6,2]],d03:[11,[2,10,9],[2,2,7,10,5,10]],
 d04:[4,[4,1,4],[2,3,4,1]],d05:[8,[6,2],[1,1,6,4]],d06:[11,[2,4,5,7,9,10],[1,5,7,8,9,10,7]],
 d07:[9,[4,8,1],[1,1,4,6,8,8,9,5,1]],d08:[3,[2,3],[1,2,3,3,3]]
};
function companionNames(){return ['Henning','Ditte'];}
function thaiProse(s,k=page){
 let t=String(s??'').replace(/\bNikolaj\b/g,'Nikolai');const names=companionNames();
 if(names&&k!=='d29'){
   const [a,c]=names,full=a+' and '+c;
   t=t.replaceAll(a+' and '+c,full).replaceAll(a+' กับ '+c,full)
      .replace(/ครอบครัวเจ้าภาพ/g,'ครอบครัวของ '+full).replace(/เจ้าภาพ|เจ้าบ้าน/g,' '+full+' ');
 }
 return t.replace(/ตามแผนที่(?:พลอย)?อนุมัติ(?:แล้ว)?/g,'ตามกำหนดการ').replace(/ตามเวลาที่อนุมัติ/g,'ตามเวลาที่กำหนดไว้').replace(/ตามแผนล่าสุด/g,'ตามกำหนดการ').replace(/ใช้ Royal Palace Pass ที่ซื้อแล้ว/g,'ใช้ Royal Palace Pass หากซื้อแล้วและยังอยู่ในช่วงเวลาที่ใช้สิทธิ์ได้').replace(/\s*;\s*/g,' ').replace(/\s{2,}/g,' ');
}
function ledgerProse(x,k){
 let t=String(x.th||''),pair=companionNames()?.join(' และ ');
 if(x.status==='host'){
  if(/จัดตั๋ว/.test(t)) return (pair||'ผู้จัดตั๋ว')+' จัดเตรียมตั๋วไว้ให้แล้ว ให้เข้าเที่ยวตามเวลาที่ระบุบนตั๋วจริงโดยไม่ต้องซื้อตั๋วซ้ำ';
  if(/ไม่มีตั๋ว/.test(t))return 'ทำกิจกรรมตามที่ '+(pair||'ผู้จัดกิจกรรม')+' นัดหมายไว้ โดยไม่มีตั๋วที่ต้องซื้อ';
  if(/เตรียมกระเป๋า/.test(t))return 'ทำกิจกรรมตามที่ '+(pair||'ผู้จัดกิจกรรม')+' นัดหมายไว้ และเตรียมกระเป๋าสำหรับการเดินทาง';
 }
 t=t.replace(/ตั๋วชั้น 1 ตาม R19; ตรวจชานชาลาและเอกสารจริง/,'มีตั๋วโดยสารชั้นหนึ่งตามบันทึกที่มี โปรดตรวจสอบชานชาลาและตั๋วต้นฉบับก่อนขึ้นรถ')
 .replace(/4 ตั๋วตาม R19; ([^;]+?) (\d{2}:\d{2}); ([^;]+?) มีตั๋ว; ยอดธนาคารไม่ตรวจซ้ำ/,'มีตั๋วสำหรับ 4 คนตามบันทึกที่มี โดยมีรอบ $1 เวลา $2 น. และมีตั๋วสำหรับรอบ $3 แล้ว ทั้งนี้ยังไม่ได้ตรวจยอดตัดเงินจากธนาคารซ้ำ')
 .replace(/ชำระ(?:แล้ว)?ตาม(?:บันทึก )? R19/g,'ชำระเงินแล้วตามบันทึกที่มี')
 .replace(/จองตาม R19/g,'มีการจองแล้วตามบันทึกที่มี')
 .replace(/ตามบันทึกจอง R19/g,'ตามข้อมูลการจองที่บันทึกไว้')
 .replace(/ตั๋วจองตาม R19/g,'มีตั๋วจองแล้วตามบันทึกที่มี')
 .replace(/ยังไม่ซื้อ; ([\d:]+) เป้าหมาย; ตรวจราคาจริงและสิทธิ์/,'ยังไม่ได้ซื้อตั๋ว โดยวางแผนเข้าชมเวลา $1 น. โปรดตรวจสอบราคาและสิทธิ์ก่อนซื้อ')
 .replace(/ยังไม่จอง; ตรวจหน้างานเท่านั้นและยืนยันรับก่อน/,'ยังไม่ได้จอง ให้ตรวจสอบที่จุดบริการและยืนยันว่าจะรับคืนได้ก่อน')
 .replace(/ยึดแผนเจ้าภาพ ไม่ระบุว่าจ่ายแล้ว/,'ให้ทำกิจกรรมตามที่ '+(pair||'ผู้จัดกิจกรรม')+' นัดหมายไว้ โดยยังไม่มีการยืนยันว่าชำระค่าตั๋วแล้ว')
 .replace(/ทดลองใส่ก่อนจ่าย; รับคืนวันเดียวกัน/,'ให้ทดลองใส่กระเป๋าก่อนชำระเงิน และรับกระเป๋าคืนภายในวันเดียวกัน')
 .replace(/หลัง checkout หากมีพื้นที่/,'สามารถฝากกระเป๋าหลังเช็กเอาต์ได้หากมีพื้นที่ว่าง')
 .replace(/ซื้อหน้างาน$/,'ให้ซื้อตั๋วที่สถานที่เมื่อเดินทางไปถึง')
 .replace(/ตรวจสถานะก่อนซื้อ$/,'ตรวจสอบสถานะการจองและเงื่อนไขก่อนซื้อตั๋ว')
 .replace(/ยังไม่ยืนยันรอบ\/การชำระ/,'ยังไม่ได้ยืนยันรอบเข้าชมหรือการชำระเงิน')
 .replace(/ยอดกู้คืน ไม่ใช่ยอดจ่าย/g,'ราคานี้เป็นข้อมูลอ้างอิง ไม่ใช่ยอดที่ชำระแล้ว')
 .replace(/ยอดกู้คืน ตรวจเส้นทางจริง/g,'ราคานี้เป็นข้อมูลอ้างอิง โปรดตรวจสอบเส้นทางจริงก่อนเดินทาง')
 .replace(/ด้านนอกเท่านั้น ไม่ซื้อบัตรแสดง/,'ชมบริเวณด้านนอกเท่านั้น ไม่ต้องซื้อบัตรชมการแสดง')
 .replace(/;\s*/g,' ');
 return thaiProse(t,k);
}
function localPlaceName(s){return String(s).replace(/H\.C\. Andersen[’']s House/gi,'H.C. Andersens Hus').replace(/Gothenburg Museum of Art/gi,'Göteborgs konstmuseum').replace(/Oslo Opera House/gi,'Operahuset i Oslo').replace(/Rosenborg Castle/gi,'Rosenborg Slot').replace(/Christiansborg Palace/gi,'Christiansborg Slot').replace(/Our Saviour[’']s Church/gi,'Vor Frelsers Kirke')}
function compactLedger(x,k){
 const statuses={paid:['มีตั๋วแล้ว · ชำระเงินแล้วตามบันทึก','Ticket recorded · Paid'],record:['มีข้อมูลตั๋วหรือการจองแล้ว','Ticket or reservation on record'],host:['จัดตามนัดหมาย','Arranged'],onsite:['ดำเนินการหน้างาน','Arrange onsite'],target:['ยังต้องยืนยันการซื้อหรือการจอง','Purchase / booking not confirmed'],check:['ตรวจสอบเงื่อนไข','Check conditions']};
 const s=statuses[x.status]||statuses.check;
 return '<div class="ticket-line"><span class="ticket-status '+E(x.status)+'">'+b(...s)+'</span><strong>'+E(localPlaceName(x.name))+'</strong><p>'+b(ledgerProse(x,k),x.en)+'</p>'+(x.price&&x.price!=='—'?'<small class="ticket-amount">'+b('ยอดตามบันทึก: ','Recorded amount: ')+E(x.price)+'</small>':'')+'</div>';
}
function actionPanel(ledger,tasks,k){
 if(!ledger.length&&!tasks.length)return '';
 const paid=ledger.some(x=>x.status==='paid'), recorded=ledger.some(x=>x.status==='record'), onsite=ledger.some(x=>x.status==='onsite'), target=ledger.some(x=>x.status==='target');
 const mixed=ledger.length>1&&new Set(ledger.map(x=>x.status)).size>1;const label=mixed?['ตั๋วและสิ่งที่ต้องทำ','Tickets and actions']:paid?['มีตั๋วแล้ว · เปิดดูรายละเอียดตั๋ว','Ticket paid · View details']:recorded?['มีข้อมูลการจอง · เปิดดูรายละเอียด','Booking on record · View details']:onsite?['ซื้อหรือจัดการที่จุดบริการ','Buy or arrange onsite']:target?['ยังต้องตรวจสอบหรือซื้อตั๋ว','Ticket or booking still to check']:ledger.length?['รายละเอียดตั๋วและเงื่อนไข','Ticket details and conditions']:['สิ่งที่ต้องทำในช่วงนี้','What to do at this stop'];
 return '<details class="event-actions"><summary><span class="action-icon">🎟</span> '+b(...label)+(tasks.length?' <small>· '+tasks.length+' '+b('งาน','tasks')+'</small>':'')+'</summary>'+ledger.map(x=>compactLedger(x,k)).join('')+(tasks.length?'<div class="event-task-list"><h4>'+b('สิ่งที่ต้องทำ','Actions')+'</h4>'+tasks.map(x=>checklistItem({...x,th:thaiProse(x.th,k)})).join('')+'</div>':'')+'</details>';
}
// Action-oriented headings use the place already stored in the private itinerary.
// Generic action labels are not a separate itinerary, and never supply new times or bookings.
const EVENT_ACTIONS={
 d22:['','เดินทางถึงสถานี','ขึ้นรถไฟไปสถานี','เปลี่ยนรถไฟไปสถานี'],
 d23:['เที่ยวชมพิพิธภัณฑ์','เดินทางไปสวนสัตว์','เที่ยวชมสวนสัตว์'],
 d24:['ฉลองคริสต์มาสอีฟที่','ฉลองคริสต์มาสที่'],d25:['ฉลองวันคริสต์มาสที่'],
 d26:['เดินทางไปสถานี','ขึ้นรถไฟไปสถานี','ฝากกระเป๋าที่สถานี','เดินทางไปพิพิธภัณฑ์','เที่ยวชมพิพิธภัณฑ์','รับประทานอาหารกลางวันที่','เดินทางไปและเตรียมเข้าชม','เข้าชมงานศิลปะที่','เข้าชมนิทรรศการ','ชมวิวจาก','เข้าชมการแสดงแสงที่','กลับไปรับกระเป๋าที่สถานี','เช็กอินโรงแรม','รับประทานอาหารเย็นที่'],
 d27:['เช็กเอาต์และฝากกระเป๋าที่สถานี','เดินเที่ยวถนน','ชมด้านนอกมหาวิหาร','รับประทานอาหารและเที่ยวห้าง','ชมวิวที่','รับกระเป๋าและเตรียมขึ้นรถไฟที่สถานี','ขึ้นรถไฟไปสถานี','เปลี่ยนรถไฟไปสถานี','เช็กอินที่พัก'],
 d28:['เดินทางไปสวน','เดินชมสวน','เตรียมตั๋วเข้าชม','เที่ยวชมปราสาท','รับกระเป๋าที่','เดินไปลานพระราชวัง','ชมพิธีเปลี่ยนเวรยามที่','เที่ยวชมพิพิธภัณฑ์','ชมโบสถ์','เดินทางไปสถานี','ชมโบสถ์','ขึ้นหอคอยโบสถ์','เดินทางไป','เดินเที่ยวและเลือกซื้อของที่','รับประทานอาหารที่'],
 d29:['เดินทางไปปราสาทผ่าน','ซื้อตั๋วและเตรียมเข้าชม','เที่ยวชมปราสาท','เดินทางไป','ชมพิพิธภัณฑ์','เดินทางไปสถานี',''],
 d30:['จัดการสัมภาระที่โรงแรม','เข้าชมหอสมุด','เดินทางต่อจาก','เดินทางไป','เดินชมป้อมปราการ','ชมรูปปั้น','เดินทางไปโบสถ์','เข้าร่วมพิธีที่โบสถ์','เดินทางไปพระราชวัง','ชมคอกม้าหลวงที่','ชมห้องรับรองหลวงที่','ชมครัวหลวงที่','ชมซากปราสาทที่','ออกจากพื้นที่พระราชวัง','แผนสำรอง: ชมหอสมุด'],
 d31:['เดินทางไปสถานี','ขึ้นรถไฟไปสถานี',''],
 d01:['เดินทางไปสถานี','ขึ้นรถไฟไปสถานี','เช็กอินที่พัก','เดินทางไปสวนสนุก','เตรียมตั๋วเข้าสวนสนุก','ชมจุด','เที่ยวชมสวนสนุก','เดินชมทะเลสาบที่'],
 d02:['เช็กเอาต์และจัดการกระเป๋าที่','ฝากกระเป๋าใบใหญ่ที่','เดินทางไป','เที่ยวชม','กลับไปรับกระเป๋าที่','เดินทางไปท่าเรือที่','ขึ้นเรือของ'],
 d03:['ลงเรือที่','ฝากกระเป๋าที่โรงแรม','เที่ยวชมหอสมุด','พักรับประทานอาหารกลางวัน','เดินเที่ยวใจกลางเมืองที่','เดินกลับโรงแรม','เช็กอินโรงแรม','เดินไป','ชมแสงยามเย็นที่','เดินทางไปและเตรียมเข้าชม','เที่ยวชมพิพิธภัณฑ์'],
 d04:['เดินชมสวนประติมากรรม','เช็กเอาต์และรับกระเป๋าที่โรงแรม','เดินทางถึงสถานีรถบัส','ขึ้นรถบัสไปสถานี'],
 d05:['เตรียมการเดินทางจากโรงแรม','เดินชมคลองในเมือง','เดินชมย่าน','เดินชมตลาดปลา','ชมจัตุรัส','เที่ยวชมพิพิธภัณฑ์ศิลปะ','เดินเที่ยวถนน','เดินเลือกซื้อของ'],
 d06:['เดินทางถึงสถานีรถบัส','ขึ้นรถบัสไปสถานี','เดินไปท่าเรือและเตรียมขึ้นเรือที่','ขึ้นเรือข้ามช่องแคบไป','ฝากกระเป๋าที่สถานี','เดินทางไปปราสาท','เที่ยวชมปราสาท','กลับไปรับกระเป๋าที่สถานี','ขึ้นรถไฟไปสถานี','รับกระเป๋าและเข้าพักที่','เดินเที่ยวถนน'],
 d07:['เตรียมจักรยานที่โรงแรม','ปั่นจักรยานไป','เดินชมริมคลอง','ล่องเรือชมคลองกับ','เที่ยวชมชุมชน','คืนจักรยานที่โรงแรม','เดินทางไปและเตรียมเข้าชม','เที่ยวชมพิพิธภัณฑ์','เดินกลับที่พัก'],
 d08:['เช็กเอาต์จากโรงแรม','ขึ้นรถไฟไปสนามบิน','เดินทางกลับโดยเครื่องบินจาก']
};
function activityTitle(h,k,i){
 let old=h.querySelector('.th')?.textContent||h.textContent, en=h.querySelector('.en')?.textContent||h.textContent;
 let place=localPlaceName(old).replace(/ · (?:transfer buffer|exit buffer|arrival and visit|entry & orientation|disembark & transfer|luggage storage|check-out & luggage|check-in|transfer & admission|Blue Hour|เตรียมเข้าชม|รับกระเป๋า|Royal Stables|Royal Reception Rooms|Royal Kitchen|Ruins|Oslo city centre|Terminal 2)$/i,'')
 .replace(/^Walk to /i,'').replace(/\s*\(if open\)/i,'').replace(/, (?:Aarhus|København|Copenhagen|Lyngby)$/i,'').replace(/ · (?:Host stay \/ Hotel cancellations)$/i,'');
 let verb=EVENT_ACTIONS[k]?.[i-1]||'';
 if(/^Dinner with /i.test(place)){place=place.replace(/^Dinner with /i,'').replace(/ and /g,' และ ');verb='รับประทานอาหารเย็นกับ'}
 if(/^New Year[’']s Eve with /i.test(place)){place=place.replace(/^New Year[’']s Eve with /i,'').replace(/ and /g,' และ ');verb='ฉลองปีใหม่กับ'}
 if(/^Lunch · flexible$/i.test(place)||/^Return to hotel$/i.test(place)||/^Shopping$/i.test(place))place='';
 if(/^City canals$/i.test(place))place=localCity(k,'en').split(',')[0];
 if(k==='d26'&&i===8)place=place.replace(/ARoS Aarhus Kunstmuseum/i,'ARoS: Colour Shift');
 if(k==='d26'&&i===11)place=place.replace(/ · /,' ');
 if(k==='d28'&&i===3)place=place.replace(/^Rosenborg$/,'Rosenborg Slot');
 if(k==='d28'&&i===5)place=place.replace(/^Rosenborg$/,'Rosenborg Slot');
 if(k==='d30'&&i===3)place=place.replace(/^Black Diamond$/,'Den Sorte Diamant');
 // Keep the actual navigation name available to the copy button, not the narrative title.
 h.closest('article').dataset.copyName=localPlaceName(en).split(' · ')[0];
 h.innerHTML=b((verb?verb+(place?' ':''):'')+place,en);
}
function dayStay(a,k){
 // The discarded accommodation decision remains in the imported record, not the active daily guide.
 const p=a.querySelector(':scope > p'),heading=a.querySelector(':scope > h3');
 if(!p||!heading||!/(hotel cancellations|ยกเลิกการจอง)/i.test(heading.textContent+' '+p.textContent))return false;
 const pair=companionNames();
 if(!pair)return false;
 heading.innerHTML=b('เข้าพักที่บ้านพักตากอากาศ','Stay at the summerhouse');
 const th=p.querySelector('.th')?.textContent||'',en=p.querySelector('.en')?.textContent||'';
 const dates=th.match(/(?:วันที่|ในวันที่)\s*(\d+\s*[–-]\s*\d+\s*ธันวาคม)/)?.[1];
 p.innerHTML=b('พักที่บ้านพักตากอากาศของ '+pair.join(' และ ')+(dates?' ในวันที่ '+dates:'')+' ตามแผนที่นัดหมายไว้','Stay at the summerhouse arranged by '+pair.join(' and ')+(dates?' for the dates specified in the itinerary.':'.'));
 a.querySelectorAll(':scope > details.story,:scope > .story-link,:scope > button[data-copy]').forEach(x=>x.remove());a.classList.add('stay-card');
 return true;
}
// Source order is structural only. Notes live in the activity where the instruction applies.
// A negative/zero slot indicates a superseded/duplicated administrative note, not a current instruction.
const NOTE_BINDINGS={
 d22:[[2,'ก่อนขึ้นรถไฟ: ตั๋วและเอกสาร','Before boarding: tickets and documents'],[3,'วิธีเปลี่ยนขบวนที่สถานีปลายทาง','How to change trains at the station']],
 d23:[[0]],d24:[],d25:[],
 d26:[[4,'ทางเลือกเมื่อไม่สะดวกเดิน','Alternative to walking'],[0],[0]],
 d27:[[7,'ก่อนเปลี่ยนขบวน: เตรียมสัมภาระและดูชานชาลา','Before changing trains: bags and platform']],
 d28:[[1,'ค่าโดยสารและเงื่อนไขตั๋วรายวัน','Daily transport costs and conditions'],[7,'การจัดเวลาและอาหารก่อนเปลี่ยนเวรยาม','Timing and food before the guard change']],
 d29:[[6,'ทางเลือกหากมีคนนัดรับ','Conditional pickup option'],[1,'ค่าโดยสารสำหรับการเดินทางวันนี้','Transport fare for the day'],[6,'เผื่อเวลาไปถึงจุดนัดหมาย','Allow time to reach the meeting point']],
 d30:[[0],[4,'ค่าโดยสารสำหรับการเดินทางวันนี้','Transport fare for the day'],[10,'เวลาเปิดและลำดับเข้าชมพระราชวัง','Opening hours and palace visit order']],
 d31:[],d01:[[7,'งานคืนนี้: ตรวจข้อความเช็กอินเรือวันรุ่งขึ้น','Tonight: check the ferry check-in message']],
 d02:[[6,'ก่อนขึ้นเรือ: เวลาเช็กอินและเอกสาร','Before boarding: check-in time and documents'],[1,'เงื่อนไขฝากกระเป๋าหลังเช็กเอาต์','Luggage storage after checkout']],
 d03:[],d04:[[1,'วิธีเดินทางไปและกลับจากสวน','Getting to and from the park'],[4,'ข้อกำหนดสัมภาระบนรถบัส','Bus luggage rules']],
 d05:[[2,'กรณีจำเป็นต้องใช้รถโดยสาร','If public transport is needed'],[2,'เส้นทางเดินของวันนี้และแผนสำรอง','Today’s walking route and fallback']],
 d06:[[10,'รับกระเป๋าใบใหญ่ก่อนเข้าที่พัก','Collect checked bags before checking in'],[5,'ต้องฝากกระเป๋าก่อนเข้าปราสาท','Store bags before castle entry'],[2,'ข้อกำหนดสัมภาระบนรถบัส','Bus luggage rules'],[9,'รอบรถไฟสำรองและสิ่งที่ต้องปรับหากล่าช้า','Backup train and adjustments if delayed']],
 d07:[[0],[4,'หากต้องเปลี่ยนเป็นเรือรอบสำรอง','If taking the backup boat']],
 d08:[[1,'รักษาเวลาไปสนามบิน','Protect the airport transfer time'],[3,'ตั๋วเครื่องบินและเวลาเช็กอิน','Flight ticket and check-in time']]
};
function placeDayNotes(section,events,k,good){
 if(!section)return;
 const notes=[...section.querySelectorAll(':scope > aside')],map=NOTE_BINDINGS[k]||[];
 // If an imported file differs from the checked structure, do not attach notes to the wrong event.
 let extra=null;
 const addExtra=(n)=>{if(!extra){extra=document.createElement('details');extra.className='day-context';extra.innerHTML='<summary>'+b('ข้อมูลประกอบการเดินทางของวันนี้','Additional travel context for today')+'</summary>';section.append(extra)}extra.append(n)};
 const same=good&&notes.length===map.length;
 notes.forEach((n,i)=>{
  if(!same){addExtra(n);return;}
  const [slot,th,en]=map[i];if(!slot){n.remove();return;}
  const a=events[slot-1];if(!a){addExtra(n);return;}
  // Older conflicting instructions are retained only in the original private record.
  if(k==='d28'&&i===1){
   n.querySelectorAll('.th,.en').forEach(s=>{if(s.classList.contains('th'))s.textContent=s.textContent.replace(/ใช้พาสที่ซื้อแล้ว/g,'ใช้พาสเมื่อซื้อแล้ว').replace(/ถ้าได้รอบหอ.*$/,'');else s.textContent=s.textContent.replace(/use (?:the )?purchased pass/gi,'use the pass if purchased')})
  }
  if(k==='d26'&&i===0){n.querySelectorAll('.th,.en').forEach(s=>{if(s.classList.contains('th'))s.textContent=s.textContent.replace(/ตั๋วรถไฟและ ARoS[^.]*\.?/,'');else s.textContent=s.textContent.replace(/(?:Train|Rail) and ARoS[^.]*\.?/i,'')})}
  const d=document.createElement('details');d.className='practical-note';d.innerHTML='<summary>'+b(th,en)+'</summary>';
  // The heading above explains the purpose, so the imported label is unnecessary.
  [...n.children].filter(x=>x.tagName==='B'||x.tagName==='STRONG'||/^H[1-6]$/.test(x.tagName)).forEach(x=>x.remove());
  n.className='note-body';d.append(n);
  let before=a.querySelector(':scope > .event-actions,:scope > .story,:scope > .story-link,:scope > .event-links');if(before)before.before(d);else a.append(d);
 });
 // These day-level old planning notices duplicate the latest cards or refer to prior revisions.
 section.querySelectorAll(':scope > p').forEach(p=>{
   if(good&&(['d23','d24','d25','d28','d30'].includes(k)))p.remove();
   else addExtra(p)
 });
 // Gather reference links into a compact, labelled disclosure rather than unlabeled buttons in the timeline.
 const footers=[...section.querySelectorAll(':scope > footer')],loose=[...section.querySelectorAll(':scope > a')];
 const refs=document.createElement('details');refs.className='day-sources';refs.innerHTML='<summary>'+b('แหล่งอ้างอิงของกำหนดการวันนี้','Sources for today’s itinerary')+'</summary>';
 footers.forEach(f=>{f.querySelectorAll('a').forEach(a=>{a.textContent=sourceName(a.href)+' ↗';refs.append(a)});f.remove()});
 loose.forEach(a=>{
  let s=a.textContent.trim();let slot=null;
  if(a.getAttribute('href')?.startsWith('#')){if(/canal|คลอง/i.test(s))slot=4;else if(/glyptotek/i.test(s))slot=8;else if(/กระเป๋า|carry-on|store|luggage/i.test(s)){slot=k==='d31'?2:k==='d01'?3:k==='d02'?1:k==='d06'?10:null;if(k==='d07'){a.remove();return}}}
  if(slot&&events[slot-1]){a.classList.add('context-link');events[slot-1].append(a)}
  else if(/^https?:/i.test(a.href)){a.textContent=sourceName(a.href)+' ↗';refs.append(a)}
  else addExtra(a)
 });
 if(refs.querySelector('a'))section.append(refs);
}
function organizeEventPhotos(a){
 const figures=[...a.querySelectorAll(':scope > figure')];if(!figures.length)return;
 const f=figures[0],caption=f.querySelector('figcaption');
 if(caption){const disclosure=document.createElement('details');disclosure.className='photo-credit-fold';disclosure.innerHTML='<summary>'+b('เครดิตภาพ','Photo credit')+'</summary>';disclosure.append(caption);f.append(disclosure)}
 // Only the existing actual photo is shown. No artificial or generic images are added.
 const first=a.querySelector(':scope > details:not(.photo-credit-fold)');if(first&&first!==f)first.before(f);else {const paragraphs=[...a.querySelectorAll(':scope > p')];if(paragraphs.length)paragraphs.at(-1).after(f);}
}
function eventFooters(a){
 const items=[...a.children].filter(x=>x.matches('a, button[data-copy]'));
 const wrap=document.createElement('div');wrap.className='event-links';
 items.forEach(x=>{if(x.matches('button[data-copy]')){x.innerHTML=b('คัดลอกชื่อสถานที่','Copy place name');if(a.classList.contains('stay-card')){x.remove();return;}}
   wrap.append(x)
 });if(wrap.children.length)a.append(wrap)
}

function buildTimeline(root,k){
 const events=[...root.querySelectorAll('article[data-event-id]')],ledger=data.ticketLedgerR20?.[k]||[],tasks=data.checklist[k]||[],mapping=DAY_BINDINGS[k];
 const good=mapping&&events.length===mapping[0]&&ledger.length===mapping[1].length&&tasks.length===mapping[2].length;
 const title=root.querySelector('#'+k+' > h2');if(title){title.classList.add('city-label');title.innerHTML='<span class="family-heading-date">'+b(familyDate(k),familyDate(k,'en'))+'</span><span class="family-heading-place">'+b(localCity(k,'th'),localCity(k,'en'))+'</span>'}
 events.forEach((a,i)=>{
  a.classList.add('timeline-event');let heading=a.querySelector(':scope > h3'),time=a.querySelector(':scope > time'),pron=a.querySelector(':scope > .pron');
  if(heading){if(!(good&&k==='d22'&&i===0&&dayStay(a,k))) {if(good)activityTitle(heading,k,i+1);else if(!heading.querySelector('.th,.en'))heading.textContent=localPlaceName(heading.textContent);}}
  if(heading&&pron){const reading=pron.querySelector('.th')?.textContent.trim().replace(/^\(|\)$/g,'').replace(/^คำอ่านโดยประมาณ:\s*/,'');heading.dataset.reading=reading||'';pron.remove()}
  let row=a.querySelector(':scope > .tagrow');
  if(row){if(heading)heading.after(row);if(a.dataset.kind==='plan')row.remove()}
  if(time){a.prepend(time);const raw=time.querySelector('.th');if(raw&&/เจ้าภาพ|เจ้าบ้าน/.test(raw.textContent))raw.textContent='ตามเวลานัดหมาย';}
  a.querySelectorAll('details.story,details.more-photos').forEach(d=>d.open=false);
  let ts=good?tasks.filter((_,j)=>mapping[2][j]===i+1):[],ls=good?ledger.filter((_,j)=>mapping[1][j]===i+1):[];
  let html=actionPanel(ls,ts,k);if(html){let before=a.querySelector(':scope > .story,:scope > .story-link');if(before)before.insertAdjacentHTML('beforebegin',html);else a.insertAdjacentHTML('beforeend',html)}
  organizeEventPhotos(a);eventFooters(a);
  // Keep the time and main travel paragraph visible. Supporting story, photo and ticket details remain folded.
 });
 if(!good&&(ledger.length||tasks.length)){root.insertAdjacentHTML('beforeend','<section class="other-actions"><h3>'+b('ตั๋วและสิ่งที่ต้องทำเพิ่มเติมในวันนี้','Other tickets and actions today')+'</h3>'+actionPanel(ledger,tasks,k)+'</section>')}
 const section=root.querySelector('#'+k);placeDayNotes(section,events,k,good);if(good&&k==='d22'&&events[0]?.classList.contains('stay-card')){events[events.length-1].after(events[0]);}
 // Keep topic-specific disclosure titles created by referenceStory.
}
function ticketIndex(){
 return '<h2>'+b('ตั๋ว การจอง และสิ่งที่ต้องทำ','Booking & Tickets Checklist')+'</h2><p>'+b('เลือกวันที่เพื่อดูตั๋วและรายการที่ต้องทำใต้กำหนดการของแต่ละกิจกรรม','Choose a date to find tickets and actions underneath the relevant activity.')+'</p>'+progress(null)+data.days.map(k=>{const items=data.checklist[k],n=items.filter(x=>state.checks[x.id]).length;return '<button class="ticket-day" data-nav="'+k+'"><span><strong>'+dateLabel(k)+'</strong><span>'+city(k)+'</span></span><small>'+n+' / '+items.length+' ›</small></button>'}).join('');
}
// Public, source-backed vocabulary only. Never embeds a family's travel details.
const GLOSSARY={
 'andelskassen foyer':{pron:'แอนเดิลส์คัสเซิน ฟัวเย',th:'โถงด้านหน้าทางเข้าผลงาน As Seen Below ของ James Turrell ภายในพิพิธภัณฑ์ ARoS ชื่อนี้มาจาก Andelskassen ซึ่งเป็นธนาคารผู้สนับสนุนพิพิธภัณฑ์ ไม่ใช่ธนาคารอีกแห่งที่ต้องเดินทางไป',en:'The foyer at the entrance to James Turrell’s As Seen Below inside ARoS, named after the museum’s bank partner Andelskassen. It is not a separate bank location.',doTh:'ให้มองหาชื่อโถงนี้และไปตามชั้นกับเวลาที่ระบุไว้บนตั๋วของเรา รอบชมพระอาทิตย์ขึ้นและตกเริ่มและสิ้นสุดที่โถงนี้',doEn:'Look for this named foyer and follow the floor and arrival time on your ticket. The sunrise and sunset sessions begin and end here.',sources:[['ARoS and Andelskassen Enter Strategic Partnership','https://www.aros.dk/en/press-releases-and-press-contact/press/aros-and-andelskassen-enter-strategic-partnership/'],['foyer — Den Danske Ordbog','https://ordnet.dk/ddo/ordbog/foyeren'],['andelskasse — Den Danske Ordbog','https://ordnet.dk/ddo/ordbog/andelskasse']]},
 'bagagebokse':{pron:'บากาเชอ บ็อกเซอ',th:'คำภาษาเดนมาร์กที่หมายถึงตู้ล็อกเกอร์สำหรับฝากสัมภาระ สถานี Aarhus H มีบริการตู้ประเภทนี้',en:'Danish for luggage lockers; Aarhus H lists them among its station facilities.',doTh:'มองหาป้ายชื่อนี้เมื่อต้องการฝากกระเป๋า ตรวจขนาดตู้ ค่าบริการ และวิธีเปิดรับกระเป๋าจากป้ายจริงก่อนจ่ายเงิน',doEn:'Look for this sign when depositing bags; check the actual size, charge and retrieval instructions before paying.',sources:[['Aarhus Hovedbanegård — DSB','https://www.dsb.dk/stationer/aarhus-h']]},
 'spor':{pron:'สปอร์',th:'ในบริบทของสถานีรถไฟเดนมาร์ก คำนี้หมายถึงรางรถไฟ เลขที่ตามหลังคำนี้คือหมายเลขรางที่ใช้ระบุจุดขึ้นรถ เช่น Spor 3 คือรางหมายเลข 3',en:'In a Danish railway station, this means track; the following number identifies the track used to board, e.g. Spor 3 means track 3.',doTh:'ดูเลขรางบนจอประกาศของสถานี แล้วตรวจหมายเลขขบวนและปลายทางอีกครั้ง เพราะรางอาจเปลี่ยนได้',doEn:'Check the track on the live departure board, then confirm the train number and destination.',sources:[['spor — Den Danske Ordbog','https://www.ordnet.dk/ddo/ordbog/spor']]},
 'as seen below':{pron:'แอส ซีน บิโลว์',th:'ชื่อผลงานศิลปะของ James Turrell ที่ ARoS เป็นห้องรูปโดมซึ่งออกแบบให้ผู้ชมสัมผัสแสง สี และการรับรู้ท้องฟ้า',en:'James Turrell’s dome-shaped artwork at ARoS, designed to change how visitors experience light, colour and the sky.',sources:[['As Seen Below – The Dome, a Skyspace — ARoS','https://www.aros.dk/en/skyspace']]},
 'skyspace':{pron:'สกายสเปซ',th:'คำที่ใช้เรียกพื้นที่ศิลปะของ James Turrell ที่ทำให้ท้องฟ้าและแสงเป็นส่วนหนึ่งของงาน ที่ ARoS มีช่องเปิดบนโดมให้สังเกตการรับรู้สีของท้องฟ้า',en:'A type of artwork by James Turrell in which the sky and light are part of the experience. At ARoS, an aperture in the dome lets visitors observe changing perception of sky colour.',sources:[['As Seen Below – The Dome, a Skyspace — ARoS','https://www.aros.dk/en/skyspace']]},
 'colour shift':{pron:'คัลเลอร์ ชิฟต์',th:'รูปแบบการชม As Seen Below ที่ปิดช่องเปิดสู่ท้องฟ้า แล้วใช้แสงสีภายในให้เราสังเกตว่ารูปร่างและขอบเขตของห้องดูเปลี่ยนไปอย่างไร',en:'A mode of As Seen Below with the sky aperture closed, focusing attention on how interior light and colour change the perceived space.',sources:[['As Seen Below – The Dome, a Skyspace — ARoS','https://www.aros.dk/en/skyspace']]},
 'twilight at sunset':{pron:'ทไวไลต์ แอ็ต ซันเซ็ต',th:'รอบชมงาน As Seen Below ช่วงพระอาทิตย์ตก ช่องเปิดบนโดมเปิดให้เห็นท้องฟ้า ขณะที่แสงในห้องเปลี่ยนสีสัมพันธ์กับแสงธรรมชาติ',en:'The sunset session of As Seen Below, with an open sky aperture and interior lighting that changes as the natural light changes.',doTh:'ไปถึงโถงนัดพบตามเวลาในตั๋ว แล้วสังเกตว่าท้องฟ้าดูเปลี่ยนสีอย่างไรเมื่อแสงในห้องเปลี่ยน',doEn:'Arrive at the meeting foyer as instructed on your ticket; observe how the sky appears to change as the interior light shifts.',sources:[['As Seen Below – The Dome, a Skyspace — ARoS','https://www.aros.dk/en/skyspace'],['ARoS and Andelskassen Enter Strategic Partnership','https://www.aros.dk/en/press-releases-and-press-contact/press/aros-and-andelskassen-enter-strategic-partnership/']]},
 'open sky':{pron:'โอเพิน สกาย',th:'รูปแบบการชม As Seen Below ที่เปิดช่องบนโดมให้มองเห็นท้องฟ้าและสังเกตแสงธรรมชาติ',en:'A mode of As Seen Below with the dome aperture open to the sky and natural light.',sources:[['As Seen Below – The Dome, a Skyspace — ARoS','https://www.aros.dk/en/skyspace']]}
};
// Supplemental public vocabulary; Thai spellings are approximate, not native audio verified.
// Specific place stories are drawn from the existing private R20 guide at runtime, never copied into the public shell.
const EXTRA_READINGS={
 'Hamburg Hauptbahnhof':'ฮัมบวร์ค เฮาพท์บานโฮฟ','Hauptbahnhof':'เฮาพท์บานโฮฟ','Hamburg':'ฮัมบวร์ค',
 'Odense Station':'โอเดนเซอ สแตโชน','Odense St.':'โอเดนเซอ สแตโชน','Slagelse Station':'สลาเอลเซอ สแตโชน','Slagelse St.':'สลาเอลเซอ สแตโชน',
 'Deutsche Bahn':'ดอยท์เชอ บาน','DSB':'เด เอส เบ','København Hovedbanegård':'เคอเบินฮาวน์ โฮเวิดบาเนอกอร์ด','Hovedbanegården':'โฮเวิดบาเนอกอร์เดิน',
 'Silkeborgvej':'ซิลเคอบอร์ไว','Viborgvej':'วีบอร์ไว','ARoS Aarhus Kunstmuseum':'อารอส ออร์ฮูส คุนสต์มูเซเออุม','Via Vai':'เวีย ไว','Bisou':'บีซู',
 'Søndergade':'เซินเนอร์กาเดอ','Skt. Clemens Bro':'ซังต์ เคลเมินส์ โบร','Salling Aarhus':'ซัลลิง ออร์ฮูส','Salling Rooftop':'ซัลลิง รูฟท็อป',
 'Christmas Garden':'คริสต์มาส การ์เดิน','Skywalk':'สกายวอล์ก','Bernstorffsgade':'เบิร์นสตอร์ฟส์กาเดอ','Tietgensgade':'ทีดเงินส์กาเดอ','H.C. Andersens Boulevard':'โฮเซ แอนเดอร์เซินส์ บูเลอวาร์',
 'Danhostel':'แดนโฮสเทล','Otto Mønsteds Plads':'อ็อตโต เมินสเตดส์ พลัส','Nørreport St.':'เนอร์เรอพอร์ต สแตโชน','Nørreport':'เนอร์เรอพอร์ต','Nørre Voldgade':'เนอร์เรอ โวลกาเดอ',
 'Rosenborg':'โรเซินบอร์','Rosenborg Castle':'โรเซินบอร์ คาสเซิล','Frederiksstaden':'เฟรเดอริกส์สแตเดิน','Amalienborg Slotsplads':'อามาลีเอินบอร์ สล็อทส์พลัส','Amalienborg Museum':'อามาลีเอินบอร์ มูเซเออุม',
 'Marmorkirken':'มาร์มอร์เคียร์เคิน','Marble Church':'มาร์เบิล เชิร์ช','Christianshavn St.':'คริสเตียนส์ฮาวน์ สแตโชน','Sankt Annæ Gade':'ซังต์ แอนเนอ กาเดอ','Vor Frelsers Kirke Tårn':'วอร์ เฟรลเซอร์ส เคียร์เคอ ทอร์น','Dantes Plads':'ดันเทส พลัส','Karla':'คาร์ลา',
 'Hillerød St.':'ฮิลเลอร็อด สแตโชน','Lyngby':'ลุงบือ','Sorgenfri St.':'ซอร์เงินฟรี สแตโชน','Sorgenfri':'ซอร์เงินฟรี','Vallensbæk St.':'วาเลินส์เบ็ก สแตโชน','Vallensbæk':'วาเลินส์เบ็ก','Moretti':'โมเร็ตติ','Car Hotel':'คาร์ โฮเทล',
 'Wakeup Copenhagen Bernstorffsgade':'เวคอัป โคเปนเฮเกน เบิร์นสตอร์ฟส์กาเดอ','Wakeup Copenhagen':'เวคอัป โคเปนเฮเกน','The Black Diamond':'เดอะ แบล็ก ไดมอนด์','Black Diamond':'แบล็ก ไดมอนด์',
 'Østerport':'เอิสเตอร์พอร์ต','Emdrup':'เอ็มดรุป','Bispebjerg Torv':'บิสเพอบแยร์ ทอร์ว','Tagensvej':'ทาเงินส์ไว','Skjolds Plads':'สกยอลส์ พลัส',
 'Christiansborg Slot':'คริสเตียนส์บอร์ สล็อท','Christiansborg Palace':'คริสเตียนส์บอร์ แพลเลซ',
 'Vesterbrogade':'เวสเตอร์โบร กาเดอ','Tivoli Gardens':'ทิโวลี การ์เดินส์','Tivoli Lake':'ทิโวลี เลก',
 'Nimb Water Fountains':'นิมบ์ วอเทอร์ เฟาน์เทินส์','Fireflies':'ไฟร์ฟลายส์','Magical Christmas Animation':'แมจิคัล คริสต์มาส แอนิเมชัน','Luminous Planets':'ลูมินัส แพลเน็ตส์','Christmas Illuminations':'คริสต์มาส อิลลูมิเนชันส์',
 'Vesterbro':'เวสเตอร์โบร','Kongens Enghave':'คองเงินส์ เองฮาเวอ','Colbjørnsensgade':'คอลเบียวร์นเซินส์กาเดอ','Carlsberg St.':'คาร์ลส์แบร์ สแตโชน','Carlsberg Byen':'คาร์ลส์แบร์ บือเอิน','Dampfærgevej':'ดัมแฟร์เกอไว',
 'Go Nordic Cruiseline':'โก นอร์ดิก ครูซไลน์','Nordic Pearl':'นอร์ดิก เพิร์ล','Skagerak':'สกาเกอรัก','Skagerrak':'สกาเกอรัก',
 'Oslo Central':'ออสโล เซ็นทรัล','Oslo S':'อุสลู เอส','Oslo sentralstasjon':'อุสลู เซนทราลสตาโชน','Bjørvika':'เบียวร์วีกา','Comfort Hotel Grand Central':'คอมฟอร์ต โฮเทล แกรนด์ เซ็นทรัล',
 'Operahuset i Oslo':'โอเปราฮูเซอ อี อุสลู','Oslo Opera House':'ออสโล โอเปรา เฮาส์','Deichman Bjørvika Library':'ไดช์มัน เบียวร์วีกา ไลบรารี','Vigeland Park':'วีเกอลัน พาร์ก','Vigelandsparken':'วีเกอลันส์พาร์เคิน','Frognerparken':'ฟรองเนอร์พาร์เคิน',
 'Vy Bus4You':'วือ บัส โฟร์ ยู','Vy':'วือ','Göteborg C':'เยอเตอบอร์ย เซ','Göteborg Centralstation':'เยอเตอบอร์ย เซนทราลสตาโชน','Nils Ericsonterminalen':'นิลส์ เอริกซอนเทอร์มินาเลิน','Hyatt Place Gothenburg Central':'ไฮแอท เพลส กอเธนเบิร์ก เซ็นทรัล',
 'Gustav Adolfs torg':'กุสตาฟ อาดอล์ฟส์ ทอร์ย','Haga':'ฮากา','Göteborgs konstmuseum':'เยอเตอบอร์ยส์ คอนสต์มูเซอุม','Gothenburg Museum of Art':'กอเธนเบิร์ก มิวเซียม ออฟ อาร์ต','Avenyn':'อาเวอนืน',
 'Helsingborg C':'เฮลซิงบอร์ย เซ','Helsingborg färjeterminal':'เฮลซิงบอร์ย แฟร์เยเทอร์มินาล','Helsingør St.':'เฮลซิงเออร์ สแตโชน','Kulturværftet':'คุลทัวร์แวร์ฟเทิท','Kystbanen':'คืสต์บาเนิน',
 'Comfort Hotel Vesterbro':'คอมฟอร์ต โฮเทล เวสเตอร์โบร','Comfort Vesterbro':'คอมฟอร์ต เวสเตอร์โบร','Rådhuspladsen':'รอฮูสพลัสเซิน','Frederiksberggade':'เฟรเดอริกส์แบร์กาเดอ','Amagertorv':'อามาเออร์ทอร์ว',
 'Netto-Bådene Nyhavn':'เน็ตโต โบเดอเนอ นือฮาวน์','Glyptotek':'กลืปโตเทก','Glyptoteket':'กลืปโตเทเกิท',
 'Operaen':'โอเปราเอิน','Nytårsaften':'นือทอร์สอัฟเทิน','Juleaften':'ยูเลออัฟเทิน','Jul':'ยูล','København':'เคอเบินฮาวน์','Copenhagen':'โคเปนเฮเกน','Gothenburg':'กอเธนเบิร์ก','Aarhus':'ออร์ฮูส','Odense':'โอเดนเซอ',
 'Palmyra':'พัลไมรา','Cyprus':'ไซปรัส','Etruria':'อีทรูเรีย','Parthian':'พาร์เธียน','Behind the Façade':'บีไฮนด์ เดอะ ฟาซาด','Winter Garden':'วินเทอร์ การ์เดิน','Roof Terrace':'รูฟ เทอร์เรซ','Animals Take the Stage':'แอนิมัลส์ เทก เดอะ สเตจ','First Impressions':'เฟิร์สต์ อิมเพรสชันส์'
};
// Map place aliases to the corresponding complete existing R20 narrative, not an invented summary.
// The same narrative is reused in a popup and its original story; no new travel plan is stored.
const NOTE_TERMS={
 n07:['H.C. Andersens Hus','H.C. Andersen’s House',"H.C. Andersen's House"],
 n08:['Odense ZOO'],n10:['Den Gamle By'],n11:['ARoS','ARoS Aarhus Kunstmuseum','Your rainbow panorama'],n12:['As Seen Below: The Dome, a Skyspace'],
 n13:['Aarhus Domkirke','Aarhus Cathedral'],n14:['Salling Rooftop','Salling Aarhus','Salling','Ryesgade','Søndergade'],n15:['Kongens Have','King’s Garden'],
 n16:['Rosenborg','Rosenborg Slot','Rosenborg Castle','Crown Jewels','Crown Regalia'],n17:['Amalienborg','Amalienborg Museum','Amalienborg Slotsplads','Changing of the Guard'],
 n18:['Frederiks Kirke','Marmorkirken','Marble Church'],n19:['Vor Frelsers Kirke','Vor Frelsers Kirke Tårn','Church of Our Saviour'],
 n20:['Strøget'],n21:['Frederiksborg Slot','Frederiksborg Castle','Frederiksborg'],n22:['Classic Car House'],
 n24:['Den Sorte Diamant','The Black Diamond','Black Diamond'],n25:['Kastellet'],n26:['Den Lille Havfrue','The Little Mermaid'],
 n27:['Grundtvigs Kirke','Grundtvig’s Church'],n28:['Christiansborg','Christiansborg Slot','Christiansborg Palace'],
 n31:['Tivoli','Tivoli Gardens','Tivoli Lake'],n32:['Home of Carlsberg'],n34:['Deichman Bjørvika','Deichman Bjørvika Library'],
 n35:['Karl Johans gate'],n36:['Oslo Opera House','Operahuset i Oslo'],n37:['MUNCH','MUNCH Museum','The Scream'],n38:['Vigeland Park','Vigelandsparken'],
 n39:['Gustav Adolfs torg'],n40:['Haga','Haga Nygata'],n41:['Feskekörka'],n42:['Götaplatsen','Poseidon'],n43:['Göteborgs konstmuseum','Gothenburg Museum of Art'],
 n44:['Kungsportsavenyn','Avenyn'],n46:['Kronborg Slot','Kronborg Castle','Kronborg','Elsinore','Hamlet'],n48:['Nyhavn'],n49:['Christiania'],
 n50:['Netto-Bådene','Netto-Bådene Nyhavn'],n51:['Ny Carlsberg Glyptotek','Glyptotek','Glyptoteket'],
 n52:['Behind the Façade','Winter Garden','Roof Terrace'],n53:['The Power of Fashion in the Roman Empire','The Power of Fashion'],
 n57:['Palmyra','Cyprus','Etruria'],n58:['Animals Take the Stage'],n63:['First Impressions'],
 'canal-01':['Holmens Kirke'],'canal-02':['Børsen'],'canal-03':['Nationalbanken'],'canal-04':['Udenrigsministeriet'],'canal-06':['Holmen'],'canal-07':['Operaen','Copenhagen Opera House'],'canal-08':['Mastekranen'],'canal-09':['Langelinie'],
 'canal-13':['Christianshavns Kanal'],'canal-15':['Frederiksholms Kanal'],'canal-16':['Tøjhusmuseet','Danish War Museum'],'canal-17':['Thorvaldsens Museum'],'canal-18':['Gammel Strand']
};
const PLACE_ALIASES={
 'H.C. Andersen’s House':'H.C. Andersens Hus',"H.C. Andersen's House":'H.C. Andersens Hus','Aarhus Cathedral':'Aarhus Domkirke','King’s Garden':'Kongens Have','Rosenborg Castle':'Rosenborg Slot','Church of Our Saviour':'Vor Frelsers Kirke','Frederiksborg Castle':'Frederiksborg Slot','Grundtvig’s Church':'Grundtvigs Kirke','Kronborg Castle':'Kronborg Slot','Kronborg':'Kronborg Slot'
};
Object.assign(EXTRA_READINGS,{
 'Aarhus Cathedral':'ออร์ฮูส คะธีดรัล','King’s Garden':'คิงส์ การ์เดิน','Crown Jewels':'คราวน์ จูเอลส์','Crown Regalia':'คราวน์ รีกาเลีย','Changing of the Guard':'เชนจิง ออฟ เดอะ การ์ด',
 'Church of Our Saviour':'เชิร์ช ออฟ เอาร์ เซเวียร์','Frederiksborg Castle':'เฟรเดอริกส์บอร์ คาสเซิล','Frederiksborg':'เฟรเดอริกส์บอร์','The Little Mermaid':'เดอะ ลิตเทิล เมอร์เมด','Grundtvig’s Church':'กรุนท์วีส์ เชิร์ช',
 'MUNCH Museum':'มุงค์ มิวเซียม','The Scream':'เดอะ สครีม','Poseidon':'โพไซดอน','Kronborg Castle':'ครอนบอร์ คาสเซิล','Kronborg':'ครอนบอร์','Elsinore':'เอลซินอร์','Hamlet':'แฮมเล็ต',
 'Copenhagen Opera House':'โคเปนเฮเกน โอเปรา เฮาส์','Danish War Museum':'เดนิช วอร์ มิวเซียม','The Power of Fashion in the Roman Empire':'เดอะ พาวเวอร์ ออฟ แฟชั่น อิน เดอะ โรมัน เอ็มไพร์','The Power of Fashion':'เดอะ พาวเวอร์ ออฟ แฟชั่น',
 'As Seen Below: The Dome, a Skyspace':'แอส ซีน บิโลว์ เดอะ โดม อะ สกายสเปซ','Your rainbow panorama':'ยัวร์ เรนโบว์ พาโนรามา'
});
const WEB={
 dsb:['Regional & Inter City trains — VisitCopenhagen','https://www.visitcopenhagen.com/copenhagen/planning/regional-inter-city-trains-gdk499008'],
 db:['Das bedeuten die Symbole im Fahrplan — Deutsche Bahn','https://www.bahn.de/service/fahrplaene/fahrplan-symbole-erklaerung'],
 transport:['Apps for your journey — DOT','https://dinoffentligetransport.dk/en/find-tickets/apps-for-your-journey'],
 journey:['Rejseplanen — Journey planner','https://rejseplanen.dk/bin/query.exe/en'],
 palace:['The historical rooms and halls — Royal Danish Collection','https://denkongeligesamling.dk/en/christiansborg-palace/interior-and-objects/'],
 ar:['As Seen Below — ARoS','https://www.aros.dk/en/skyspace'],
 fashion:['The Power of Fashion in the Roman Empire — Glyptoteket','https://glyptoteket.com/exhibitions/current-exhibitions/power-fashion'],
 roman:['Marble statue of a togatus — The Met','https://www.metmuseum.org/art/collection/search/247105'],
 gothic:['Gothic Art — The Met','https://www.metmuseum.org/essays/gothic-art'],
 ren:['The Rediscovery of Classical Antiquity — The Met','https://www.metmuseum.org/essays/the-rediscovery-of-classical-antiquity'],
 baroque:['Baroque Rome — The Met','https://www.metmuseum.org/essays/baroque-rome'],
 neo:['Neoclassicism — The Met','https://www.metmuseum.org/fr/essays/neoclassicism'],
 imp:['Impressionism: Art and Modernity — The Met','https://www.metmuseum.org/es/essays/impressionism-art-and-modernity']
};
function defineTerm(term,pron,th,en,doTh,doEn,sources){
 GLOSSARY[term.toLowerCase()]={pron,th,en,doTh,doEn,sources};
}
defineTerm('Twilight','ทไวไลต์','ในงาน As Seen Below คำนี้หมายถึงช่วงที่ท้องฟ้าเปลี่ยนจากกลางวันเป็นกลางคืนหรือกลับกัน ศิลปินใช้แสงสีภายในโดมร่วมกับช่องเปิดที่เห็นท้องฟ้าจริง เพื่อทำให้เรารู้สึกว่าสีของท้องฟ้าเปลี่ยนไปแม้ไม่มีสิ่งใดแต่งสีท้องฟ้าจริง ๆ','In As Seen Below, Twilight is a sunrise or sunset session in the open-aperture dome. Interior colours change the way the sky is perceived.','ให้แยกชื่อรอบนี้จาก Colour Shift และตรวจเวลานัดพบในตั๋วของตนเอง ระหว่างชมลองมองขอบช่องเปิดกับผนังพร้อมกัน','Distinguish it from Colour Shift, follow your ticket’s meeting instructions and compare the sky with the surrounding wall.',[WEB.ar]);
defineTerm('Hbf','เฮาพท์บานโฮฟ','อักษรย่อของ Hauptbahnhof ภาษาเยอรมัน หมายถึงสถานีรถไฟหลักของเมือง ไม่ใช่หมายเลขขบวนรถไฟ','German abbreviation for Hauptbahnhof, the main railway station, not a train number.','เมื่อดูจอหรือแผนที่ให้ใช้ชื่อเมืองตามด้วย Hbf และตรวจรางที่ขบวนของเราจะออก','Look for the city plus Hbf on signs, and check your train’s departure track.',[WEB.db]);
defineTerm('Hauptbahnhof','เฮาพท์บานโฮฟ','สถานีรถไฟหลักของเมืองในภาษาเยอรมัน มักเห็นชื่อแบบย่อว่า Hbf ในแอปและบนจอประกาศ','German word for the main railway station, often abbreviated Hbf.','ตรวจชื่อเมือง หมายเลขขบวน และราง ไม่ควรสับสนชื่อสถานีกับชื่อขบวน','Check city, train number and track.',[WEB.db]);
defineTerm('ECE','อีซีอี','ย่อมาจาก Eurocity Express เป็นประเภทขบวนรถไฟทางไกลข้ามประเทศของ Deutsche Bahn ส่วนตัวเลขหลังอักษรย่อเป็นหมายเลขขบวน','Eurocity Express: a Deutsche Bahn long-distance international train category. The following number identifies the train.','ดูตัวอักษรและเลขขบวนให้ตรงกับตั๋ว หากมีการเปลี่ยนขบวนให้สอบถามพนักงานเรื่องสิทธิ์เดินทางก่อนซื้อเพิ่ม','Match the train category and number to your ticket; ask staff about onward validity if the train changes.',[WEB.db]);
defineTerm('IC','ไอซี','ย่อมาจาก InterCity เป็นขบวนรถไฟที่เชื่อมเมืองสำคัญ ตัวเลขต่อท้าย เช่น IC หมายเลขต่าง ๆ ใช้ระบุขบวน ไม่ใช่หมายเลขรางหรือที่นั่ง','InterCity trains link cities. The number following IC identifies the train, not the track or seat.','ตรวจเลขขบวน ปลายทาง เวลาจริง และเลขรางบนจอ หากตั๋วมีข้อมูลที่นั่งให้ตรวจแยกอีกครั้ง','Check train number, destination, live departure track and any separately stated seat details.',[WEB.dsb,WEB.db]);
defineTerm('RE','อาร์อี','ตัวย่อประเภทขบวนรถไฟ ใช้เป็นส่วนหนึ่งของเลขขบวนในการเดินทาง อย่าสับสนเลขขบวนกับหมายเลขชานชาลา','Train-category abbreviation used as part of a service number; it is not the platform number.','ใช้ประเภทและเลขขบวนตามแผนที่มีอยู่ แล้วตรวจจอจริง ไม่ตีความอักษรย่อว่าเป็นสิทธิ์ใช้ตั๋ว','Use the recorded service number and verify the live board; the abbreviation does not establish ticket validity.',[WEB.db,WEB.dsb]);
defineTerm('S-tog','เอส ท็อก','ระบบรถไฟชานเมืองในบริเวณกรุงโคเปนเฮเกน มีสายที่กำกับด้วยตัวอักษร เช่น A หรือ B ต่างจากรถไฟระหว่างเมืองที่ใช้รหัสขบวน','The Copenhagen suburban railway system, with lettered lines such as A and B, distinct from InterCity services.','ตรวจตัวอักษรสาย ปลายทาง และสถานีที่จะลง ไม่จำเป็นต้องตีความว่าตั๋วที่มีใช้ได้กับทุกสายโดยอัตโนมัติ','Check line letter, destination and stop; verify your ticket separately.',[WEB.journey,WEB.transport]);
defineTerm('Rejseplanen','ไรเซอแพลนเนน','เครื่องมือวางแผนการเดินทางสาธารณะในเดนมาร์ก ใช้ดูว่าต้องขึ้นรถอะไร เปลี่ยนรถที่ไหน และควรลงป้ายใด การเห็นเส้นทางในแอปไม่ได้หมายความว่าซื้อตั๋วแล้ว','Denmark’s public transport journey planner; it shows routes, transfers and stops, not proof of ticket purchase.','ค้นหาชื่อจุดเริ่มและปลายทางตามชื่อจริงบนแผนที่ แล้วดูข้อมูลล่าสุดที่จอหรือแอปก่อนขึ้นรถ','Search using the real stop names and recheck live information before boarding.',[WEB.journey]);
defineTerm('Rejsekort','ไรเซอคอร์ต','ระบบชำระค่าเดินทางสาธารณะของเดนมาร์ก ในรูปแบบแอปจะมีการเช็กอินและเช็กเอาต์เพื่อบันทึกการเดินทาง ไม่ใช่พาสท่องเที่ยวแบบเข้าชมพิพิธภัณฑ์รวม','Danish public transport fare system. The app uses check-in and check-out to record travel, rather than being a museum sightseeing pass.','เปิดดูเงื่อนไขและสถานะการใช้งานจริงในแอปของตนเอง ยังไม่ถือว่าใช้ได้หากไม่ผ่านการตั้งค่าหรือยืนยันตามที่ผู้ให้บริการกำหนด','Check actual app setup and fare conditions; do not assume eligibility or availability.',[WEB.transport]);
defineTerm('Rejsebillet','ไรเซอบิลเลิท','แอปสำหรับค้นหาและซื้อตั๋วเดินทางสาธารณะในเดนมาร์ก ต่างจากวิธีเช็กอินและเช็กเอาต์ใน Rejsekort','Danish public transport ticket-purchase app, distinct from Rejsekort check-in/check-out.','เลือกต้นทาง ปลายทาง ผู้เดินทาง และเงื่อนไขตามตั๋วจริงก่อนชำระเงิน','Check route, passengers and ticket conditions before paying.',[WEB.transport]);
defineTerm('Kystbanen','คืสต์บาเนิน','ชื่อทางรถไฟสายชายฝั่งที่เชื่อม København H กับ Helsingør สถานีตามเส้นทางมีหลายแห่ง ชื่อนี้บอกแนวเส้นทาง ไม่ใช่เลขขบวน','Coastal railway connecting Copenhagen Central and Helsingør. The name identifies the line, not a train number.','ดูเที่ยวที่ออกจริงและจุดลงตามแผน ตรวจสิทธิ์ตั๋วแยกต่างหาก','Check actual departure and destination and confirm ticket validity separately.',[['Snekkersten Station — DSB','https://www.dsb.dk/stationer/snekkersten']]);
defineTerm('färjeterminal','แฟร์เยเทอร์มินาล','คำภาษาสวีเดนหมายถึงอาคารหรือพื้นที่ท่าเรือสำหรับผู้โดยสารเรือข้ามฟาก ไม่ใช่ชานชาลารถไฟ แม้สถานีรถไฟและท่าเรือจะอยู่ใกล้กันก็ตาม','Swedish for ferry terminal, the passenger boarding area for ferries, not a train platform.','มองหาป้ายเรือข้ามฟากและตรวจปลายทางที่ท่าเรือ','Look for ferry signs and confirm the destination at the terminal.',[['Ferries and ports — Øresundslinjen','https://www.oresundslinjen.com/about-us/ferries-and-ports']]);
defineTerm('Øresundslinjen','เออเรอซุนส์ลินเยิน','ชื่อผู้ให้บริการเรือข้ามช่องแคบ Øresund ระหว่าง Helsingør ฝั่งเดนมาร์กกับ Helsingborg ฝั่งสวีเดน ทั้งสองเมืองมีชื่อคล้ายกันแต่เป็นคนละประเทศ','Ferry operator crossing Øresund between Helsingør, Denmark, and Helsingborg, Sweden. The cities are in different countries.','ตรวจว่าท่าเรือและทิศทางที่กำลังขึ้นตรงกับปลายทางของตนเอง ก่อนพิจารณาซื้อตั๋ว','Verify the departure terminal and direction before buying a ticket.',[['Ferries and ports — Øresundslinjen','https://www.oresundslinjen.com/about-us/ferries-and-ports']]);
defineTerm('Øresund','เออเรอซุนด์','ช่องแคบระหว่างเดนมาร์กกับสวีเดน เมือง Helsingør และ Helsingborg อยู่คนละฝั่งของช่องแคบ ช่วยอธิบายว่าทำไมปราสาทริมทะเลและเส้นทางเรือในภูมิภาคนี้จึงสำคัญ','The strait between Denmark and Sweden. Helsingør and Helsingborg stand on opposite shores, explaining the historical significance of the coastal castles and ferry route.','ลองสังเกตว่ามองเห็นฝั่งตรงข้ามจากบริเวณท่าเรือได้หรือไม่ ทั้งนี้ขึ้นกับทัศนวิสัย','Look for the opposite shore when visibility allows.',[['Ferries and ports — Øresundslinjen','https://www.oresundslinjen.com/about-us/ferries-and-ports'],['Kronborg Castle — UNESCO','https://whc.unesco.org/en/list/696/']]);
defineTerm('Musikandagt','มูซิกอันดักต์','คำภาษาเดนมาร์กหมายถึงศาสนกิจหรือช่วงใคร่ครวญความเชื่อที่ใช้ดนตรีเป็นส่วนสำคัญ โบสถ์ Grundtvigs Kirke อธิบายว่ากิจกรรมมีดนตรีออร์แกน การสะท้อนความคิด และการร้องเพลงสวดร่วมกัน จึงไม่ใช่คอนเสิร์ตเพื่อความบันเทิงอย่างเดียว','A musical devotional gathering. Grundtvigs Kirke describes organ music, reflection and communal hymns, so it is not simply a concert.','นั่งฟังอย่างสุภาพ ไม่รบกวนผู้ร่วมศาสนกิจ และปฏิบัติตามคำแนะนำของโบสถ์','Listen quietly, respect worshippers and follow the church’s instructions.',[['Musikandagt — Grundtvigs Kirke','https://www.grundtvigskirke.dk/musik/musikandagter']]);
defineTerm('Royal Stables','รอยัล สเตเบิลส์','คอกม้าหลวงช่วยให้เข้าใจว่าในอดีตก่อนมีรถยนต์ ม้าและรถม้าเป็นส่วนสำคัญของการเดินทางและพิธีการราชสำนัก นอกจากพาหนะแล้ว เครื่องแต่งกายและอุปกรณ์ม้ายังแสดงความเป็นทางการของพิธีด้วย','The Royal Stables explain the importance of horses and carriages in court transport and ceremony before cars. Equipment and presentation also signal the formality of royal events.','สังเกตรถม้า เครื่องเทียมม้า และการจัดพื้นที่ ดูป้ายประกอบเพื่อแยกของที่ใช้จริงจากสิ่งที่จัดแสดง','Look at carriages, harnesses and the arrangement of the stable; consult labels for each object.',[WEB.palace]);
defineTerm('Royal Kitchen','รอยัล คิทเชิน','ครัวหลวงเป็นพื้นที่เบื้องหลังพิธีและงานเลี้ยงของราชสำนัก ช่วยให้เห็นว่าการรับรองแขกสำคัญไม่ได้มีเฉพาะกษัตริย์หรือห้องโถงงดงาม แต่ต้องอาศัยผู้เตรียมอาหาร อุปกรณ์ และการจัดการจำนวนมาก','The Royal Kitchen reveals the labour behind court banquets: cooks, equipment, provisioning and coordination made ceremonial hospitality possible.','สังเกตขนาดเครื่องครัว พื้นที่จัดเตรียม และป้ายที่เล่าการทำงานเบื้องหลัง','Notice the scale of utensils, preparation areas and interpretation of service work.',[WEB.palace]);
defineTerm('Royal Reception Rooms','รอยัล รีเซพชัน รูมส์','ห้องรับรองหลวงคือพื้นที่ที่ราชวงศ์ใช้ปฏิบัติหน้าที่ของรัฐและรับรองแขก ไม่ใช่ห้องนั่งเล่นส่วนตัว การตกแต่ง ห้องต่อเนื่อง และสิ่งของพิธีการสื่อเกียรติยศและความสัมพันธ์ระหว่างรัฐ','The Royal Reception Rooms are used for state functions and official hospitality, rather than private living rooms. Their decoration conveys status and diplomatic ceremony.','สังเกตความแตกต่างของห้องรับรองกับห้องพักส่วนตัว และอ่านความหมายของพรมหรือภาพประดับผ่านป้าย','Compare ceremonial and private spaces and read the interpretation of tapestries and decoration.',[WEB.palace]);
defineTerm('Great Hall','เกรต ฮอลล์','ห้องโถงใหญ่ของ Christiansborg เป็นพื้นที่พิธีการ ภายในมีพรมแขวนผนังซึ่งเล่าเรื่องประวัติศาสตร์เดนมาร์กผ่านภาพหลายยุค พรมไม่ใช่หลักฐานภาพถ่ายจากเหตุการณ์เก่า แต่เป็นการตีความประวัติศาสตร์ผ่านงานศิลปะ','The Great Hall at Christiansborg is a ceremonial space with tapestries that interpret Danish history across periods. They are artworks, not documentary photographs of past events.','มองหาฉากและบุคคลจากยุคต่าง ๆ แล้วอ่านป้ายเพื่อเข้าใจเรื่องที่ศิลปินเลือกเล่า','Look for scenes from different periods and read the labels to understand the historical interpretation.',[WEB.palace,['Bjørn Nørgaard’s tapestries — Royal Danish Collection','https://denkongeligesamling.dk/en/christiansborg-palace/the-palaces-history/bjoern-noergaards-tapestries/']]);
defineTerm('Ruins','รูอินส์','ในบริบท Christiansborg หมายถึงซากสิ่งก่อสร้างในชั้นใต้ดินจากอาคารที่เกิดก่อนพระราชวังปัจจุบัน แสดงว่าพื้นที่นี้ผ่านการสร้างและเปลี่ยนแปลงหลายครั้ง ไม่ใช่เพียงซากห้องของอาคารบนดินที่เห็นในวันนี้','At Christiansborg, the Ruins are remains of earlier structures beneath the present palace, showing how the site changed across centuries.','สังเกตระดับพื้น ร่องรอยกำแพง และคำอธิบายว่าแต่ละส่วนเป็นของอาคารยุคใด','Observe levels, wall remains and labels identifying different phases.',[['The ruins under Christiansborg Palace — Royal Danish Collection','https://denkongeligesamling.dk/en/christiansborg-palace/interior-and-objects/the-ruins-under-christiansborg-palace/']]);
defineTerm('Fabergé','ฟาแบร์เช','ชื่อที่สัมพันธ์กับงานช่างอัญมณีของราชสำนักรัสเซีย สิ่งของประเภทนี้มีคุณค่าจากฝีมือ วัสดุ และบริบทการมอบของขวัญหรือสะสมในราชวงศ์ ไม่ใช่เพียงเครื่องประดับราคาแพง','Name associated with Russian imperial jewellery and decorative art. Objects can reveal craftsmanship, materials and the culture of court gifts and collecting.','มองหาป้ายที่ระบุวัสดุ ผู้ออกแบบ และที่มา อย่าอนุมานว่างานทุกชิ้นเป็นไข่อีสเตอร์หรือเป็นของราชวงศ์โดยไม่อ่านป้าย','Read labels for materials, maker and provenance; not every object is an imperial Easter egg.',[['Amalienborg Museum — Royal Danish Collection','https://denkongeligesamling.dk/en/amalienborg-museum']]);
defineTerm('Nimb','นิมบ์','อาคารสีขาวใน Tivoli ที่มีรูปแบบสถาปัตยกรรมแบบมัวร์ คำนี้ใช้เรียกโรงแรมและร้านอาหารภายในกลุ่มอาคาร ไม่ได้หมายถึงชื่อเครื่องเล่น รูปร่างซุ้มโค้งและยอดประดับช่วยให้ตัวอาคารโดดเด่น','The white Moorish-style palace in Tivoli houses the Nimb boutique hotel and dining venues; Nimb is not a ride.','สังเกตซุ้มโค้งและยอดประดับจากพื้นที่ที่เปิดให้ชม การเห็นอาคารจากสวนไม่ได้ยืนยันสิทธิ์เข้าพื้นที่โรงแรมหรือร้านอาหาร','Notice the arches and ornament from accessible areas; seeing the building does not establish access to the hotel or restaurants.',[['Nimb — Tivoli','https://www.tivoli.dk/en/venues/nimb']]);
defineTerm('Elephant Gate','เอเลเฟินต์ เกต','ประตูช้างเป็นจุดสังเกตของย่านโรงเบียร์ Carlsberg เดิม ตัวประตูใช้รูปช้างหินเป็นส่วนประกอบอาคาร จึงช่วยให้มองเห็นว่าผู้สร้างใช้สถาปัตยกรรมและสัญลักษณ์สร้างเอกลักษณ์ให้พื้นที่อุตสาหกรรม','A distinctive gate in the former brewery district, using stone elephants as architectural supports and iconography.','ลองสังเกตว่ารูปช้างสัมพันธ์กับช่องทางเข้าและโครงอาคารอย่างไร','Look at how the elephants relate to the gateway and building structure.',[['Guide to the Carlsberg City District — Home of Carlsberg','https://homeofcarlsberg.com/stories/guide-to-carlsberg-byen/']]);
defineTerm('Juleaften','ยูเลออัฟเทิน','คืนก่อนวันคริสต์มาสในภาษาเดนมาร์ก ตามประเพณีเดนมาร์ก การฉลองคริสต์มาสของครอบครัวมักให้ความสำคัญกับช่วงเย็นวันที่ 24 ธันวาคม เช่น กินอาหารร่วมกันและแลกของขวัญ ขนบแต่ละครอบครัวอาจแตกต่างกัน','Danish Christmas Eve. Family celebrations commonly emphasise the evening of 24 December, with meals and gifts; every family may practise differently.','ร่วมกิจกรรมตามที่ครอบครัวนัดหมาย ไม่ควรคาดว่าทุกบ้านมีธรรมเนียมเหมือนกัน','Follow the family’s arrangements rather than assuming every household follows the same customs.',[['Christmas traditions in Denmark — VisitDenmark','https://www.visitdenmark.com/denmark/inspiration/christmas/traditions']]);
defineTerm('Jul','ยูล','คำภาษาเดนมาร์กหมายถึงคริสต์มาสและช่วงเทศกาลที่เกี่ยวข้องกับคริสต์มาส ไม่จำกัดเฉพาะกิจกรรมในโบสถ์ เพราะมีทั้งประเพณีทางศาสนาและธรรมเนียมครอบครัว','Danish word for Christmas and the Christmas season, including both religious and household customs.','สังเกตการตกแต่งและประเพณีของบ้านที่ไปเยือนโดยไม่เหมารวมว่าเป็นธรรมเนียมของทุกคน','Observe the particular household’s customs without generalising.',[['Christmas traditions in Denmark — VisitDenmark','https://www.visitdenmark.com/denmark/inspiration/christmas/traditions']]);
defineTerm('Nytårsaften','นือทอร์สอัฟเทิน','หมายถึงคืนส่งท้ายปีเก่าในภาษาเดนมาร์ก เป็นช่วงเปลี่ยนจากปีเก่าสู่ปีใหม่ ธรรมเนียมฉลองแตกต่างกันตามครอบครัวและสถานที่','Danish for New Year’s Eve, marking the transition into the new year; customs vary.','','',[['Spend New Year’s Eve in Denmark — VisitDenmark','https://www.visitdenmark.com/denmark/inspiration/seasons/new-years-eve']]);
defineTerm('Tax Refund','แท็กซ์ รีฟันด์','การขอคืนภาษีมูลค่าเพิ่มบางส่วนจากสินค้าที่เข้าเงื่อนไขเมื่อเดินทางออกจากสหภาพยุโรป ผู้เดินทางต้องมีคุณสมบัติและเอกสารตามที่กำหนด ไม่ใช่ส่วนลดที่ได้อัตโนมัติจากทุกใบเสร็จ','A potential VAT refund for eligible goods when leaving the EU; eligibility and documentation must be checked. Not every receipt qualifies.','เก็บใบเสร็จและเอกสารจากร้านค้า แยกสินค้าที่อาจต้องแสดงต่อเจ้าหน้าที่ และตรวจขั้นตอนของผู้ให้บริการจริงก่อนโหลดกระเป๋า','Keep receipts and shop paperwork, identify goods that may need inspection, and verify the actual process before checking luggage.',[['VAT refunds in Copenhagen Airport','https://www.cph.dk/en/shopping-dining/shopping-options/customs-regulations-vat-refunds']]);
defineTerm('Gothic','กอทิก','ศิลปะและสถาปัตยกรรมยุโรปยุคกลางรูปแบบหนึ่ง ซึ่งโบสถ์ขนาดใหญ่จำนวนมากใช้ซุ้มโค้งแหลม โครงสร้างที่เน้นความสูง และหน้าต่างขนาดใหญ่เพื่อสร้างพื้นที่ที่สว่างและสูงโปร่ง ความคล้ายภายนอกอย่างเดียวไม่ได้หมายความว่าอาคารต้องสร้างในยุคกลาง เช่น โบสถ์สมัยใหม่อาจนำรูปแบบนี้มาปรับใช้','A medieval European architectural and artistic style associated with pointed arches, height and large windows. Later buildings may revive Gothic forms without being medieval themselves.','สังเกตโค้งแหลม แนวเสา หน้าต่าง และความสูงของเพดาน แล้วอ่านประวัติการก่อสร้างเพื่อแยกยุคจริงกับการอ้างอิงรูปแบบ','Compare the arches, vertical lines, windows and roof height; read building history to distinguish original Gothic from later revival.',[WEB.gothic]);
defineTerm('Renaissance','เรอเนซองส์','ยุคฟื้นฟูศิลปวิทยาในยุโรปคือช่วงที่ศิลปินและนักคิดหันมาศึกษาแบบอย่างกรีกและโรมันโบราณ ตลอดจนสัดส่วนของร่างกายมนุษย์และระเบียบของอาคาร ความรู้เหล่านี้ถูกนำมาประยุกต์กับราชสำนักและสังคมยุคใหม่ ไม่ใช่การคัดลอกอาคารโบราณตรง ๆ','The Renaissance saw renewed study of classical antiquity, human proportion and ordered composition, adapted by artists and patrons to their own society.','มองหาการจัดองค์ประกอบที่มีระเบียบ รูปทรงสัดส่วน และรายละเอียดอาคาร แต่ใช้ป้ายสถานที่ยืนยันว่ายุคใด','Look for ordered composition and proportion, and confirm the building’s period from its interpretation.',[WEB.ren]);
defineTerm('Medieval','มีเดียเวิล','คำภาษาอังกฤษหมายถึงยุคกลางของยุโรป เป็นช่วงกว้างหลายร้อยปีระหว่างโลกโบราณกับยุคใหม่ตอนต้น ในยุคนั้นศาสนาคริสต์ ราชวงศ์ และสถาบันท้องถิ่นมีบทบาทสำคัญต่อการก่อสร้างและการใช้พื้นที่','English term for the European Middle Ages, a broad period between antiquity and the early modern era. Religion, rulers and local institutions shaped buildings and society.','อย่าเข้าใจว่าโบสถ์หรือปราสาททุกแห่งที่หน้าตาเก่ามาจากยุคกลาง เพราะอาคารอาจมีการสร้างใหม่และบูรณะหลายครั้ง','Do not assume every old-looking church or castle is medieval; buildings can be rebuilt and restored.',[WEB.gothic]);
defineTerm('Baroque','บาโรก','ศิลปะและสถาปัตยกรรมที่เน้นการเคลื่อนไหว ความยิ่งใหญ่ และการใช้แสงหรือพื้นที่เพื่อสร้างอารมณ์ เกิดขึ้นในบริบทศาสนาและการอุปถัมภ์ของชนชั้นนำในยุโรป รูปแบบนี้สื่อพลังและความสำคัญของผู้ว่าจ้างอาคารหรือผลงาน','A style using movement, grandeur and dramatic treatment of light and space, shaped by religious and elite patronage.','ลองเปรียบเทียบห้องหรืออาคารที่ประดับอย่างมีจังหวะและสร้างความรู้สึกอลังการกับรูปแบบที่เคร่งครัดเรื่องสัดส่วน','Compare dramatic ornament and spatial effects with more restrained compositions.',[WEB.baroque]);
defineTerm('Neoclassicism','นีโอคลาสซิซึม','แนวศิลปะที่หันกลับไปศึกษารูปแบบกรีกและโรมันโบราณอีกครั้ง โดยมักให้ความสำคัญกับความเรียบ สัดส่วน และท่าทางที่สื่อคุณธรรมตามอุดมคติ ต่างจากการสร้างงานในยุคกรีกหรือโรมันจริงเพราะเป็นการตีความจากยุคหลัง','A later revival of classical Greek and Roman models, often emphasising clarity, proportion and idealised conduct. It is not ancient classical art itself.','เปรียบเทียบรูปปั้นในพิพิธภัณฑ์กับผลงานยุคโบราณและอ่านวันที่สร้างก่อนสรุปว่าเป็นของยุคใด','Compare later sculptures with ancient works and read dates before identifying their period.',[WEB.neo]);
defineTerm('Impressionism','อิมเพรสชันนิซึม','แนวศิลปะฝรั่งเศสคริสต์ศตวรรษที่ 19 ที่ให้ความสำคัญกับผลของแสง สี และชีวิตร่วมสมัยในแต่ละขณะ รอยพู่กันที่มองเห็นในภาพไม่ได้แปลว่าศิลปินวาดไม่เสร็จ แต่ช่วยสร้างความรู้สึกของการมองสิ่งหนึ่งในช่วงเวลาหนึ่ง','Nineteenth-century French art exploring light, colour and modern life. Visible brushstrokes can convey a momentary impression rather than an unfinished picture.','ลองมองภาพใกล้ ๆ เพื่อเห็นรอยสี แล้วถอยออกมาดูว่าสีและแสงรวมตัวเป็นภาพอย่างไร','Study the paint marks close up, then step back to see how they combine into an impression.',[WEB.imp]);
defineTerm('toga','โทกา','ผ้าคลุมขนาดใหญ่ในสังคมโรมันโบราณที่สัมพันธ์กับเครื่องแต่งกายทางการของพลเมืองชายในบริบทเฉพาะ ไม่ใช่เครื่องแต่งกายแบบเดียวของทุกคน ภาพบุคคลที่สวมโทกาอาจบอกบทบาทหรืออุดมคติที่ผู้สร้างต้องการสื่อ','Large draped garment associated with formal dress for Roman male citizens in specific contexts, not everyday clothing for everyone. Portraits in togas can communicate social role and ideals.','มองรอยพับและวิธีคลุมไหล่ เปรียบเทียบกับเสื้อทูนิกด้านใน แล้วอ่านป้ายวัตถุว่าระบุสถานะของบุคคลไว้หรือไม่','Examine the folds and draping, compare with the tunic beneath, and check the object label for social status.',[WEB.roman,WEB.fashion]);
defineTerm('tunic','ทูนิก','เสื้อของโลกโรมันที่ใช้ได้ทั่วไปกว่าผ้าคลุมโทกา เสื้อทูนิกมีหลายรูปแบบและผู้คนต่างฐานะอาจสวมต่างกัน วัสดุและการตกแต่งจึงช่วยให้เข้าใจบทบาทและสถานะได้ แต่ต้องดูบริบทจากหลักฐานประกอบ','A more widely worn Roman garment than the toga. Tunics varied in material and decoration, which could convey role and status within particular contexts.','สังเกตความยาว รอยพับ และเครื่องประดับ แยกสิ่งที่เห็นจริงบนประติมากรรมออกจากการตีความ','Look at length, folds and decoration; distinguish visible evidence from interpretation.',[WEB.roman,WEB.fashion]);
defineTerm('Your rainbow panorama','ยัวร์ เรนโบว์ พาโนรามา','ชื่อผลงานทางเดินวงแหวนกระจกสีบนหลังคา ARoS งานของ Olafur Eliasson ให้ผู้ชมเดินมองเมืองผ่านกระจกสีที่เปลี่ยนไปตามตำแหน่งที่ยืน เมืองจริงยังอยู่เหมือนเดิม แต่ประสบการณ์การมองเมืองของแต่ละคนเปลี่ยนไปตามสี แสง และการเคลื่อนตัว','Olafur Eliasson’s circular coloured-glass walkway on the roof of ARoS. The city remains the same while its appearance changes as the viewer moves through coloured light.','ลองมองอาคารเดิมผ่านกระจกคนละสี แล้วสังเกตความรู้สึกที่เปลี่ยนไป ไม่ใช่เพียงถ่ายภาพวิวจากหลังคา','Compare the same building through different colours and observe how perception changes.',[['Your rainbow panorama — ARoS','https://www.aros.dk/en/aros-collection/olafur-eliasson-your-rainbow-panorama-2011/']]);
defineTerm('Royal Palace Pass','รอยัล แพลเลซ พาส','ตั๋วเข้าชมรวมของ Royal Danish Collection ครอบคลุม Rosenborg Castle, Amalienborg Museum และ Christiansborg Palace ตามเงื่อนไขของผู้ขาย ไม่ใช่ตั๋วเดินทางสาธารณะ และไม่ได้หมายความว่าการจองรอบที่ต้องจองแยกเสร็จแล้ว','A combined admission ticket to Rosenborg, Amalienborg Museum and Christiansborg under the seller’s conditions. It is not a transport ticket or proof of a separate time-slot reservation.','ตรวจสถานะซื้อตั๋ว ระยะเวลาใช้ และรอบเข้าชมที่ต้องจองแยกกับหลักฐานจริงก่อนใช้','Confirm actual purchase, validity and separately required reservations before use.',[['Royal Palace Pass — Royal Danish Collection','https://denkongeligesamling.dk/en/tickets/royal-palace-pass']]);
defineTerm('Copenhagen Card','โคเปนเฮเกน การ์ด','บัตรท่องเที่ยวของโคเปนเฮเกนที่มีผลิตภัณฑ์หลายประเภท แต่ละประเภทมีรายการสถานที่และขอบเขตการเดินทางต่างกัน จึงควรอ่านชื่อประเภทที่แน่นอนก่อนเปรียบเทียบความคุ้มค่า','Copenhagen’s sightseeing-card family has different products with different attractions and transport inclusions. Check the exact product before comparing value.','อย่าถือว่าบัตรนี้ซื้อแล้วหรือใช้ได้กับทุกรายการในแผน ให้ตรวจบัตรจริงกับเว็บไซต์ของผู้ขาย','Do not assume it has been purchased or covers every itinerary item; check the exact card with the seller.',[['Copenhagen Card — Discover','https://www.copenhagencard.com/view/free-public-transportation?lang=EN']]);
defineTerm('City Pass','ซิตี้ พาส','ตั๋วเดินทางสาธารณะสำหรับผู้เดินทางในเขตที่กำหนดของโคเปนเฮเกน มีหลายขอบเขตและช่วงเวลา ไม่ใช่บัตรเข้าชมพิพิธภัณฑ์','Public transport pass for specified Copenhagen areas and durations, not museum admission.','ตรวจแผนที่เขต ระยะเวลา และจำนวนผู้ใช้ให้ตรงกับเส้นทางที่เลือกจริง','Verify zones, validity and passengers for the actual route.',[['City Pass — DOT','https://dinoffentligetransport.dk/en/find-tickets/day-tickets/city-pass']]);
defineTerm('Carry-on','แครีออน','กระเป๋าที่ผู้เดินทางนำติดตัวขึ้นห้องโดยสารเครื่องบิน ต่างจากกระเป๋าที่ส่งโหลดใต้ท้องเครื่อง ในแผนการเดินทางคำนี้ช่วยแยกกลุ่มกระเป๋าที่ต้องอยู่กับผู้เดินทางออกจากกลุ่มที่ฝากไว้','Cabin baggage carried on board, distinct from checked baggage. In a travel plan it distinguishes bags kept with travellers from stored bags.','ตรวจจำนวน ขนาด และน้ำหนักตามตั๋วและกฎของสายการบินจริง รวมทั้งตรวจว่าเก็บเอกสารสำคัญไว้กับตัว','Verify the actual ticket and airline allowances and keep essential travel documents accessible.',[['Cabin Baggage Rules — Emirates','https://www.emirates.com/uk/english/before-you-fly/baggage/cabin-baggage-rules/']]);
defineTerm('DSB 1','เด เอส เบ หนึ่ง','ชื่อบริการชั้นหนึ่งของ DSB ซึ่งเป็นคนละเรื่องกับการมีเลขที่นั่งสำรอง ตั๋วโดยสารและการสำรองที่นั่งอาจเป็นรายการแยกกันตามผู้ให้บริการและเงื่อนไขตั๋ว','DSB first-class service; this is distinct from having a reserved seat. Fare and reservations may be separate under the applicable conditions.','ใช้เฉพาะสิทธิ์ที่ปรากฏบนตั๋วของตนเอง ตรวจที่นั่งและขบวนแยกกัน','Rely only on your actual ticket and check the reserved seat and train separately.',[['DSB 1’ addon — DSB','https://www.dsb.dk/en/all-tickets/dsb1-addon']]);
defineTerm('1. Klasse','แอร์สเตอ คลาสเซอ','ภาษาเยอรมันหมายถึงชั้นโดยสารที่หนึ่ง คำนี้บอกชั้นของตั๋ว ไม่ใช่เลขตู้รถหรือเลขที่นั่ง หากต้องการทราบสิทธิ์อื่นต้องอ่านจากเงื่อนไขของตั๋วจริง','German for first class. This identifies the booked class rather than a carriage or seat number; other rights depend on the actual ticket.','ตรวจชั้น รถขบวน ตู้ และที่นั่งตามเอกสารที่มี หากมีความเปลี่ยนแปลงให้ถามพนักงานก่อนชำระเพิ่ม','Check class, train, carriage and seat against your documents; ask staff if changes occur.',[WEB.db]);
Object.assign(EXTRA_READINGS,{
 'Färjeterminal':'แฟร์เยเทอร์มินาล','Helsingborg färjeterminal':'เฮลซิงบอร์ย แฟร์เยเทอร์มินาล','Øresundslinjen':'เออเรอซุนส์ลินเยิน','Øresund':'เออเรอซุนด์','MUNCH Museum':'มุงค์ มิวเซียม',
 'Blue Hour':'บลู อาวร์','The Nutcracker':'เดอะ นัตแครกเกอร์','Nordic Pearl':'นอร์ดิก เพิร์ล','Royal Palace Pass':'รอยัล แพลเลซ พาส','Copenhagen Card':'โคเปนเฮเกน การ์ด','City Pass':'ซิตี้ พาส','Bounce':'เบานซ์','DSB Check-in':'เด เอส เบ เช็กอิน','Billetto':'บิเลตโต',
 'Københavns Lufthavn':'เคอเบินฮาวน์ส ลุฟต์ฮาวน์','Kastrup':'คาสตรุป','Hovedbanegård':'โฮเวิดบาเนอกอร์ด','Tårn':'ทอร์น','Metro':'เมโทร','Marmorkirken St.':'มาร์มอร์เคียร์เคิน สแตโชน'
});
const RELATED_NOTE_IDS={
 n10:['n03'],n16:['n01','n02'],n17:['n01'],n18:['n03','n04'],n19:['n04'],n21:['n02','n03'],n25:['n02'],n27:['n04'],n28:['n01'],n29:['n01'],n46:['n02'],n51:['n05'],n53:['n05','n66'],
 'canal-02':['n02'],'canal-13':['n02'],'canal-19':['n01']
};
function noteForTerm(term,card){
 let id=TERM_NOTES.get(term.toLowerCase());
 if(term.toLowerCase()==='strøget'&&(page==='d27'||card?.textContent.includes('Aarhus')))id='n14';
 return id?privateNote(id):null;
}
const TERM_NOTES=new Map(Object.entries(NOTE_TERMS).flatMap(([id,terms])=>terms.map(t=>[t.toLowerCase(),id])));
function privateNote(id){if(!id)return null;return (data?.culturalNotesR20||[]).find(n=>n.id===id)||(data?.canalNotesR20||[]).find(n=>n.id===id)}
function cleanNoteText(s){return String(s||'').split(/\n\s*(?:แหล่ง(?:อ่านเพิ่มเติม)?\s*:|Official \/ reference source|Sources?\s*:)/i)[0].trim()}
function noteRefLinks(n){
 if(!n)return [];
 return [...new Set([...(n.id==='n05'?[]:(n.sources||[])),...(SUP[n.id]||[])].map(u=>u.replace(/[.,;)]+$/,'')))].filter(u=>/^https:\/\//i.test(u)).map(u=>[sourceName(u),u]);
}
function noteParagraphs(s){return cleanNoteText(s).split(/\n+/).filter(Boolean).map(x=>'<p>'+E(x)+'</p>').join('')}
function sourceBlock(list){const uniq=[...new Map(list.map(x=>[x[1],x])).values()];return uniq.length?'<div class="glossary-sources"><strong>'+msg('แหล่งอ้างอิง','Sources')+'</strong>'+uniq.map(([title,url])=>sourceLink(url,title)).join('')+'</div>':'<p class="note-evidence">'+msg('ยังไม่มีลิงก์ต้นฉบับเฉพาะหัวข้อนี้ใน R20 จึงเป็นข้อมูลที่ต้องตรวจสอบต่อ','No topic-specific primary link is recorded in R20; verification remains pending.')+'</p>'}
function relatedNotes(id){
 const notes=(RELATED_NOTE_IDS[id]||[]).map(privateNote).filter(Boolean);
 if(!notes.length)return '';
 return '<div class="related-notes">'+notes.map(n=>'<details><summary>'+b('พื้นฐานเพิ่มเติม: '+n.title,'Background: '+n.enTitle)+'</summary>'+noteParagraphs(msg(n.th,n.en))+sourceBlock(noteRefLinks(n))+'</details>').join('')+'</div>';
}
for(const [full,short] of [['Hamburg Hbf','Hbf'],['Hamburg Hauptbahnhof','Hauptbahnhof'],['Helsingborg färjeterminal','färjeterminal']]){
 GLOSSARY[full.toLowerCase()]={...GLOSSARY[short.toLowerCase()],pron:EXTRA_READINGS[full]||(full==='Hamburg Hbf'?'ฮัมบวร์ค เฮาพท์บานโฮฟ':GLOSSARY[short.toLowerCase()].pron)};
}
for(const term of ['As Seen Below','Skyspace','Colour Shift','Twilight at Sunset','Twilight','Open Sky','Andelskassen Foyer'])TERM_NOTES.set(term.toLowerCase(),'n12');
for(const term of ['Royal Stables','Royal Kitchen','Royal Reception Rooms','Great Hall','Ruins'])TERM_NOTES.set(term.toLowerCase(),'n29');
TERM_NOTES.set('musikandagt','n27');
GLOSSARY['s-tog'].sources.push(['S-tog network map — DSB','https://www.dsb.dk/globalassets/pdf/koereplaner/s-tog/s27/s-tog-s27.pdf']);
GLOSSARY['great hall'].sources.unshift(['The Great Hall — Royal Danish Collection','https://denkongeligesamling.dk/en/christiansborg-palace/interior-and-objects/the-great-hall/']);

// Thai concepts get an information icon only (no pronunciation asterisk).
const THAI_CONCEPTS={
 'สมบูรณาญาสิทธิราชย์':'n01','ราชาธิปไตยภายใต้รัฐธรรมนูญ':'n01','เครื่องราชกกุธภัณฑ์':'n16',
 'การปฏิรูปศาสนา':'n04','ลูเทอรัน':'n04','เครื่องแต่งกายโรมัน':'n66'
};
for(const [term,id] of Object.entries(THAI_CONCEPTS))TERM_NOTES.set(term,id);
for(const [thai,foreign] of Object.entries({'กอทิก':'gothic','เรอเนซองส์':'renaissance','ยุคฟื้นฟูศิลปวิทยา':'renaissance','บาโรก':'baroque','นีโอคลาสสิก':'neoclassicism','อิมเพรสชันนิสม์':'impressionism','อิมเพรสชันนิซึม':'impressionism','โทกา':'toga','ทูนิก':'tunic'})){
 GLOSSARY[thai]={...GLOSSARY[foreign],pron:''};
}
function makeReadingDictionary(){
 const dict=new Map();
 Object.values(LOCAL_CITIES).forEach(a=>dict.set(a[0].toLowerCase(),a[2]));
 Object.entries(data?.pronunciationsR20||{}).forEach(([k,v])=>{if(v?.th)dict.set(k.toLowerCase(),v.th)});
 Object.entries(EXTRA_READINGS).forEach(([k,v])=>dict.set(k.toLowerCase(),v));
 for(const [term,read] of Object.entries({'Abfahrt':'อัพฟาร์ท','Gleis':'ไกลส์','Wagen':'วาเกิน','Platz':'พลัทซ์','Afgange':'แอฟกังเออ','Spor':'สปอร์','Vogn':'โวน์','Plads':'พลัส','Rådhuset':'โรฮูเซ็ท','Banegårdspladsen':'เบเนอกอร์สพลัสเซิน','Park Allé':'พาร์ค อัลเล','Tilst':'ทิลสต์','Aarhus Ø':'ออร์ฮูส เออ','Stop':'สต็อป'}))if(!dict.has(term.toLowerCase()))dict.set(term.toLowerCase(),read);
 Object.entries(GLOSSARY).forEach(([k,v])=>dict.set(k,v.pron));
 Object.keys(THAI_CONCEPTS).forEach(k=>dict.set(k,''));
 Object.entries(PLACE_ALIASES).forEach(([k,v])=>{if(!dict.has(k.toLowerCase())&&dict.has(v.toLowerCase()))dict.set(k.toLowerCase(),dict.get(v.toLowerCase()))});
 (companionNames()||[]).forEach(n=>dict.delete(n.toLowerCase()));
 // Standalone names of people do not get markings. Their named venues remain available.
 dict.delete('vigeland');
 return dict;
}
function markReadings(root){
 const dict=makeReadingDictionary();
 const special='.*+?^${}()|[]\\'; const keys=[...dict.keys()].sort((a,b)=>b.length-a.length).map(x=>[...x].map(c=>special.includes(c)?'\\'+c:c).join(''));
 if(!keys.length)return;
 const re=new RegExp('(?<![\\p{Script=Latin}])(?:'+keys.join('|')+')(?![\\p{Script=Latin}])','giu');
 const seenByScope=new WeakMap();
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];let n;
 while(n=walker.nextNode()){
   const p=n.parentElement;if(!p||p.closest('.pron-star,.pron,.city-label,script,style,input,textarea,select,option,code,button,a,summary,figcaption,.photo-credit-fold,time,.ticket-amount,.evidence-note,.day-sources,.source-small'))continue;
   if(!p.closest('.th,.en,h3,h4,.ticket-line > strong,.timeline-event p,.story p,.story li,.note-body p,.note-body li,.lj-task,.check-text'))continue;
   nodes.push(n)
 }
 for(const node of nodes){
  const p=node.parentElement,isEn=!!p.closest('.en'),t=isEn?node.nodeValue.replace(/\bNikolaj\b/g,'Nikolai'):thaiProse(node.nodeValue),frag=document.createDocumentFragment();let offset=0;
  const card=p.closest('article')||p.closest('.note-body,.event-actions')||root;
  // The first occurrence in every activity and its separate folded story/ticket/note is tappable.
  // Do not suppress a word solely because it appeared in another activity earlier that day.
  const scope=p.closest('.story,.event-actions,.practical-note,.note-body,article')||p.closest('section')||root;
  let seen=seenByScope.get(scope);if(!seen){seen=new Set();seenByScope.set(scope,seen)}
  for(const m of t.matchAll(re)){
   const term=m[0],key=term.toLowerCase(),end=m.index+term.length;if(['henning','ditte','nikolaj','nikolai','tanja'].includes(key))continue;
   if(key==='munch'&&term!=='MUNCH')continue; // personal surname in text
   if(['ic','ece','re','hbf'].includes(key)&&term!==term.toUpperCase()&&term!=='Hbf')continue;
   if(['colour shift','twilight','twilight at sunset','open sky','skyspace','as seen below','your rainbow panorama'].includes(key)&&!card.textContent.match(/ARoS|James Turrell|As Seen Below/i)&&!['culture','art'].includes(page))continue;
   if(['great hall','ruins','royal stables','royal kitchen','royal reception rooms'].includes(key)&&!card.textContent.match(/Christiansborg|Royal Reception|Royal Stables|Royal Kitchen|Royal Danish Collection/i)&&page!=='culture')continue;
   const seenKey=(isEn?'en:':'th:')+key;if(seen.has(seenKey))continue;const g=GLOSSARY[key],note=noteForTerm(term,card),hasInfo=!!(g||note);
   if(isEn&&!hasInfo)continue;
   seen.add(seenKey);
   const reading=dict.get(key)||'';if(!reading&&!hasInfo)continue;
   const inlineReading=/^\s*\([\u0E00-\u0E7F]/u.test(t.slice(end));
   if(inlineReading&&!hasInfo)continue;
   frag.append(document.createTextNode(t.slice(offset,m.index)));
   const termGroup=document.createElement('span');termGroup.className='term-group';const word=document.createElement('span');word.className='term-word';word.textContent=term;termGroup.append(word);frag.append(termGroup);
   if(reading&&!inlineReading&&!isEn){const star=document.createElement('button');star.type='button';star.className='pron-star reading-star';star.dataset.term=term;star.dataset.pron=reading;star.textContent='*';star.setAttribute('aria-label','คำอ่าน '+term);termGroup.append(star)}
   if(hasInfo){const info=document.createElement('button');info.type='button';info.className='pron-star glossary-term glossary-info';info.dataset.term=term;if(g)info.dataset.glossary=key;if(note)info.dataset.noteId=note.id;info.textContent='ⓘ';info.setAttribute('aria-label',term+' — ข้อมูลเพิ่มเติม / Information');termGroup.append(info)}
   offset=end;
  }
  if(offset){frag.append(document.createTextNode(t.slice(offset)));node.replaceWith(frag)}else node.nodeValue=t;
 }
 root.querySelectorAll('summary .th,.story-link .th').forEach(x=>x.textContent=thaiProse(x.textContent));
}
function showReading(btn){
 let dialog=$('readingDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='readingDialog';dialog.innerHTML='<form method="dialog"><div id="readingTerm"></div><p id="readingValue"></p><small id="readingLimit"></small><div id="meaningBody"></div><button type="submit" id="readingClose">ปิด</button></form>';document.body.append(dialog)}
 const g=GLOSSARY[btn.dataset.glossary],n=privateNote(btn.dataset.noteId);
 $('readingTerm').textContent=btn.dataset.term;
 $('readingValue').textContent=btn.dataset.pron?'('+btn.dataset.pron+')':'';
 $('readingLimit').textContent=btn.dataset.pron?msg('คำอ่านภาษาไทยโดยประมาณ · ยังไม่ได้ยืนยันด้วยเสียงเจ้าของภาษา','Approximate Thai phonetic guide · not native-audio verified'):''; $('readingValue').hidden=!btn.dataset.pron;$('readingLimit').hidden=!btn.dataset.pron;
 let content='';
 if(g){
  content+='<h3>'+msg('หมายถึงอะไร','What it means')+'</h3><p>'+E(msg(g.th,g.en))+'</p>';
  if(g.doTh)content+='<h3>'+msg('สิ่งที่ควรทำหรือสังเกต','What to do or notice')+'</h3><p>'+E(msg(g.doTh,g.doEn))+'</p>';
  content+=sourceBlock(g.sources||[]);
 }
 if(n){
  const title=msg(n.title,n.enTitle||n.title),story='<h3>'+msg('เรื่องน่ารู้เกี่ยวกับสถานที่หรือหัวข้อนี้','Context from the travel guide')+'</h3>'+noteParagraphs(msg(n.th,n.en))+sourceBlock(noteRefLinks(n))+relatedNotes(n.id);
  content+=g?'<details class="related-topic"><summary>'+b('อ่านเรื่องเต็ม: '+n.title,'Read full story: '+(n.enTitle||n.title))+'</summary>'+story+'</details>':story;
 }
 $('meaningBody').innerHTML=content;
 $('readingClose').textContent=msg('ปิด','Close');
 if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
 dialog.scrollTop=0;
}

// Presentation-only helpers. All schedules, luggage movements and fares come from the imported file.
function bilingualText(el){return el&&el.children.length===2&&el.children[0].matches('.th')&&el.children[1].matches('.en')&&[...el.children].every(s=>!s.children.length)}
function readableLines(s,lang,route=false){
 let t=String(s||'').trim();
 // Separate real sentence/phrase boundaries, not decimal amounts, station abbreviations or time ranges.
 const common=/\s*(?:•|;)\s*|(?<=[.!?])\s+(?=(?:[ก-๙]|[A-Z]))/gu;
 // Keep familiar initials, street/station and measurement abbreviations attached.
 const hold=[];t=t.replace(/(?:(?:ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)|\b(?:St|Dr|Mr|Mrs|No|ca)\.|(?:ธ|ม|ก|ชม|ซม|กม)\.(?=\s)|\b[A-Z]\.(?=[A-Z]))/g,m=>{hold.push(m);return '\uE000'+(hold.length-1)+'\uE001'});
 let lines=t.split(common).filter(Boolean);
 if(route){lines=lines.flatMap(x=>{
  // Only break where an explicit new movement follows a space, preserving every location and time.
  if(lang==='th')return x.split(/\s+(?=(?:เดิน(?:ไป|ต่อ|ตรง|\s+\d)|ขึ้น(?:\s|รถ)|ลง(?:\s|ที่)|เผื่อ(?:ถึง|เวลา)|ออกจาก|หากพลาด|ตรวจจอ|BACKUP\b|Rejsekort\s+\d|ค่าโดยสาร(?:เดิม)?\s*\d))/u);
  return x.split(/(?:,\s+|\s+)(?=(?:walk to|walk (?=\d)|take (?=\w)|buffer until|direct walk is|BACKUP\b|Rejsekort DKK|Recovered fare|check live board))/i);
 });}
 return lines.map(x=>x.replace(/\uE000(\d+)\uE001/g,(_,i)=>hold[+i]).trim()).filter(Boolean);
}
function emphasizeTimes(s){return E(s).replace(/\b\d{1,2}:\d{2}(?:[–-]\d{1,2}:\d{2})?/g,'<strong class="route-clock">$&</strong>')}
function fareTable(text,lang){
 // A two-column comparison is safe only when the original explicitly states 1/4 passengers.
 const m=text.match(/^(?:Rejsekort)\s+(?:DKK\s+)?(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?:\s+DKK)?\s*(?:\(1\/4(?:\s*คน)?\))?\s*[,;]\s*Single\s+(?:DKK\s+)?(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?:\s+DKK)?\s*(?:\(1\/4(?:\s*คน)?\))?\.?$/i);
 if(!m||!(/\(1\/4(?:\s*คน)?\)/.test(text)))return '';
 const labels=lang==='th'?['ค่าโดยสารตามแผน (DKK)','1 คน','4 คน','ตั๋วรายเที่ยว']:['Planned fares (DKK)','1 person','4 people','Single ticket'];
 return '<div class="fare-compare"><table><caption>'+labels[0]+'</caption><thead><tr><th></th><th>'+labels[1]+'</th><th>'+labels[2]+'</th></tr></thead><tbody><tr><th>'+labels[3]+'</th><td>'+m[3]+'</td><td>'+m[4]+'</td></tr></tbody></table></div>';
}
function routeParts(text,lang){
 let t=String(text);
 // Keep the paired fare comparison together even if the English original uses a semicolon.
 t=t.replace(/(Rejsekort\s+(?:DKK\s+)?[\d.]+\/[\d.]+(?:\s+DKK)?(?:\s*\(1\/4(?:\s*คน)?\))?)\s*;\s*(single\s+)/gi,'$1, $2');
 const rows=readableLines(t,lang,true);
 return rows.flatMap(row=>{
  // English fare text often follows the route after a period; Thai has the same explicit boundary.
  let i=row.search(/\s+(?=Rejsekort\s+(?:DKK\s+)?\d)/i);
  if(i>0)return [row.slice(0,i),row.slice(i+1)];
  return [row];
 });
}
function routeRow(text,lang){
 const fare=fareTable(text,lang);if(fare)return fare;
 let type=/^(?:MAIN ตามผล|ผลค้นหาเดิม|MAIN from the earlier|Recovered journey).*:\s*$/i.test(text)?'provenance':/^(?:Rejsekort\b|ค่าโดยสาร|Recovered fare|Fare\b)/i.test(text)?'fare':/^(?:เดินตรงเป็นทางสำรอง|Direct walk is|BACKUP\b|หากพลาด|If missed)/i.test(text)?'backup':/^(?:เผื่อ|buffer|Seven-minute buffer|Five-minute buffer)/i.test(text)?'buffer':'step';
 return '<div class="route-row route-'+type+'">'+emphasizeTimes(text)+'</div>';
}
function formatTransportCards(root){
 root.querySelectorAll('.timeline-event > p').forEach(p=>{
  if(!bilingualText(p))return;
  const th=p.children[0].textContent,en=p.children[1].textContent;
  const times=th.match(/\d{1,2}:\d{2}/g)||[];
  if(times.length<2||!(/(?:ผลค้นหาเดิม|ผล Rejseplanen|รอบเดิม|เส้นทางเดิม|MAIN ตามผล|MAIN ที่|ออกจากปราสาท|\bBus\s+\d|\bS-tog\s+[A-Z]|\bM[1-4]\s+\d)/i.test(th)||(/(?:ขึ้น|ลง).*(?:เดิน|ขึ้น|ลง)/.test(th)&&/รถ|สาย|สถานี|ชานชาลา/.test(th))))return;
  const a=routeParts(th,'th'),c=routeParts(en,'en');if(a.length<2&&c.length<2)return;
  const block=document.createElement('div');block.className='route-breakdown';
  block.innerHTML='<div class="route-legend">'+b('วิธีเดินทางตามแผน','Planned route')+'</div><div class="th" lang="th">'+a.map(s=>routeRow(s,'th')).join('')+'</div><div class="en" lang="en">'+c.map(s=>routeRow(s,'en')).join('')+'</div>';
  p.replaceWith(block);
 });
 root.querySelectorAll('.timeline-event > aside.note').forEach(n=>{
  const heading=document.createElement('div');heading.className='note-heading';heading.innerHTML=b('ข้อควรระวังและเวลาเผื่อ','Timing and practical reminders');n.prepend(heading);
  n.querySelectorAll('p').forEach(p=>splitProse(p,2,true));
 });
}
function splitProse(p,min=2,practical=false){
 if(!bilingualText(p))return;
 let a=readableLines(p.children[0].textContent,'th'),c=readableLines(p.children[1].textContent,'en');
 if(practical){a=a.flatMap(x=>x.split(/\s+(?=(?:ควรเตรียม|ถ้า\s*\d|หาก(?:ช้า|ล่าช้า|พลาด)|ไม่เลื่อน|ให้ตัด|ควรเผื่อ|ให้ตรวจสอบ))/u));c=c.flatMap(x=>x.split(/,\s+(?=but there is|if the group needs|do not)/i))}
 if(Math.max(a.length,c.length)<min)return;
 const wrap=document.createElement('div');wrap.className='readable-prose';
 wrap.innerHTML='<div class="th" lang="th">'+a.map(x=>'<p>'+E(x)+'</p>').join('')+'</div><div class="en" lang="en">'+c.map(x=>'<p>'+E(x)+'</p>').join('')+'</div>';p.replaceWith(wrap);
}
function foldContent(nodes,label,cls='compact-fold',id=''){
 if(!nodes.length)return null;const d=document.createElement('details');d.className=cls;if(id)d.id=id;
 const sum=document.createElement('summary');sum.innerHTML=label;d.append(sum);nodes[0].before(d);const w=document.createElement('div');w.className='fold-content';nodes.forEach(n=>w.append(n));d.append(w);return d;
}
function formatLuggage(root){
 const s=root.querySelector('#bags');if(!s)return;
 const intro=s.querySelector('.lj-intro');
 if(intro){
  const aside=intro.querySelector('aside'),count=intro.querySelector('.lj-counts');
  const heading=intro.querySelector('h2');if(heading)heading.innerHTML='🧳 '+b('กระเป๋าทั้งทริป','Luggage journey');
  if(count){count.querySelector('.large').innerHTML='<strong>4</strong>'+b('กระเป๋าโหลด','Checked bags');count.querySelector('.cabin').innerHTML='<strong>4</strong>'+b('กระเป๋าถือขึ้นเครื่อง','Cabin bags');}
  const desc=[...intro.querySelectorAll(':scope > p')];if(desc.length===2){
   // Counts above already communicate all eight bags; the original file retains its full audit wording.
   desc[1].innerHTML=b('รวม 8 ใบ · ไม่มีกระเป๋าเป้','8 bags total · No backpacks');
   const details=desc[0];details.classList.add('luggage-scope');if(details.textContent.includes('Plan B is MAIN'))details.innerHTML=b('แผนขนกระเป๋าตลอดทริป · 4 คน','Luggage plan for the whole trip · 4 travellers');
   if(count)count.after(desc[1]);if(heading)heading.after(details);
  }
  if(aside){const label=aside.querySelector('b');if(label){label.innerHTML=b('เรื่องที่ต้องจำ','Important reminders');label.className='note-heading'}aside.classList.add('luggage-reminders');aside.querySelectorAll('p').forEach(p=>splitProse(p,2));intro.append(aside)}
 }
 const bagSummary=s.querySelector('.bag-summary');
 if(bagSummary){
  const legend=bagSummary.querySelector(':scope > p');if(legend)legend.innerHTML=b('🔴 วันที่เดินทางพร้อมกระเป๋าโหลด · L1–L4 คือใบใหญ่ และ C1–C4 คือใบถือขึ้นเครื่อง (ใช้ตรวจนับ ไม่ได้ระบุเจ้าของ)','🔴 Travel with checked bags · L1–L4 checked, C1–C4 cabin (counting IDs, not owners)');
  bagSummary.querySelectorAll('.bag-day').forEach(card=>{
   const labels=card.querySelectorAll('.bag-label');if(labels[0])labels[0].innerHTML=b('🧳 ใบใหญ่ 4 ใบ','🧳 4 checked bags');if(labels[1])labels[1].innerHTML=b('▣ ใบถือขึ้นเครื่อง 4 ใบ','▣ 4 cabin bags');
   card.querySelectorAll('p').forEach(p=>splitProse(p,2));
  });
  const h=bagSummary.querySelector('h3');if(h)h.remove();
  foldContent([bagSummary],b('กระเป๋าอยู่ที่ไหนในแต่ละวัน','Where are the bags each day?'),'compact-fold luggage-fold');
 }
 // Fold the long duplicated reference sections, keeping every original record and control.
 const titles=[['lj-loadmap','วันที่ขนกระเป๋าใบใหญ่','Travel days with checked bags'],['lj-calendar','จุดฝากและเวลารับกระเป๋า','Storage & collection times'],['lj-timeline','รายละเอียดการขนกระเป๋ารายวัน','Detailed luggage transport'],['lj-taxi','การเดินทางและรถสำรอง','Transport & backup vehicles'],['lj-storage','จุดฝากและค่าใช้จ่าย','Storage & costs'],['lj-size','ขนาดและน้ำหนักกระเป๋า','Bag dimensions & weight'],['lj-check','สิ่งที่ต้องทำเกี่ยวกับกระเป๋า','Luggage checklist']];
 for(let i=0;i<titles.length;i++){
  const [id,th,en]=titles[i],start=s.querySelector('#'+id);if(!start)continue;
  const nodes=[start];for(let x=start.nextElementSibling;x&&!titles.some(t=>x.id===t[0]);x=x.nextElementSibling)nodes.push(x);
  // Existing ID belongs to the new disclosure so old in-app anchors still work.
  start.removeAttribute('id');const d=foldContent(nodes,b(th,en),'compact-fold luggage-fold',id);
  if(start.tagName==='H2')start.remove();if(d)d.dataset.luggageSection=id;
 }
 // The outline has replaced the older jump strip.
 s.querySelector('.lj-jump')?.remove();
 s.querySelectorAll('.lj-day p,.lj-day .lj-action,#lj-storage article p,#lj-taxi article p').forEach(p=>splitProse(p,2));
 // Priority: storage, tasks and day-by-day location before secondary reference material.
 const first=s.querySelector('.bag-summary')?.closest('details');
 const storage=s.querySelector('#lj-calendar'),tasks=s.querySelector('#lj-check');
 if(first&&storage)first.after(storage);if(storage&&tasks)storage.after(tasks);
}
function formatReferencePages(root,k){
 const section=root.querySelector('#'+k);if(!section)return;
 compactOverview(section,k);
 if(k==='sources'){
  section.classList.add('source-directory');
  const intro=section.querySelector(':scope > .th');if(intro)intro.textContent='แตะชื่อแหล่งข้อมูลเพื่อเปิดต้นฉบับ';
  const en=section.querySelector(':scope > .en');if(en)en.textContent='Tap a source name to open the original page.';
  section.querySelectorAll(':scope > article').forEach(a=>{
   const link=a.querySelector('a[href^="http"]');if(!link)return;
   const title=sourceName(link.href);link.textContent=title+' ↗';link.className='source-title';
   a.querySelector(':scope > b')?.remove();a.querySelector(':scope > p')?.remove();a.prepend(link);
   a.querySelectorAll('a[href^="#"]').forEach(l=>{const dest=l.getAttribute('href').slice(1);l.classList.add('source-context');if(/^d\d{2}$/.test(dest))l.textContent=dateLabel(dest);else if(dest==='budget')l.innerHTML=b('เปรียบเทียบพาส','Pass comparison');else if(dest==='extras')l.innerHTML=b('ค่าเดินทาง','Transport costs');});
  });
  const field=document.createElement('input');field.type='search';field.id='sourceFilter';field.className='search-input';field.placeholder=msg('ค้นหาแหล่งอ้างอิง','Search sources');field.setAttribute('aria-label',field.placeholder);section.querySelector('h2')?.after(field);
  field.oninput=()=>section.querySelectorAll(':scope > article').forEach(a=>a.hidden=!matches(norm(a.textContent+' '+[...a.querySelectorAll('a')].map(x=>x.href).join(' ')),field.value.trim()));
 }
 if(['audit','budget','scope'].includes(k)){
  section.classList.add('simple-reference');
  section.querySelectorAll(':scope > article').forEach(a=>{
   const label=a.querySelector(':scope > label,:scope > h3');
   if(!label||label.querySelector('input'))return;
   const head=label.querySelector('b')||label;
   const th=head.querySelector('.th')?.textContent,en=head.querySelector('.en')?.textContent;
   const title=th&&en?b(th,en):E(head.textContent.trim());if(!title)return;
   label.remove();a.querySelectorAll('p').forEach(p=>splitProse(p,2));
   foldContent([a],title,'compact-fold reference-fold');
  });
  section.querySelectorAll(':scope > aside').forEach(a=>a.querySelectorAll('p').forEach(p=>splitProse(p,2)));
 }
 if(k==='todo'){
  section.querySelectorAll(':scope > article').forEach(a=>{const title=a.querySelector('h3');if(title&&/hotel cancellations/i.test(title.textContent))a.remove();else a.querySelectorAll('p').forEach(p=>splitProse(p,2))});
 }
 if(k==='extras')section.querySelectorAll(':scope > aside p,:scope > article > p').forEach(p=>splitProse(p,2));
 if(['culture','canal','art','stops'].includes(k)){
  section.classList.add('compact-guide');
  if(k!=='culture')section.querySelectorAll(':scope > article').forEach(a=>{
   const label=a.querySelector(':scope > b,:scope > h3');if(!label)return;
   // Preserve heading/reading details inside the item; a folded topic is easier to scan.
   foldContent([a],E(label.textContent.trim()),'compact-fold topic-fold');
  });
 }
}

// Consolidated views: do not copy or modify the private database.
// Older hash links are supported as anchors within their new parent view.
const HUBS={checklist:['checklist','budget','extras','audit','todo'],guide:['guide','culture','canal','art','stops'],references:['references','sources','review','scope','archive']};
function hubFor(k){return Object.keys(HUBS).find(h=>HUBS[h].includes(k))||null}
function revealTarget(id){
 const target=document.getElementById(id)||document.querySelector('[data-event-id="'+CSS.escape(id)+'"]');if(!target)return false;
 let f=target.closest('details');while(f){f.open=true;f=f.parentElement?.closest('details')}
 if(target.matches('article'))target.querySelectorAll(':scope > details.story').forEach(d=>d.open=true);target.scrollIntoView({block:'start',behavior:'instant'});return true;
}
function groupPageButton(g,k){return '<button type="button" class="guide-group group-'+g[1]+' group-page" data-group="'+g[0]+'" data-nav="'+k+'"><span class="group-icon" aria-hidden="true">'+g[2]+'</span><span class="group-page-title">'+b(g[3],g[4])+'</span><span class="group-next" aria-hidden="true">›</span></button>'}
function hubHeading(th,en){return '<h2 class="hub-title">'+b(th,en)+'</h2>'}
function hubFold(parent,id,th,en,cls=''){
 const fold=document.createElement('details');fold.className='hub-fold '+cls;if(id)fold.id=id;
 const sum=document.createElement('summary');sum.innerHTML=b(th,en);fold.append(sum);const content=document.createElement('div');content.className='hub-content';fold.append(content);parent.append(fold);return {fold,content};
}
function sectionFrom(root,k){
 if(!data.sections[k])return null;
 root.append(safeHtml(data.sections[k]));return root.querySelector('#'+k);
}
function withDisplayPage(k,fn){const prev=page;page=k;try{return fn()}finally{page=prev}}
function renderReferenceSection(root,k,opts={}){
 const section=sectionFrom(root,k);if(!section)return null;
 withDisplayPage(k,()=>{rewriteSources(section);formatReferencePages(root,k);markReadings(section)});
 if(opts.stripHeading)section.querySelector(':scope > h2')?.remove();
 return section;
}
function restoreCostInputs(){
 document.querySelectorAll('#extras input').forEach((o,i)=>{if(o.type==='checkbox')o.checked=!!state.costs[i];else o.value=state.costs[i]??''});
 if($('total'))calc();
}
function renderTicketHub(root){
 root.innerHTML=hubHeading('ตั๋วและค่าใช้จ่าย','Tickets & costs')+
  '<div class="hub-mini-nav"><button type="button" data-hub-anchor="dk-transport">'+b('วิธีขึ้นรถและซื้อตั๋ว','Boarding & fares')+'</button><button type="button" data-hub-anchor="ticket-days">'+b('ตั๋วและสิ่งที่ต้องทำ','Tickets & actions')+'</button><button type="button" data-hub-anchor="ticket-costs">'+b('งบและการชำระเงิน','Budget & payments')+'</button></div>'+
  '<section id="ticket-days"><h3>'+b('ตั๋วและงานที่ต้องทำในแต่ละวัน','Tickets & daily actions')+'</h3>'+progress(null)+'<div class="hub-day-list"></div></section><section id="ticket-costs"><h3>'+b('งบและการชำระเงิน','Budget & payments')+'</h3></section>';
 root.querySelector('#ticket-days').insertAdjacentHTML('beforebegin',dkGuide());
 const list=root.querySelector('.hub-day-list');
 for(const k of data.days){
  const tasks=data.checklist[k]||[],ledger=data.ticketLedgerR20?.[k]||[],done=tasks.filter(x=>state.checks[x.id]).length;
  if(!tasks.length&&!ledger.length)continue;
  const {fold,content}=hubFold(list,'tickets-'+k,dateLabel(k)+' · '+localCity(k,'th'),dateLabel(k)+' · '+localCity(k,'en'),'ticket-date-fold');
  if(tasks.length){const n=document.createElement('small');n.className='hub-day-count';n.dataset.hubCount=k;n.textContent=done+'/'+tasks.length;fold.querySelector('summary').append(n)}
  // The same task IDs and local progress are used on the itinerary cards.
  content.innerHTML=(tasks.length?'<h4>'+b('สิ่งที่ต้องทำ','Actions')+'</h4><div class="check-list">'+tasks.map(x=>checklistItem({...x,th:thaiProse(x.th,k)})).join('')+'</div>':'')+
   (ledger.length?'<h4>'+b('ตั๋วและสถานะการจอง','Tickets & booking status')+'</h4><div class="hub-ledger">'+ledger.map(x=>compactLedger(x,k)).join('')+'</div>':'')+
   '<button class="hub-inline-link" data-nav="'+k+'">'+b('ดูแผนเที่ยววันนี้','View today’s itinerary')+' ›</button>';
  withDisplayPage(k,()=>markReadings(content));
 }
 const costs=root.querySelector('#ticket-costs');
 const blocks=[['extras','คำนวณงบและค่าเดินทาง','Cost calculator & transport'],['budget','เปรียบเทียบพาสและบัตรเข้าชม','Pass & admission comparison'],['audit','หลักฐานการชำระเงินและที่พัก','Payment & accommodation records']];
 for(const [id,th,en] of blocks){if(!data.sections[id])continue;const {content}=hubFold(costs,'hub-'+id,th,en);renderReferenceSection(content,id,{stripHeading:true})}
 // Extra historic planning reminders aren't additional checkboxes competing with current daily actions.
 if(data.sections.todo){
  const {content}=hubFold(root.querySelector('#ticket-days'),'hub-todo','บันทึกเตือนเพิ่มเติมก่อนเดินทาง','Additional pre-trip reminders');
  const notice=document.createElement('p');notice.className='hub-context';notice.innerHTML=b('ใช้รายการรายวันด้านบนเป็นหลัก บันทึกนี้เก็บไว้สำหรับรายละเอียดประกอบ','Use the daily actions above as the current checklist; these are supplementary recorded reminders.');content.append(notice);
  const s=renderReferenceSection(content,'todo',{stripHeading:true});
  if(s){s.querySelectorAll('input[type=checkbox]').forEach(x=>x.remove());s.querySelectorAll('.lj-task').forEach(x=>{const p=document.createElement('p');p.innerHTML=x.innerHTML;p.querySelector('.lj-mark')?.remove();x.replaceWith(p)})}
 }
 restoreCostInputs();
}
function storyDayMap(){
 const byDay=new Map(),first=new Map();
 for(const k of data.days){
  const t=document.createElement('template');t.innerHTML=data.sections[k]||'';
  const stories=[];for(const s of t.content.querySelectorAll('article[data-event-id] details.story')){
   const name=storyTitle(s,'th');if(!name||stories.includes(name))continue;stories.push(name);if(!first.has(name))first.set(name,k);
  }byDay.set(k,stories);
 }return {byDay,first};
}
function prepareGuideSection(root,k){
 const section=sectionFrom(root,k);if(!section)return null;
 withDisplayPage(k,()=>{
  const articles=[...section.querySelectorAll(':scope > article')];
  articles.forEach((a,i)=>{
   a.id='topic-'+k+'-'+i;
   const story=a.querySelector('details.story');if(story){const th=storyTitle(story,'th'),en=storyTitle(story,'en');a.dataset.topicTh=th;a.dataset.topicEn=en;storySources(story);const summary=story.querySelector(':scope > summary');if(summary){summary.classList.add('story-disclosure');summary.innerHTML=storyDisclosureLabel(th,en)}}
   let figs=[...a.querySelectorAll(':scope > figure')];if(figs.length>1){let m=document.createElement('details');m.className='more-photos';m.innerHTML='<summary>'+b('ภาพเพิ่มเติม','More photos')+'</summary>';figs[0].after(m);figs.slice(1).forEach(f=>m.append(f))}
  });
  rewriteSources(section);if(k!=='culture')formatReferencePages(root,k);markReadings(section);
 });return section;
}
function renderGuideHub(root){
 root.innerHTML=hubHeading('คู่มือชมสถานที่','Sightseeing guide')+
 '<input id="guideLocalSearch" class="search-input" type="search" placeholder="'+E(msg('ค้นหาสถานที่หรือเรื่องที่อยากอ่าน','Search places or topics'))+'" aria-label="'+E(msg('ค้นหาสถานที่หรือเรื่องที่อยากอ่าน','Search places or topics'))+'"><div id="guideContents"></div>';
 const host=root.querySelector('#guideContents'),{byDay,first}=storyDayMap(),culture=prepareGuideSection(host,'culture');
 const dateFolds=new Map();
 if(culture){
  // Group each story from culture once, using matching story titles in the actual approved daily plan.
  const articles=[...culture.querySelectorAll(':scope > article')];const byTitle=new Map(articles.filter(a=>a.dataset.topicTh).map(a=>[a.dataset.topicTh,a]));
  const top=hubFold(culture,'guide-background','พื้นฐานและเรื่องน่ารู้อื่น ๆ','Background and other topics','guide-date-fold');
  const allDates=new Map();
  for(const k of data.days){
   const keys=byDay.get(k)||[];if(!keys.length&&!['canal','art'].some(id=>(data.sections[k]||'').includes('href="#'+id+'"')))continue;
   const v=hubFold(culture,'guide-'+k,dateLabel(k)+' · '+localCity(k,'th'),dateLabel(k)+' · '+localCity(k,'en'),'guide-date-fold');dateFolds.set(k,v);allDates.set(k,v);
  }
  for(const a of articles){
   const k=first.get(a.dataset.topicTh),v=allDates.get(k)||top;
   v.content.append(a);
  }
  for(const [k,v] of dateFolds){
   for(const name of byDay.get(k)||[]){const a=byTitle.get(name);if(!a||first.get(name)===k)continue;
    const button=document.createElement('button');button.className='hub-inline-link guide-reuse';button.dataset.hubAnchor=a.id;button.innerHTML=b(name,a.dataset.topicEn||name)+' ›';v.content.append(button);
   }
   const button=document.createElement('button');button.className='hub-inline-link';button.dataset.nav=k;button.innerHTML=b('ดูแผนเที่ยววันนี้','View today’s itinerary')+' ›';v.content.append(button);
  }
  // Old cross-page buttons are now represented by the guide sections below.
  culture.querySelectorAll(':scope > p').forEach(p=>{if(p.querySelector('a[href="#canal"],a[href="#art"],a[href="#stops"]'))p.remove()});
  culture.querySelector(':scope > h2')?.remove();const intro=culture.querySelector(':scope > p');if(intro)intro.remove();
  // Background reading is available, but the trip dates come first.
  culture.append(top.fold);
 }
 const extraSpecs=[['canal','ล่องเรือชมคลอง · จุดสังเกต','Canal cruise · landmarks'],['art','พิพิธภัณฑ์ Glyptotek · ลำดับการชม','Glyptotek · visit sequence'],['stops','The Power of Fashion · ชิ้นงานที่ควรชม','The Power of Fashion · objects to see']];
 let artContent=null;
 for(const [k,th,en] of extraSpecs){
  if(!data.sections[k])continue;
  // Discover the actual date from existing itinerary links rather than creating a new itinerary.
  const date=data.days.find(d=>(data.sections[d]||'').includes('href="#'+k+'"'));
  const parent=k==='stops'&&artContent?artContent:(dateFolds.get(date)?.content||culture||host);
  const wrap=hubFold(parent,'hub-'+k,th,en,'guide-special-fold');
  const s=prepareGuideSection(wrap.content,k);if(s){s.querySelector(':scope > h2')?.remove();if(k==='art')artContent=s;}
 }
 const search=root.querySelector('#guideLocalSearch');search.oninput=()=>{
  const q=search.value.trim();const topGroups=[...root.querySelectorAll('.guide-date-fold')];
  for(const group of topGroups){const match=!q||matches(norm(group.textContent),q);group.hidden=!match;if(q&&match)group.open=true}
  for(const group of root.querySelectorAll('.guide-date-fold article,.guide-special-fold article')){
   group.hidden=!!q&&!matches(norm(group.textContent),q);
   const fold=group.closest('.topic-fold');if(fold)fold.hidden=group.hidden;
  }
  for(const sub of root.querySelectorAll('.guide-special-fold')){sub.hidden=!!q&&!matches(norm(sub.textContent),q);if(q&&!sub.hidden)sub.open=true}
  for(const link of root.querySelectorAll('.guide-reuse'))link.hidden=!!q&&!matches(norm(link.textContent),q);
 };
}
function renderReferencesHub(root){
 root.innerHTML=hubHeading('แหล่งอ้างอิง','References')+'<div id="reference-current"></div>';
 const cur=root.querySelector('#reference-current');
 renderReferenceSection(cur,'sources',{stripHeading:true});
 const {content}=hubFold(root,'reference-archive','หลักฐานการตรวจและบันทึกเก่า','Verification and historical records','archive-hub');
 const p=document.createElement('p');p.className='hub-context';p.innerHTML=b('สำหรับสอบย้อนกลับเท่านั้น ไม่ใช้แทนกำหนดการรายวันและสถานะตั๋วปัจจุบัน','For traceability only; do not use these records in place of the current itinerary and ticket status.');content.append(p);
 for(const [k,th,en] of [['review','ผลการตรวจแก้ R20','R20 verification and corrections'],['scope','ขอบเขตและวิธีตรวจสอบ','Scope and verification method'],['archive','บันทึกรุ่นเก่า (ไม่ใช่แผนปัจจุบัน)','Earlier records (not current itinerary)']]){
  if(!data.sections[k])continue;const f=hubFold(content,'hub-'+k,th,en);renderReferenceSection(f.content,k,{stripHeading:true});
 }
}

// Public, general Denmark transport guidance verified 21 Dec 2026.
// No booking, private route, passenger identity or location is published here.
// Fare estimates are read from the traveller's locally imported R20 only.
const DK_LINKS={
 planner:['Rejseplanen','https://www.rejseplanen.dk/webapp/'],
 rk:['Rejsekort – how to travel','https://www.rejsekort.dk/en-us/get-help/general/how-to-travel-with-the-app'],
 transfers:['Rejsekort – transfers','https://www.rejsekort.dk/en-us/features-of-the-app'],
 payment:['Rejsekort – payments','https://www.rejsekort.dk/en-us/get-help/general/prices-payment-and-discounts'],
 dsb:['DSB – Check in','https://www.dsb.dk/en/all-tickets/check-in'],
 dsbrules:['DSB – Check in terms','https://www.dsb.dk/en/about-dsb/terms-and-conditions/dsb-app/dsb-app-check-in-terms-and-conditions'],
 single:['DOT – Single tickets','https://www.publictransport.dk/tickets/single-tickets'],
 zone:['DSB – Single & zone ticket terms','https://www.dsb.dk/en/about-dsb/terms-and-conditions/terms-for-the-purchase-and-use-of-single-tickets-and-zone-tickets'],
 orange:['DSB – Orange tickets','https://www.dsb.dk/en/all-tickets/orange'],
 seat:['DSB – Seat reservations','https://www.dsb.dk/en/all-tickets/seat-reservations'],
 train:['DSB – Valid ticket before boarding','https://www.dsb.dk/en/about-dsb/customer-ambassador/control-fee'],
 bag:['DSB – Luggage','https://www.dsb.dk/en/all-about-the-journey/on-the-train/luggage'],
 metro:['Metro – Tickets','https://m.dk/en/travel-with-the-metro/tickets/'],
 metroguide:['Metro – Visitor guide','https://m.dk/en/travel-with-the-metro/copenhagen-public-transport-a-complete-guide-for-visitors/'],
 city:['DOT – City Pass','https://www.publictransport.dk/tickets/citypass'],
 dot:['DOT – Getting around','https://www.publictransport.dk/getting-around'],
 aarhus:['Midttrafik – Tourists','https://midttrafik.dk/english/tickets/tourists/'],
 aarhusdoors:['Midttrafik – Boarding and ticket inspection','https://www.midttrafik.dk/english/customer-service/travel-rules/travel-rules-bus-letbanen-and-midtjyske-jernbaner/tickets-and-ticket-checks/'],
 basic:['Basiskort – Travel instructions','https://www.basiskort.dk/en-us/get-help/travel-with-basiskort'],
 basicbuy:['Basiskort – Anonymous card and balance rules','https://www.basiskort.dk/en-us/get-help/the-anonymous-basiskort'],
 basicsales:['Basiskort – Sales locations','https://www.basiskort.dk/en-us/sales-and-service-locations'],
 basicprice:['Basiskort – Buying a card','https://www.basiskort.dk/en-us/get-help/buying-and-ordering-basiskort'],
 rb:['Rejsebillet – App functions','https://www.rejsebillet.dk/en-us/app-functionality'],
 rbpay:['Rejsebillet – Payment','https://www.rejsebillet.dk/en-us/get-help/prices-and-payment'],
 retired:['Rejsekort – Physical card discontinued','https://www.rejsekort.dk/en-us']
};
const DK_MODES={
 bus:{title:['🚌 รถบัส (Bus)','🚌 Bus'],steps:[
 ['ที่ป้าย ให้ดูชื่อป้าย เลขสาย และปลายทางบนจอหน้า/ข้างรถ เทียบกับ Rejseplanen ให้ตรงทั้งสามอย่าง รถเลขเดียวกันไปได้สองทิศทาง','At the stop, match the stop, route number and destination display to Rejseplanen; one route may run in both directions.'],
 ['เตรียมตั๋วที่ใช้ได้สำหรับทุกคนหรือเช็กอินในแอปก่อนขึ้น ยืนให้คนขับเห็นและยกมือส่งสัญญาณเมื่อต้องการขึ้น ใช้ประตูที่อนุญาตตามป้ายบนรถ หากไม่แน่ใจให้ถามคนขับที่ประตูหน้า อย่ากดเช็กอินซ้ำถ้าใช้งานตั๋วใบเดิมอยู่','Have valid tickets for everyone or app check-in before boarding. Stand where the driver can see you and signal with a raised hand if you want to board. Follow door signage; ask the driver at the front if unsure. Do not check in again on a valid pre-purchased ticket.'],
 ['ขึ้นแล้วให้นั่งหรือจับราว ดูชื่อป้ายถัดไปบนจอ และกดปุ่ม STOP ก่อนถึงป้ายลงหนึ่งป้าย เมื่อรถหยุดให้ลงตามทางออกที่กำหนด','Sit or hold a rail, follow the next-stop display and press STOP ahead of your destination. Exit at the designated doors when stopped.'],
 ['หากต่อรถ ใช้กฎของตั๋วชนิดที่เลือกไว้ด้านบน ไม่ซื้อใหม่โดยอัตโนมัติ แต่ต้องเช็กโซน เวลา และสิทธิ์เปลี่ยนรถก่อน','When transferring, follow your ticket method’s rules. Do not automatically buy twice; check zones, validity and transfer rights.']
 ],links:['dot','single']},
 aarhus:{title:['🚌 รถบัสเมือง Aarhus และ Letbanen','🚌 Aarhus buses and Letbanen'],steps:[
 ['รถบัสเมืองสีเหลืองใน Aarhus ขึ้นและลงได้ทุกประตู แต่ซื้อเงินสดบนรถไม่ได้ และรถราง Letbanen ต้องมีตั๋วก่อนขึ้นเช่นกัน','Yellow Aarhus city buses allow any boarding or exit door, but do not sell cash tickets onboard. Letbanen also requires a valid ticket before boarding.'],
 ['ซื้อผ่าน DSB App หากรองรับ หรือใช้ตู้ขายตั๋วก่อนขึ้น','Buy in DSB App if supported, or use a ticket machine before boarding.'],
 ['จอปลายทางและปุ่ม STOP ของรถบัสใช้เหมือนรถบัสทั่วไป สำหรับรถราง ให้ดูสายและปลายทางที่ชานชาลา รอให้คนลงก่อนและเปิดประตูด้วยปุ่มหากจำเป็น','Use the bus destination display and STOP button. For the light rail, check line and direction at the platform, allow people off first and press the door button if needed.'],
 ['ถ้าเป็นรถบัสภูมิภาค รถหลายสายรับเงินสด DKK จากคนขับ แต่ไม่ใช่ทุกสาย อย่าพึ่งวิธีนี้หากยังไม่ได้ตรวจ','Many regional buses sell tickets for DKK cash through the driver, but not all; do not rely on this unverified.'],
 ['ถ้าเดินเที่ยวได้ตามแผน ไม่ต้องซื้อตั๋วรถบัสเผื่อไว้ล่วงหน้า','If walking as planned is feasible, do not pre-buy an unnecessary bus ticket.']
 ],links:['aarhus','aarhusdoors','basic']},
 metro:{title:['Ⓜ️ Metro (M1–M4)','Ⓜ️ Metro (M1–M4)'],steps:[
 ['มองหาป้าย M ที่ทางเข้าสถานีและเดินลงไปตามป้ายสาย M1, M2, M3 หรือ M4 ตรวจปลายทางบนจอชานชาลา ไม่ใช่ดูเพียงเลขสาย','Look for the M station sign and follow M1, M2, M3 or M4. Match the destination display, not only the line number.'],
 ['Metro ไม่มีประตูกั้นตั๋ว จึงต้องมีตั๋วหรือเช็กอินที่ถูกต้องก่อนขึ้น การแตะบัตรเครดิตหรือ Apple Pay ที่เครื่องเฉย ๆ ไม่ใช่ตั๋ว','Metro has no ticket gates. Buy a valid ticket or check in before boarding. Tapping an ordinary payment card or Apple Pay alone is not a ticket.'],
 ['ยืนหลังแนวกั้น รอให้ประตูกั้นชานชาลาและประตูรถเปิด ให้คนลงก่อนแล้วขึ้น ไม่ต้องกด STOP รถไฟหยุดตามสถานี ดูป้ายชื่อสถานีบนจอ','Wait behind the platform barrier and allow alighting passengers first. No STOP button is needed: follow the station display.'],
 ['เมื่อเปลี่ยนสายให้ตามป้าย Transfers/เส้นทางต่อรถ และตรวจทิศทางใหม่ ถ้าใช้ DSB Check-in ให้ลงทะเบียนเมื่อเปลี่ยนประเภทพาหนะ','Follow transfer signs and recheck direction. With DSB Check-in register a change of transport mode.'],
 ['ตั๋วรายเที่ยว Metro 2 โซนที่เผยแพร่คือ 24 DKK/ผู้ใหญ่ อายุ 75 นาที; 3 โซน 30 DKK อายุ 90 นาที เช็กโซนของเส้นทางจริงก่อนซื้อ','Published Metro adult single fares: DKK 24 for 2 zones (75 minutes), DKK 30 for 3 zones (90 minutes). Verify the actual journey zones before purchase.']
 ],links:['metro','metroguide','single']},
 strain:{title:['🚆 S-tog (เอส-โทว) · รถไฟชานเมือง','🚆 S-train · suburban railway'],steps:[
 ['มองหาสัญลักษณ์ S ที่สถานีและดูจอเที่ยวออก (Afgange) เลือกตัวอักษรสาย เช่น A หรือ B และปลายทางให้ตรงผลค้นหา ตรวจ Spor/ชานชาลาอีกครั้ง','Find the S sign and departure board (Afgange). Match the line letter such as A or B and the destination; recheck platform (Spor).'],
 ['ไม่มีประตูกั้นตรวจตั๋ว ก่อนขึ้นต้องมีตั๋วหรือเช็กอินแล้ว ให้คนลงก่อน กดปุ่มเปิดประตูเมื่อไฟแสดงพร้อมหากประตูไม่เปิดเอง','There are no ticket gates. Hold a valid ticket or check in before boarding, allow passengers off first, and press the door button if needed.'],
 ['ดูชื่อสถานีถัดไปจากจอและเสียงประกาศ ไม่ต้องกด STOP สำหรับ S-tog เตรียมตัวลงเมื่อใกล้ถึงสถานี และตรวจป้ายรถเที่ยวต่อ','Follow the next-station display/announcement. No STOP button is required for S-trains; prepare to alight and check signs for the onward connection.'],
 ['เลือกที่นั่งว่างที่เหมาะกับชั้นโดยสาร ไม่จำเป็นต้องซื้อตั๋วจองที่นั่ง S-tog; ระวังไม่วางกระเป๋ากีดขวางทางเดินหรือประตู','Use available seats in the applicable class; no S-train seat reservation is needed. Keep bags out of aisles and doors.']
 ],links:['dot','train','bag']},
 train:{title:['🚄 IC / ICL / RE · รถไฟระหว่างเมืองและภูมิภาค','🚄 IC / ICL / RE · intercity and regional trains'],steps:[
 ['ดูจอ Afgange เทียบเลขขบวน เวลาออก และปลายทาง แล้วไป Spor ที่แสดง ณ เวลานั้น อย่าใช้ชานชาลาที่จำได้จากขาเดิม','Check the Afgange board for train number, departure and destination; follow the current Spor, not a previous trip’s platform.'],
 ['ถ้ามีตั๋วรถไฟเดิมสำหรับเที่ยวนี้ ให้เปิดตั๋วและใบจองที่นั่งก่อนขึ้น ไม่เปิด Check-in เพิ่ม ถ้ายังไม่มี ให้ซื้อตั๋วที่ใช้ได้สำหรับทุกคนก่อนขึ้น','If already ticketed for this departure, show the original ticket and reservation; do not check in again. Otherwise buy valid tickets for everyone before boarding.'],
 ['เมื่อรถเข้าเทียบ ให้คนลงก่อน มองป้าย Vogn (ตู้โดยสาร), Plads (ที่นั่ง) และเลขชั้น เลือกประตูใกล้ตู้ที่จองไว้ ห้ามถือว่าใบจองที่นั่งอย่างเดียวเป็นตั๋วเดินทาง','Let passengers off first. Look for Vogn (coach), Plads (seat) and travel class; board near the reserved coach. A seat reservation alone is not a travel ticket.'],
 ['เก็บสัมภาระในช่องเหนือ/ใต้/ระหว่างที่นั่งหรือบริเวณวางกระเป๋าที่อนุญาต ห้ามขวางทางเดิน DSB ระบุขนาดทั่วไป 100×60×30 ซม. ถ้าเกินให้เจ้าหน้าที่ประเมิน ไม่รับประกันว่าจะขึ้นได้','Use permitted racks or space above, below or between seats. Keep aisles clear. DSB lists 100×60×30 cm; oversized bags are subject to staff judgement, not guaranteed.'],
 ['ก่อนถึงสถานีต่อรถ ให้เก็บของและตรวจจอขบวนถัดไป หากรถช้าจนเสี่ยงพลาดรถต่อ ให้ถามเจ้าหน้าที่เรื่องสิทธิของตั๋วเดิมก่อนซื้อเพิ่ม','Gather luggage before the transfer station and check the next train’s board. If delayed, ask staff about onward rights before buying again.'],
 ['ตั๋ว Orange ผูกกับเที่ยวที่ระบุและไม่รวมรถบัส Metro หรือรถราง ส่วนตั๋ว Standard และตั๋วโซนมีเงื่อนไขต่างกัน ตรวจชนิดตั๋วจริงทุกครั้ง','Orange is departure-specific and excludes bus, Metro and light rail. Standard singles and zone tickets have different conditions; verify the actual ticket type.']
 ],links:['train','seat','bag','orange','zone']},
 harbour:{title:['⛴️ Harbour bus · Havnebus','⛴️ Harbour bus · Havnebus'],steps:[
 ['ใช้ท่าเรือของรถโดยสาร Havnebus ตรวจสาย ป้ายท่าและทิศทางก่อนขึ้น มีทางลาดสำหรับขึ้นลง ไม่ใช่เรือทัวร์คลองหรือเรือข้ามประเทศ','Use the harbour-bus pier; check route, pier and direction. Board via the ramp. This is not a sightseeing canal tour or an international ferry.'],
 ['ตั๋วขนส่งสาธารณะ DOT ใช้ได้ตามโซนและเวลาที่ครอบคลุม หากใช้แอปต้องมีสิทธิ์เดินทางก่อนขึ้น','DOT tickets are valid subject to their zones and validity. Ensure valid travel authority before boarding.']
 ],links:['dot','single']}
};
function dkLinkRow(keys){return '<div class="dk-links">'+keys.map(k=>{let [label,url]=DK_LINKS[k];return '<a target="_blank" rel="noopener noreferrer" href="'+E(url)+'">'+E(label)+' ↗</a>'}).join('')+'</div>'}
function dkSteps(steps){return '<ol class="dk-steps">'+steps.map(s=>'<li>'+b(...s)+'</li>').join('')+'</ol>'}
function dkP(th,en){return '<p>'+b(th,en)+'</p>'}
function dkMode(id){let o=DK_MODES[id];return dkSteps(o.steps)+dkLinkRow(o.links)}
function dkModePhases(id){
 const o=DK_MODES[id],s=o.steps;
 if(id==='bus')return wayPhase(...wayTo,[s[0]])+wayPhase(...wayOn,[wayWait,wayTicket,wayDoors])+wayPhase(...wayOff,[s[2],wayEnd])+dkLinkRow(o.links);
 if(id==='aarhus')return wayPhase(...wayTo,[s[4],['ตรวจสายและจุดขึ้นรถใน Rejseplanen','Check the route and boarding location in Rejseplanen.']])+wayPhase(...wayOn,[s[0],s[1],wayWait])+wayPhase(...wayOff,[s[2],wayEnd])+dkLinkRow(o.links);
 if(id==='metro')return wayPhase('🚶 ไปชานชาลา','🚶 Find the platform',[s[0]])+wayPhase('Ⓜ️ ตอนขึ้นรถ','Ⓜ️ Boarding',[s[1],s[2]])+wayPhase('🔴 ตอนลงรถหรือเปลี่ยนสาย','🔴 Alighting or transferring',[s[3],wayEnd])+dkLinkRow(o.links);
 if(id==='strain'||id==='train')return wayPhase('🚶 ไปชานชาลา','🚶 Find the platform',[s[0]])+wayPhase('🚆 ตอนขึ้นรถไฟ','🚆 Boarding the train',id==='train'?[s[1],s[2],s[3]]:[s[1],s[3]])+wayPhase('🔴 ตอนลงรถไฟ','🔴 Alighting',id==='train'?[s[4],wayEnd]:[s[2],wayEnd])+dkLinkRow(o.links);
 return wayPhase(...wayTo,[s[0]])+wayPhase('⛴ ตอนขึ้นเรือ','⛴ Boarding',[s[1]])+wayPhase('🔴 ตอนลงเรือ','🔴 Alighting',[['ตรวจชื่อท่าที่จะลง รอเรือเทียบและลงตามทางลาด','Check the pier name; wait until docked and use the ramp.'],wayEnd])+dkLinkRow(o.links);
}
function dkFold(id,title,body){return '<details class="hub-fold dk-fold" id="'+id+'"><summary>'+b(...title)+'</summary><div class="hub-content">'+body+'</div></details>'}
function dkFareSummary(){
 let rows=(data?.transportRecovery?.routes||[]).filter(r=>Number.isFinite(r.rejsekortGroupDKK)&&Number.isFinite(r.singleGroupDKK));
 if(!rows.length)return '';
 let rk=rows.reduce((n,r)=>n+r.rejsekortGroupDKK,0),single=rows.reduce((n,r)=>n+r.singleGroupDKK,0),fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
 let price=data?.passAuditR20?.cityPassPerAdult?.Large?.['72h'];let group=data?.passAuditR20?.travellers;
 let pass=Number.isFinite(price)&&Number.isFinite(group)?price*group:null;
 return '<div class="dk-fares"><h4>'+b('เที่ยวที่เทียบราคาได้จาก R20 (DKK รวมกลุ่ม)','Comparable R20 rides (DKK, group total)')+'</h4><table><thead><tr><th>'+b('วันที่','Date')+'</th><th>Rejsekort</th><th>'+b('รายเที่ยว','Single')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+E(r.date)+'</td><td>'+fmt(r.rejsekortGroupDKK)+'</td><td>'+fmt(r.singleGroupDKK)+'</td></tr>').join('')+'<tr class="dk-total"><th>'+b('รวม','Total')+'</th><td>'+fmt(rk)+'</td><td>'+fmt(single)+'</td></tr></tbody></table>'+dkP('ส่วนต่าง '+fmt(single-rk)+' DKK เฉพาะเที่ยวที่มีราคาทั้งสองแบบ ไม่ใช่ยอดทั้งทริป และยังไม่ใช่ราคาที่ชำระแล้ว','Difference: '+fmt(single-rk)+' DKK for comparable rides only, not the whole trip or an actual payment.')+(pass!==null?dkP('City Pass Large 72 ชั่วโมงตาม R20 = '+fmt(pass)+' DKK สำหรับกลุ่ม จึงแพงกว่ายอดเที่ยวที่นำมาเทียบ; ต้องตรวจช่วงเวลาเปิดใช้และโซน หากคิดจะเพิ่มเที่ยวอื่น','R20 City Pass Large 72h = '+fmt(pass)+' DKK for the group, above the compared rides. Check activation and zones if adding other rides.'):'')+dkP('City Pass Small ครอบคลุมโซน 1–4 เท่านั้น; ไม่ถือว่าครอบคลุม Hillerød หรือเมืองอื่นนอกโซน ราคาจริงให้ดู Rejseplanen/แอปก่อนซื้อ','City Pass Small covers zones 1–4 only; do not assume coverage for Hillerød or other places outside these zones. Recheck current prices in Rejseplanen/the ticket app.')+dkLinkRow(['city','planner'])+'</div>';
}
function dkGuideLegacy(){
 const rk=dkSteps([
 ['เปิดแอป Rejsekort (ไรเซอคอร์ท) สร้างโปรไฟล์และผูกวิธีชำระเงินที่หน้าเริ่มต้น ก่อนวันใช้งาน ลอง OTP ซิมไทยเมื่ออยู่เดนมาร์ก ยังไม่ยืนยันว่าหมายเลขไทยและบัตรของเราจะใช้ได้จริง','Install Rejsekort and create a profile, attach a payment method during setup, and try Thai-SIM OTP in Denmark. Thai number and actual card acceptance remain unconfirmed.'],
 ['เปิดอินเทอร์เน็ตและสิทธิ์ตำแหน่งตามที่แอปขอ เก็บแบตเตอรี่ให้พอและไม่ปิดแอประหว่างเดินทาง','Keep mobile data and required location permissions enabled, sufficient battery, and the app running.'],
 ['ก่อนขึ้นรถที่ป้ายหรือสถานี กดวงกลมสีฟ้าเพื่อเพิ่มผู้ใหญ่ที่เดินด้วยอีก 3 คน หากเดินทางด้วยกัน 4 คน ตรวจยอดจำนวนคนแล้วปัดขวา Check in รอให้แอปแสดงตั๋วที่ใช้ได้','Before boarding, tap the blue circle and add three adult companions when there are four together. Verify the count, swipe right to check in and wait for the valid ticket.'],
 ['แสดง Show ticket ให้ผู้ตรวจสแกนจากแอปจริง ทุกคนต้องอยู่กับมือถือที่ถือตั๋ว หากแยกเที่ยวให้ซื้อตั๋ว/เช็กอินแยก','Show the live in-app ticket to inspectors. Companions must remain with the phone carrying the ticket; use separate tickets/check-ins if splitting up.'],
 ['ระหว่างเปลี่ยนรถบัส รถไฟ Metro หรือรถราง อย่าเช็กอินซ้ำหรือเช็กเอาต์กลางทาง ปัดซ้าย Check out เมื่อเดินทางถึงปลายทางและลงรถเรียบร้อย ตรวจใบเสร็จเมื่อจบทริป','On transfers, do not check out or check in again. Swipe left to check out after alighting at your final destination; review the receipt.']
 ])+dkLinkRow(['rk','transfers','payment','retired']);
 const single=dkSteps([
 ['เปิด Rejsebillet (ไรเซอบิเล็ต) หรือใช้ตู้ขายตั๋วที่สถานีรถไฟ/Metro เลือกต้นทาง ปลายทาง วันเวลา และจำนวนผู้ใหญ่ครบ ตรวจความถูกต้องก่อนจ่าย','Open Rejsebillet or a rail/Metro ticket machine. Enter origin, destination, time and all adults, then review before paying.'],
 ['รอให้ตั๋วแสดงสถานะใช้ได้ก่อนขึ้นรถ ดูจำนวนโซนและเวลาหมดอายุบนใบตั๋วหรือเวลานับถอยหลังในแอป','Wait until the ticket is valid before boarding. Check zones and expiry on the ticket or in-app countdown.'],
 ['ตั๋วโซนใน København ใช้ต่อรถบัส Metro S-tog และรถไฟตามโซน/เวลาที่กำหนด ไม่ต้องเช็กอิน–เช็กเอาต์ซ้ำ แต่ตั๋วรถท้องถิ่นใน Jutland/Funen บางประเภทใช้กับ DSB ไม่ได้','Copenhagen zone tickets allow transfers across covered modes within validity. No check-in/out is needed, but some local Jutland/Funen tickets do not cover DSB trains.'],
 ['เก็บตั๋วจริงให้พร้อมตรวจ ไม่ใช้ภาพหน้าจอแทนตั๋วในแอป ถ้าตั๋วเดิมไม่ครอบคลุมหรือหมดอายุ ต้องซื้อใหม่ก่อนขึ้น','Keep the original ticket ready for inspection. Do not use a screenshot instead of an app ticket. If coverage or validity ends, buy a new ticket before boarding.']
 ])+dkLinkRow(['rb','rbpay','single','zone','aarhus']);
 const dsb=dkSteps([
 ['ใช้ DSB Check-in แทน Rejsekort ได้เมื่อสมัครและจ่ายเงินสำเร็จ เพิ่มผู้ร่วมเดินทางให้ครบก่อนปัด Check in','DSB Check-in is an alternative if account and payment work. Add all companions before checking in.'],
 ['ก่อนขึ้นให้เลือกประเภทพาหนะ เมื่อเปลี่ยนจากรถบัสเป็นรถไฟหรือ Metro ให้ทำ Transfer check ในแอปก่อนขึ้นประเภทใหม่ แล้ว Check out หลังลงรถสุดท้าย','Select the transport mode before boarding. When changing mode, register the transfer before boarding the new mode. Check out after the final ride.'],
 ['ราคาปกติใกล้เคียง/เท่ากับ Rejsekort ตามประเภทผู้เดินทางที่ DSB ระบุ แต่เวลาและส่วนลดอาจต่างกัน ไม่ใช้สองแอปพร้อมกัน','DSB publishes equivalent fares for listed customer types, but timing/discounts may differ. Do not use both apps on the same journey.']
 ])+dkLinkRow(['dsb','dsbrules']);
 const basic=dkSteps([
 ['ซื้อ Basiskort แบบไม่ระบุชื่อได้ที่จุดขายที่ร่วมรายการ เช่น DSB 7-Eleven หรือร้านที่ระบุในแผนที่ทางการ ค่าบัตร 80 DKK ไม่รวมเงินเติม','Buy an anonymous Basiskort at participating sales outlets such as DSB 7-Eleven; card price DKK 80, excluding top-up.'],
 ['ก่อนซื้อ ให้ถามว่าใช้บัตรเดียวเพิ่มผู้ใหญ่ 3 คนได้หรือไม่ ต้องเติมเงินขั้นต่ำเท่าไรตามจำนวนคนและการเดินทางใน/ข้ามภูมิภาค ปกติยอดขั้นต่ำในภูมิภาคสำหรับผู้ใหญ่ 70 DKK/คน; ข้ามภูมิภาค 600 DKK/คน ต้องตั้งค่าก่อน','Ask for group top-up requirements and local/interregional settings. Published minimum balance is DKK 70 per adult for local travel and DKK 600 per adult for interregional travel; interregional use needs setup.'],
 ['เครื่อง Checkpoint สีเหลือง: เลือกรูปคนสองคน เพิ่มผู้ร่วมเดินทางก่อนแตะบัตร ตรวจเสียง/ข้อความยืนยัน แตะเข้าเมื่อขึ้นและแตะออกทุกครั้งเมื่อลง แม้เปลี่ยนรถ แตะเข้าเที่ยวต่อภายใน 30 นาทีเพื่อให้ระบบเชื่อมเที่ยวตามกฎ','At a yellow Checkpoint, select the two-person icon, add companions before tapping and confirm success. Check out each time you alight, including transfers, and check in again within 30 minutes for eligible linkage.'],
 ['ที่รถบัสเครื่องอยู่บนรถ ที่รถไฟ/Metro/รถรางตรวจหาเครื่องตามสถานีหรือชานชาลา ห้ามใช้บัตรเครดิตแตะเครื่องแทน Basiskort','Look for readers onboard buses and at railway/Metro/light-rail stations or platforms. An ordinary payment card is not a Basiskort.'],
 ['หากแอปใช้ไม่ได้ แต่เดินทางในเมืองไม่กี่เที่ยว ตั๋วรายเที่ยวจากตู้มักสะดวกกว่า ไม่ต้องเสียค่าบัตรและเติมเงินหรือจัดการยอดคงเหลือ','If the apps fail and you have only a few local rides, machine single tickets are often simpler than buying and topping up a card.']
 ])+dkLinkRow(['basicprice','basicbuy','basicsales','basic']);
 return '<section id="dk-transport" class="dk-guide"><h3>'+b('เดินทางใน Denmark · ควรใช้ตั๋วอะไร','Denmark transport · which ticket?')+'</h3><div class="dk-recommend"><strong>'+b('แนะนำ: Rejsekort App หากสมัครและชำระเงินได้','Recommended: Rejsekort App if account and payment work')+'</strong>'+dkP('ใช้เฉพาะเที่ยวที่ยังไม่มีตั๋ว ซื้อ/เปิดตั๋วเดิมสำหรับรถไฟที่จองไว้แล้ว การมีตั๋วเดิมไม่จำเป็นต้องเช็กอินใหม่ ยังไม่ถือว่าสมัครแอปสำเร็จจนกว่าจะทดลองจริง','Use only for rides without an existing valid ticket. Keep previously booked rail tickets; do not check in again. App setup is unconfirmed until tested.')+dkP('แผนสำรอง: Rejsebillet หรือตู้ขายตั๋ว; ใช้ DSB Check-in แทนได้หากสมัครสำเร็จ อย่ารีบซื้อ City Pass หรือ Basiskort ก่อนเทียบเที่ยวจริง','Backup: Rejsebillet or ticket machines; DSB Check-in is another option if setup works. Do not buy City Pass or Basiskort before comparing the real rides.')+'</div>'+dkFareSummary()+'<h4>'+b('ซื้อตั๋วและเช็กอินอย่างไร','How to buy and check in')+'</h4>'+dkFold('dk-rk',['Rejsekort App · สำหรับ 4 คน','Rejsekort App · travelling as four'],rk)+dkFold('dk-single',['Rejsebillet และตั๋วรายเที่ยว','Rejsebillet and single tickets'],single)+dkFold('dk-dsb',['DSB Check-in','DSB Check-in'],dsb)+dkFold('dk-basic',['Basiskort · บัตรจริงสำรอง','Basiskort · physical backup'],basic)+'<h4>'+b('วิธีขึ้นรถแต่ละประเภท','Boarding by transport type')+'</h4>'+Object.keys(DK_MODES).map(k=>dkFold('dk-mode-'+k,DK_MODES[k].title,dkMode(k))).join('')+dkFold('dk-signs',['ศัพท์บนป้ายและตู้ขายตั๋ว','Signs and ticket-machine vocabulary'],'<dl class="dk-vocab">'+[['Afgange','อัฟกังเออ','เที่ยวออก / Departures'],['Ankomster','อังคำสเตอ','เที่ยวถึง / Arrivals'],['Spor','สปอร์','ชานชาลา / Track'],['Vogn','วอว์น','ตู้โดยสาร / Coach'],['Plads','พลัส','หมายเลขที่นั่ง / Seat'],['Forsinket','ฟอร์ซิงเค็ด','ล่าช้า / Delayed'],['Aflyst','อัฟลึสต์','ยกเลิก / Cancelled'],['Billet','บิเล็ต','ตั๋ว / Ticket'],['Udgang','อูดกัง','ทางออก / Exit'],['Stoppested','สต็อปเปอสเตด','ป้ายรถ / Stop']].map(([word,pron,desc])=>'<dt>'+E(word)+' <span class="th">('+E(pron)+')</span></dt><dd>'+E(desc)+'</dd>').join('')+'</dl>'+dkLinkRow(['planner','dot']))+'<small class="dk-verified">'+b('ข้อมูลวิธีใช้จากผู้ให้บริการ ตรวจ 21 ธ.ค. 2026 · เวลา/ราคาเที่ยวจริงต้องตรวจอีกครั้ง','Operator guidance checked 21 Dec 2026 · live fares and departures must be rechecked')+'</small></section>';
}
function familyFold(th,en,body,cls='family-context'){
 const d=document.createElement('details');d.className=cls;d.innerHTML='<summary>'+b(th,en)+'</summary><div class="family-fold-body">'+body+'</div>';return d;
}
// Public navigation notes: only public places, operator maps and boarding instructions.
// Timetables, reservations and the original private R20 remain unchanged.
const WAY_SOURCES={
 stop3:['Rejseplanen · เที่ยวรถจากป้ายศาลาว่าการและลำดับป้าย','Rejseplanen · City Hall departures and stopping sequence','https://www.rejseplan.dk/bin/stboard.exe/mn?L=vs_rp4.vs_dsb&boardType=dep&input=751300701&maxJourneys=&ml=m&productsFilter=1111111111111111&protocol=https%3A&selectDate=today&start=yes&time=now'],
 stationA:['DSB · สถานีรถไฟกลาง Aarhus','DSB · Aarhus Central Station','https://www.dsb.dk/en/stationer/aarhus-central-station'],
 planner:['Rejseplanen · ตรวจเที่ยวจริงและแผนที่ป้าย','Rejseplanen · live departures and stop maps','https://www.rejseplanen.dk/'],
 museum:['Den Gamle By · วิธีเดินทางและทางเข้า','Den Gamle By · directions and entrance','https://www.dengamleby.dk/en/plan-your-visit/directions-and-parking/'],
 park:['Midttrafik · ผังป้าย Park Allé','Midttrafik · Park Allé stop map','https://www.midttrafik.dk/media/3yro4pep/park-all%C3%A9_stoppesteder_2025-26_tus.pdf'],
 line3:['Midttrafik · ผังป้ายสาย 3A','Midttrafik · route 3A stop list','https://www.midttrafik.dk/media/1msfyahw/stoppestedsliste_aarhus_2025-26_3a.pdf'],
 holiday:['Midttrafik · ตารางวันหยุด Aarhus','Midttrafik · Aarhus holiday service','https://www.midttrafik.dk/media/5tecfhrg/aarhus_sc3a6rlige-kc3b8rselsdage_2026-27.pdf'],
 board:['Midttrafik · วิธีขึ้นรถและขอลง','Midttrafik · boarding and requesting a stop','https://www.midttrafik.dk/media/zdlhmxaj/14885_midttrafik_nyibussen_guide_a4_r6.pdf'],
 palace:['Frederiksborg · วิธีเดินทาง','Frederiksborg · public transport','https://frederiksborg.dk/en/visit'],
 m1:['Metro · แผนที่ M1','Metro · M1 line','https://m.dk/en/routes-and-timetables/vanloese-vestamager/'],
 m2:['Metro · แผนที่ M2','Metro · M2 line','https://m.dk/en/routes-and-timetables/vanloese-koebenhavns-lufthavn/'],
 m3:['Metro · แผนที่ M3','Metro · M3 line','https://m.dk/en/routes-and-timetables/cityring/'],
 stog:['DSB · ตารางและสถานี S-tog','DSB · S-train timetable and stations','https://www.dsb.dk/globalassets/pdf/koereplaner/s-tog/s26/s-tog-s26.pdf'],
 bus5:['Rejseplanen · ตัวอย่างลำดับป้าย 5C (ไม่ใช่รอบจอง)','Rejseplanen · example 5C stop sequence (not a booked departure)','https://www.rejseplan.dk/bin/stboard.exe/mn?L=vs_rp4.vs_dsb&boardType=arr&cmsType=1&input=000050460&maxJourneys=&ml=m&productsFilter=1111111111111111&protocol=https%3A&selectDate=today&start=yes&time=now'],
 bus6:['Rejseplanen · ตัวอย่างเส้นทาง 6A','Rejseplanen · example 6A service','https://www.rejseplan.dk/bin/stboard.exe/mn?L=vs_rp4.vs_dsb&boardType=dep&cmsType=1&currentSqResultsContentType=STATIONBOARD&input=Bispebjerg+Torv+%28Tagensvej%29%23361&ml=m&productsFilter=1111111111111111&selectDate=today&start=yes&time=now']
};
function wayLink(th,en,url){return '<a class="way-link" href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+b(th,en)+' ↗</a>'}
function wayWalk(from,to,th='🗺 เปิดแผนที่ทางเดิน',en='🗺 Walking directions'){return wayLink(th,en,'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(from)+'&destination='+encodeURIComponent(to)+'&travelmode=walking')}
function wayStep(th,en,links=''){const words=/(3A Tilst|3A Aarhus Ø|Park Allé\/Rådhuset|Banegårdspladsen|Mølleparken\/Thorvaldsensgade|Afgange|Abfahrt|Gleis|Spor|STOP|Vogn|Wagen|Platz|Nørreport St\.|Buddinge|Hundige|Farum|Høje Taastrup|Vanløse|Polititorvet|Københavns Lufthavn)/g;return '<li><div>'+b(th,en).replace(words,'<strong>$1</strong>')+'</div>'+links+'</li>'}
function wayRefs(keys){return '<details class="way-sources"><summary>'+b('แหล่งข้อมูลและผังเส้นทาง','Official sources and route maps')+'</summary>'+keys.map(k=>wayLink(...WAY_SOURCES[k])).join('')+'</details>'}
const WAY_CITY=' København, Denmark',WAY_AAR=' Aarhus, Denmark',WAY_HILL=' Hillerød, Denmark';
const wayC=s=>s+','+WAY_CITY,wayA=s=>s+','+WAY_AAR,wayH=s=>s+','+WAY_HILL;
// Route instructions read like a personal guide: reach the stop, board, alight.
function wayPhase(th,en,items,links=''){
 return '<section class="way-phase"><h4>'+b(th,en)+'</h4><ol class="way-steps">'+items.map(x=>wayStep(x[0],x[1],x[2]||'')).join('')+'</ol>'+links+'</section>';
}
function wayGroup(th,en,body){return '<section class="way-leg"><h4 class="way-leg-title">'+b(th,en)+'</h4>'+body+'</section>'}
const wayTo=['🚶 ไปจุดขึ้นรถ','🚶 Find your boarding point'],wayOn=['🚌 ตอนขึ้นรถ','🚌 Boarding'],wayOff=['🔴 ตอนลงรถ','🔴 Alighting'];
const wayTicket=['เปิดตั๋วเดิมที่ใช้ได้สำหรับทุกคน หากยังไม่มี ให้ซื้อหรือเช็กอินก่อนขึ้น (ดูวิธีใช้ตั๋วด้านล่าง)','Use valid existing tickets for everyone. If not ticketed, buy or check in before boarding (see ticket guide below).'];
const wayTransfer=['เมื่อต่อรถ ใช้ตั๋วเดิมเมื่อครอบคลุมโซนและเวลา หากใช้ DSB Check-in ต้องลงทะเบียนเมื่อเปลี่ยนประเภทพาหนะ','On transfer, keep a valid ticket if it covers the zones and time. DSB Check-in requires registering a change of transport mode.'];
const wayEnd=['ถ้าใช้แอปแบบเช็กอิน ให้เช็กเอาต์เมื่อจบการเดินทางจริง ไม่ใช่ตอนเปลี่ยนรถ ถ้าใช้ตั๋วรายเที่ยวที่ยังใช้ได้ ไม่ต้องเช็กเอาต์','For check-in apps, check out at the actual end of the journey, not during a transfer. Valid single tickets do not require check-out.'];
const wayWait=['ยืนบนทางเท้าให้คนขับเห็น ยกมือส่งสัญญาณ แล้วรอให้รถจอดและคนลงก่อน','Stand visibly on the pavement, raise a hand to signal, and wait until the bus stops and passengers get off.'];
const wayDoors=['ขึ้นตามป้ายประตูบนรถ ถ้าไม่แน่ใจให้ถามคนขับที่ประตูหน้า','Follow the bus door signs. If unsure, ask the driver at the front.'];
function wayWalkItem(from,to,th='เดินตามแผนที่ไปยังจุดหมาย',en='Follow the walking map to your destination'){return [th,en,wayWalk(from,to)]}
function wayBus(from,dir,off,opts={}){
 const trip=opts.trip||'';
 const dest=opts.dest||'';
 const go=[...from,[dir[0],dir[1]],['เปิดเที่ยวจริงใน Rejseplanen ตรวจตำแหน่งป้ายและชื่อปลายทางก่อนออกเดิน','Open the actual trip in Rejseplanen; confirm the stop and destination before leaving.',wayLink(...WAY_SOURCES.planner)]];
 const board=[['ดูเลขสายและชื่อปลายทางบนหน้ารถให้ตรงกับเที่ยวที่ตรวจแล้ว'+(dest?' โดยมองหา '+dest:''),'Match the route number AND destination on the front display to the checked trip'+(dest?': '+dest:'.')],wayWait,wayTicket,opts.aarhus?['รถบัสเมืองสีเหลืองขึ้นได้ทุกประตู ไม่มีขายตั๋วบนรถ หากใช้ Basiskort ให้เช็กอินที่เครื่องประตูกลางทันทีหลังขึ้น','Yellow city buses allow any door; no onboard ticket sales. With Basiskort, check in at the middle-door reader immediately after boarding.']:wayDoors];
 if(opts.ask)board.push(['ถ้าไม่แน่ใจ ให้ยื่นประโยคนี้ให้คนขับดู: Does this bus stop at Den Gamle By?','If unsure, show the driver: Does this bus stop at Den Gamle By?']);
 const out=[opts.before||['เมื่อจอแสดงว่าป้ายถัดไปคือ '+off+' ให้กด STOP หนึ่งครั้ง','When the next-stop display shows '+off+', press STOP once.'],['ถ้ามีคนกดขอลงแล้ว ไม่ต้องกดซ้ำ รอรถจอดแล้วลงตามป้ายประตู หากไม่เปิดให้กดปุ่มเปิดประตู','If a stop is already requested, do not press again. Wait until stopped; use the designated exit or press the door-open button if needed.'],['ลงที่ '+off,'Get off at '+off],...(opts.after||[])];
 if(opts.transfer)out.push(wayTransfer);else out.push(wayEnd);
 return wayPhase(...wayTo,go)+wayPhase(...wayOn,board)+wayPhase(...wayOff,out);
}
function wayTrain(line,from,off,opts={}){
 const de=opts.german, s=opts.s, surface=opts.before||[];
 const go=[...surface,[de?'ที่ '+from+' มองหาจอ Abfahrt (เที่ยวออก)':'ที่ '+from+' มองหาจอ Afgange (เที่ยวออก)'+(s?' และป้าย S สีแดง':''),de?'At '+from+', find the Abfahrt (departures) board.':'At '+from+', find the Afgange (departures) board'+(s?' and red S sign.':'.')],[de?'หา '+line+' และหมายเลข Gleis (ชานชาลา) จากตั๋วเทียบจอจริง':'หา '+line+' แล้วดูหมายเลข Spor (ชานชาลา) จากจอจริง','Find '+line+' and its current platform on the departure board.'],opts.dir||['ตรวจว่ามี '+off+' ในรายชื่อสถานีที่จะจอด','Check that '+off+' is in the stopping list.'],['เดินตามป้ายชานชาลา ใช้ทางเชื่อม บันไดหรือลิฟต์ ห้ามข้ามรางเอง','Follow the platform signs via designated passages, stairs or lifts. Never cross tracks.']];
 const board=[de?['ใช้ตั๋วรถไฟระหว่างประเทศและใบจองตามกำหนดการ ไม่ซื้อตั๋วท้องถิ่นหรือเช็กอินเพิ่ม','Use the international rail ticket and reservation from the itinerary, not a local ticket or extra check-in.']:wayTicket,['เมื่อรถจอด ให้คนลงก่อน กดปุ่มเปิดประตูหากจำเป็น แล้วขึ้นรถ','Allow alighting passengers first; press the door button if needed.'],de?['ดูเลข Wagen (ตู้โดยสาร) และ Platz (ที่นั่ง) ตามตั๋ว','Find Wagen (coach) and Platz (seat) on your ticket.']:s?['นั่งที่ว่างได้ ไม่ต้องจองที่นั่ง S-tog','Sit in a free seat; no S-train reservation needed.']:['ดู Vogn (ตู้โดยสาร) และ Plads (ที่นั่ง) หรือเลขตู้/ที่นั่งบนตั๋ว หากมีใบจอง ใช้ที่นั่งตามตั๋ว','Match the coach and seat to your reservation, if any.'],['วางกระเป๋าในที่เก็บที่อนุญาต ไม่กีดขวางทางเดิน','Place luggage in allowed storage areas; keep aisles clear.']];
 const out=[['ดูจอชื่อสถานีถัดไป เตรียมสัมภาระก่อนถึง '+off,'Watch the next-stop display and prepare luggage before '+off],['ลงเมื่อรถหยุดที่ '+off+' ไม่ต้องกด STOP','Alight at '+off+' when stopped. No STOP button needed.'],...(opts.after||[])];
 if(opts.transfer)out.push(['ถ้ารถช้าและเสี่ยงพลาดขบวนต่อ ให้ถามเจ้าหน้าที่เรื่องตั๋วเดิมก่อนซื้อเพิ่ม','If delayed and at risk of missing a connection, ask staff about your existing ticket before buying another.']);else out.push(wayEnd);
 return wayPhase('🚶 ไปชานชาลา','🚶 Find the platform',go)+wayPhase('🚆 ตอนขึ้นรถไฟ','🚆 Boarding the train',board)+wayPhase('🔴 ตอนลงรถไฟ','🔴 Alighting',out);
}
function wayMetroPhase(line,at,next,off,opts={}){
 const go=[...(opts.before||[]),['มองหาป้าย M ที่ '+at+' แล้วเดินตามป้าย '+line,'At '+at+', look for M and follow signs for '+line],['เลือกชานชาลาฝั่งที่สถานีถัดไปคือ '+next+' ดูชื่อสถานีบนผัง หรือจอเที่ยวจริง','Choose the platform whose next station is '+next+'. Check the platform map or live departure display.'],...(opts.dir?[opts.dir]:[])];
 const board=[wayTicket,['ยืนหลังแนวกั้น รอประตูเปิดและให้คนลงก่อนแล้วขึ้น','Wait behind the barrier, let doors open and allow people off first.']];
 const out=[['ติดตามชื่อสถานีบนจอ ไม่ต้องกด STOP ลงที่ '+off,'Follow the station display; no STOP button. Alight at '+off],...(opts.after||[])];
 if(opts.transfer)out.push(wayTransfer);else out.push(wayEnd);
 return wayPhase('🚶 ไปชานชาลา','🚶 Find the platform',go)+wayPhase('Ⓜ️ ตอนขึ้น Metro','Ⓜ️ Boarding Metro',board)+wayPhase('🔴 ตอนลง Metro','🔴 Alighting',out);
}
function wayRoute(id){
 let body='',refs=['planner'],title=['🧭 ไปขึ้นรถอย่างไร · ลงที่ไหน','🧭 Where to board and alight'],note='';
 const rail=(l,f,o,x={})=>wayTrain(l,f,o,x);
 const walk=wayWalkItem;
 const stationTransfer=['เดินตามป้ายเปลี่ยนรถภายในสถานี ไม่ออกไปบนถนนโดยไม่จำเป็น','Follow transfer signs inside the station; no need to exit to the street.'];
 const railData={
  'd22-e-a400282a2a70':['ECE 396','Hamburg Hbf','Odense St.',{german:true,transfer:true}],
  'd22-e-439539d9dd0e':['IC 834','Odense St.','Slagelse',{}],
  'd26-e-cdcdd5dac216':['IC 121','Slagelse St.','Aarhus H',{}],
  'd27-e-ac3d4406e316':['IC 456','Aarhus H','Odense St.',{transfer:true}],
  'd27-e-01c4870cf60c':['IC 156','Odense St.','København H',{before:[stationTransfer]}],
  'd31-e-17ca70a3ac74':['IC 839','København H','Slagelse',{}],
  'd01-e-d66738c00df6':['IC 834','Slagelse St.','København H',{}],
  'd06-e-7683c21c27c1':['Kystbanen','Helsingør St.','København H',{}],
  'd08-e-0859262bdc55':['RE 1046','København H','Københavns Lufthavn',{after:[['เดินตามป้าย Terminal 2 แล้วดูจอเที่ยวบินและเคาน์เตอร์เช็กอิน','Follow airport signs to Terminal 2 and check flight and check-in counter screens.']]}]
 };
 if(railData[id])body=rail(...railData[id]);
 else switch(id){
 case 'd22-e-5c0db079c100':
  title=['🚆 เปลี่ยนขบวนที่ Odense','🚆 Change trains at Odense'];
  body=wayPhase('🚶 ลงจากขบวนแรกและหาชานชาลา','🚶 Alight and find the next platform',[
   ['ก่อนถึง Odense เก็บกระเป๋าให้ครบ แล้วลงเมื่อรถจอด','Gather all bags before Odense and alight when stopped.'],
   ['ดูจอ Afgange (เที่ยวออก) หา IC 834 และหมายเลข Spor (ชานชาลา)','Find IC 834 and Spor (platform) on the departure board.'],
   ['เดินตามป้ายชานชาลา ใช้ทางเชื่อม บันไดหรือลิฟต์ ห้ามข้ามรางเอง','Follow platform signs via passages, stairs or lifts. Never cross tracks.']])
   +wayPhase('🚆 รอขบวนต่อ','🚆 Wait for the connection',[['เทียบจอขบวนและตู้โดยสารกับตั๋วเดิม','Match train and carriage to the existing ticket.'],['ถ้ารถแรกช้า ให้ถามเจ้าหน้าที่เรื่องสิทธิเดินทางต่อก่อนซื้อใหม่','If the first train is late, ask staff about onward travel before buying again.']]);break;
 case 'd26-e-1cde8703c95a':
  title=['🚌 แผนสำรอง: ขึ้นรถบัส 3A ไป Den Gamle By','🚌 Backup: bus 3A to Den Gamle By'];
  body=wayBus([
   ['เมื่อฝากกระเป๋าเสร็จ ออกจาก Aarhus H ทางลานหน้าสถานี Banegårdspladsen (เป็นชื่อลาน ไม่ใช่ชื่อป้ายรถบัส)','After storing bags, exit Aarhus H towards Banegårdspladsen (the station square, not the bus stop).'],
   walk(wayA('Aarhus H, Banegårdspladsen 1'),wayA('Park Allé/Rådhuset bus stop'),'เดินเข้าถนน Park Allé ไปทางศาลาว่าการ (Rådhuset) มองหาป้ายฝั่งซ้าย','Walk into Park Allé towards City Hall (Rådhuset); look on the left.'),
   ['มองป้ายชื่อ Park Allé/Rådhuset ฝั่งศาลาว่าการ ตามผังป้ายเดียวกันมี 3A Tilst, 14 Grøfthøj, 42 Stavtrup','Look for Park Allé/Rådhuset on the City Hall side. The official map groups 3A Tilst, 14 Grøfthøj and 42 Stavtrup there.',wayLink('🗺 ผังป้ายจริง','🗺 Official stop map',WAY_SOURCES.park[2])]
  ],['รอ 3A ทิศ Tilst (ชื่อปลายทางสุดสาย) ไม่ใช่ 3A Aarhus Ø ที่อยู่ฝั่งตรงข้าม','Wait for 3A towards Tilst (its final destination), not 3A Aarhus Ø on the opposite side.'],'Den Gamle By',{
   dest:'3A Tilst',aarhus:true,ask:true,before:['ตามเส้นทางปกติ รถจะผ่าน Mølleparken/Thorvaldsensgade ก่อน เมื่อจอขึ้นป้ายถัดไป Den Gamle By ให้กด STOP หนึ่งครั้ง','Normally the bus first passes Mølleparken/Thorvaldsensgade. When the next-stop display shows Den Gamle By, press STOP once.'],
   after:[walk(wayA('Den Gamle By bus stop'),wayA('Den Gamle By, Viborgvej 2'),'เดินไปประตูพิพิธภัณฑ์ที่ Viborgvej 2 ตรงมุม Silkeborgvej ไม่ต้องนั่งต่อถึง Ringgaden/Viborgvej','Walk to Viborgvej 2 at the Silkeborgvej corner; do not ride to Ringgaden/Viborgvej.')]});
  refs=['stationA','museum','park','line3','stop3','holiday','board','planner'];
  note=dkP('วันที่ 26 ธันวาคมใช้ตารางวันหยุด รอบสำรอง 09:39–09:51 ยังไม่ได้ยืนยัน ให้ตรวจเที่ยวจริงก่อนใช้ หากเดินได้ให้ใช้แผนหลัก','26 December uses the holiday timetable. The backup 09:39–09:51 remains unconfirmed. Check the actual departure; use the main walking plan if feasible.');break;
 case 'd28-e-ea6d7fde6a44':
 case 'd02-e-634997b43e38':{
  const garden=id.startsWith('d28'),off=garden?'Nørreport St. (Nørre Voldgade)':'Hovedbanegården, Tivoli (Bernstorffsgade)';
  body=wayBus([walk(wayC('Danhostel Copenhagen City'),wayC('Otto Mønsteds Plads (Rysensteensgade)'),'จาก Danhostel เดินไปป้าย Otto Mønsteds Plads (Rysensteensgade)','From Danhostel, walk to Otto Mønsteds Plads (Rysensteensgade).')],['รอ 5C ฝั่งที่ป้ายถัดไปคือ Polititorvet และมี '+off+' อยู่ในรายชื่อป้าย ไม่ใช่ฝั่งสนามบิน','Wait for 5C with Polititorvet next and '+off+' on its stop list, not the airport direction.'],off,{dest:'5C',after:[walk(wayC(off),wayC(garden?'Kongens Have':'Colbjørnsensgade 5–11'),garden?'เดินต่อไปสวน Kongens Have':'เดินต่อไปจุดฝากกระเป๋าตามที่อยู่ในกำหนดการ',garden?'Walk to Kongens Have.':'Walk to the luggage storage address in the itinerary.')]});refs=['bus5','planner'];break;}
 case 'd29-e-a1275fe58e04':
  body=wayGroup('🚆 ช่วงที่ 1: S-tog A ไป Hillerød','🚆 Leg 1: S-train A to Hillerød',rail('S-tog A','København H','Hillerød',{s:true,transfer:true,before:[walk(wayC('Danhostel Copenhagen City'),wayC('København H'),'เดินจาก Danhostel ไปสถานี København H','Walk from Danhostel to København H.')],dir:['มองป้าย Hillerød ไม่ใช่ Hundige','Look for Hillerød, not Hundige.']}))
   +wayGroup('🚌 ช่วงที่ 2: รถบัส 301 ไปปราสาท','🚌 Leg 2: bus 301 to the castle',wayBus([['เดินไปสถานีรถบัสข้าง Hillerød St. ตรวจช่องจอดใน Rejseplanen (ยังไม่ยืนยันช่องจอด)','Walk to the bus station next to Hillerød St. Check the bay in Rejseplanen; it is not confirmed.']],['เลือกสาย 301 ที่จอด Frederiksborg Slot (Slangerupgade)','Choose 301 serving Frederiksborg Slot (Slangerupgade).'],'Frederiksborg Slot (Slangerupgade)',{dest:'301',after:[walk(wayH('Frederiksborg Slot (Slangerupgade)'),wayH('Frederiksborg Slot 10'),'เดินจากป้ายเข้าปราสาท','Walk from the stop to the castle.')]}));refs=['palace','stog','planner'];break;
 case 'd29-e-a0484493b3bb':
  body=wayGroup('🚌 ช่วงที่ 1: 302 ไป Hillerød St.','🚌 Leg 1: 302 to Hillerød St.',wayBus([walk(wayH('Frederiksborg Slot 10'),wayH('Frederiksborg Slot (Slangerupgade)'),'เดินกลับป้าย Frederiksborg Slot (Slangerupgade)','Walk back to Frederiksborg Slot (Slangerupgade).')],['ตรวจฝั่งป้ายที่สาย 302 มี Hillerød St. อยู่ในรายชื่อป้ายถัดไป','Choose the street side where 302 serves Hillerød St. ahead.'],'Hillerød St.',{dest:'302',transfer:true}))
   +wayGroup('🚆 ช่วงที่ 2: S-tog A ไป Sorgenfri','🚆 Leg 2: S-train A to Sorgenfri',rail('S-tog A','Hillerød','Sorgenfri',{s:true,dir:['ตามปกติทิศ Hundige ตรวจว่าจอด Sorgenfri','Usual direction Hundige; confirm Sorgenfri is served.'],after:[walk('Sorgenfri St., Lyngby, Denmark','Classic Car House, Lyngby, Denmark','ออกจากสถานีแล้วเดินไป Classic Car House','Exit and walk to Classic Car House.')]}));refs=['palace','stog','planner'];break;
 case 'd28-e-0036df689bbe':
  body=wayGroup('Ⓜ️ ช่วงที่ 1: M3','Ⓜ️ Leg 1: M3',wayMetroPhase('M3','Marmorkirken','Kongens Nytorv','Kongens Nytorv',{transfer:true,before:[walk(wayC('Frederiks Kirke'),wayC('Marmorkirken Metro'),'เดินจาก Frederiks Kirke ไปสถานี Marmorkirken','Walk from Frederiks Kirke to Marmorkirken station.')]}))+wayGroup('Ⓜ️ ช่วงที่ 2: M2','Ⓜ️ Leg 2: M2',wayMetroPhase('M2','Kongens Nytorv','Christianshavn','Christianshavn',{before:[stationTransfer],dir:['มองปลายทาง Københavns Lufthavn','Look for Københavns Lufthavn.'],after:[walk(wayC('Christianshavn Metro'),wayC('Sankt Annæ Gade 29'),'เดินไป Sankt Annæ Gade 29','Walk to Sankt Annæ Gade 29.')]}));refs=['m3','m2','planner'];break;
 case 'd28-e-745add7e8ae3':
  body=wayMetroPhase('M1','Christianshavn','Kongens Nytorv','Kongens Nytorv',{before:[walk(wayC('Vor Frelsers Kirke'),wayC('Christianshavn Metro'),'เดินจาก Vor Frelsers Kirke กลับสถานี Christianshavn','Walk from Vor Frelsers Kirke back to Christianshavn.')],dir:['ดูป้ายปลายทาง Vanløse','Look for Vanløse.'],after:[['เดินตามป้ายทางออกไปจัตุรัส','Follow exit signs to the square.']]});refs=['m1','planner'];break;
 case 'd30-e-e92ce16886cc':
  body=wayMetroPhase('M3','Gammel Strand','Kongens Nytorv','Marmorkirken',{before:[['เดินไปสถานี Gammel Strand ตามแผน','Walk to Gammel Strand station as planned.',wayLink('🗺 ตำแหน่งสถานี','🗺 Station location','https://www.google.com/maps/search/?api=1&query=Gammel+Strand+Metro+Copenhagen')]],after:[walk(wayC('Marmorkirken Metro'),wayC('Kastellet'),'ออกจากสถานีแล้วเดินไป Kastellet','Exit and walk to Kastellet.')]});refs=['m3','planner'];break;
 case 'd30-e-676d35028615':
  body=rail('S-tog B','Østerport','Emdrup',{s:true,before:[walk(wayC('Den Lille Havfrue'),wayC('Østerport Station'),'เดินจากรูปปั้น Den Lille Havfrue ไป Østerport มองหาป้าย S ไม่ใช่ Metro','Walk from Den Lille Havfrue to Østerport. Look for S rather than Metro.')],dir:['ดูปลายทาง Farum และตรวจว่าจอด Emdrup','Look for Farum and confirm Emdrup is served.'],after:[walk(wayC('Emdrup St.'),wayC('Grundtvigs Kirke'),'เดินต่อไป Grundtvigs Kirke','Walk to Grundtvigs Kirke.')]});refs=['stog','planner'];break;
 case 'd30-e-f20d3020dc67':
  body=wayGroup('🚌 ช่วงที่ 1: 6A','🚌 Leg 1: 6A',wayBus([walk(wayC('Grundtvigs Kirke'),wayC('Bispebjerg Torv (Tagensvej)'),'เดินจาก Grundtvigs Kirke ไปป้าย Bispebjerg Torv (Tagensvej)','Walk from Grundtvigs Kirke to Bispebjerg Torv (Tagensvej).')],['รอ 6A ทิศ Nørreport St. ที่จอด Skjolds Plads St. ไม่ใช่ Buddinge','Wait for 6A towards Nørreport St., serving Skjolds Plads St., not Buddinge.'],'Skjolds Plads St. (Tagensvej)',{dest:'6A',transfer:true}))
   +wayGroup('Ⓜ️ ช่วงที่ 2: M3','Ⓜ️ Leg 2: M3',wayMetroPhase('M3','Skjolds Plads','Vibenshus Runddel','Gammel Strand',{before:[walk(wayC('Skjolds Plads St. (Tagensvej)'),wayC('Skjolds Plads Metro'),'ลงรถบัสแล้วเดินตามป้าย M','Alight from the bus and follow M signs.')],after:[walk(wayC('Gammel Strand Metro'),wayC('Christiansborg Slot'),'เดินต่อไป Christiansborg Slot','Walk to Christiansborg Slot.')]}));refs=['bus6','m3','planner'];break;
 case 'd02-e-0c8f0a452903':
  body=rail('S-tog B','København H','Carlsberg',{s:true,before:[walk(wayC('Colbjørnsensgade 5–11'),wayC('København H'),'เดินจากจุดฝากกระเป๋าไป København H','Walk from the luggage drop to København H.')],dir:['ดูปลายทาง Høje Taastrup และตรวจว่าจอด Carlsberg','Look for Høje Taastrup and confirm Carlsberg is served.'],after:[walk(wayC('Carlsberg St.'),wayC('Home of Carlsberg'),'เดินต่อไป Home of Carlsberg','Walk to Home of Carlsberg.')]});refs=['stog','planner'];break;
 default:return null;
 }
 return {title,body:(note?'<div class="way-caution">'+note+'</div>':'')+body+wayRefs(refs)+(id==='d26-e-1cde8703c95a'?dkLinkRow(['aarhus','aarhusdoors','basic']):'')};
}
function wayInsert(a){
 const route=wayRoute(a.dataset.eventId);if(!route)return null;
 // The special Aarhus bus is strictly a backup. Keep the walking option upfront.
 if(a.dataset.eventId==='d26-e-1cde8703c95a'){
  const old=a.querySelector(':scope > p');if(old)old.innerHTML=b('แผนหลักคือเดิน 20–25 นาที มีเวลาเผื่อ 2–7 นาที หากฝนตกให้พิจารณารถบัส 3A ตามขั้นตอนด้านล่าง','Main plan: walk 20–25 minutes with a 2–7 minute buffer. In rain, consider bus 3A using the steps below.');
  const p=document.createElement('div');p.className='way-main';
  p.innerHTML='<strong>'+b('🚶 แผนหลัก: เดินไปทางเข้าพิพิธภัณฑ์','🚶 Main plan: walk to the museum entrance')+'</strong>'+dkP('หลังฝากกระเป๋าเสร็จ ให้ออกจากอาคารสถานีรถไฟกลาง Aarhus H ทางประตูที่ออกสู่ลานกว้างหน้าสถานี (ชื่อ Banegårdspladsen) กดแผนที่เพื่อนำทางไปยังประตูทางเข้าพิพิธภัณฑ์ที่ Viborgvej 2 หากไม่สะดวกเดิน ให้เลือกวิธีขึ้นรถบัสด้านล่าง','Leave Aarhus H towards Banegårdspladsen. Open walking directions to the Viborgvej 2 entrance at Silkeborgvej/Viborgvej. Allow the planned 20–25 minutes; open the backup below if walking is unsuitable.')+wayWalk(wayA('Aarhus H'),wayA('Den Gamle By, Viborgvej 2'));
  const pos=a.querySelector(':scope > p,:scope > .route-breakdown');if(pos)pos.after(p);else a.append(p);
 }
 const fold=familyFold(...route.title,route.body,'family-context family-boarding way-specific');
 if(a.dataset.eventId==='d26-e-1cde8703c95a'){const prev=a.querySelector(':scope > .practical-note');if(prev){prev.querySelector('summary').innerHTML=b('เวลาเดินและรอบสำรองที่เคยบันทึก','Previously recorded walking and backup times');fold.querySelector('.family-fold-body').append(prev)}}
 return fold;
}

function dkDayModes(root,k){
 const dkDays=new Set(['d22','d23','d24','d25','d26','d27','d28','d29','d30','d31','d01','d02','d06','d07','d08']);if(!dkDays.has(k))return;
 // Reuse the verified guide text, rather than maintaining different instructions on different pages.
 const guide=document.createElement('template');guide.innerHTML=dkGuide();
 const procedures=['dk-dsb'].map(id=>guide.content.querySelector('#'+id)).filter(Boolean);
 for(const a of root.querySelectorAll('.timeline-event')){
  const text=[...a.querySelectorAll(':scope > h3,:scope > p,:scope > .route-breakdown')].map(p=>p.textContent).join(' ');
  const heading=a.querySelector('h3')?.textContent||'';
  if(/ฝากกระเป๋า|รับกระเป๋า|luggage storage|collect luggage/i.test(heading)&&!/นั่งรถ|ขึ้นรถ|เดินทางด้วย|bus to|train to/i.test(heading)){
   if(k==='d26'&&/ฝากกระเป๋า/i.test(heading)){a.append(familyFold('🧳 วิธีฝากกระเป๋า','🧳 How to store luggage',dkSteps([['เลือกตู้ที่ใส่กระเป๋าได้ครบ ปิดประตูแล้วกดเบา ๆ 3–4 วินาที','Choose a suitable locker, close and press the door gently for 3–4 seconds.'],['ไปที่เครื่องชำระเงินที่ส่งเสียง ใช้บัตร Visa หรือ Mastercard จ่ายค่าฝาก','Go to the payment terminal that beeped and pay by card.'],['เก็บใบเสร็จและถ่ายรูป QR Code ไว้ สแกนเมื่อกลับมารับกระเป๋า','Keep the receipt and photograph the QR code for collection.']])+ '<p><a href="https://www.dsb.dk/en/all-about-the-journey/at-the-station/lockers">DSB · Luggage lockers</a></p>','family-context'))}continue;
  }
  const modes=[];
  if(/\b(?:ICL?\s*\d+|ECE\s*\d+|RE\s*\d+|Kystbanen|InterCity)\b/i.test(text))modes.push('train');
  if(/\bS[- ]?(?:tog|train)\b/i.test(text))modes.push('strain');
  if(/\bM[1-4]\b|\bMetro\b/i.test(text))modes.push('metro');
  if(/\bBus\s*\d|รถบัส(?:สาย|\s*\d)|\b(?:5C|6A|3A)\b/i.test(text))modes.push(k==='d26'||k==='d27'?'aarhus':'bus');
  if(/\b(?:Letbanen|Letbane)\b/i.test(text)&&!modes.includes('aarhus'))modes.push('aarhus');
  if(/\bHavnebus\b|harbour bus/i.test(text))modes.push('harbour');
  const specific=wayInsert(a);if(!specific&&!/นั่งรถ|ขึ้นรถ|เดินทางด้วย|รถไฟจาก|รถบัสจาก|metro from|take the|train from|bus from/i.test(heading))continue;if(!modes.length&&!specific)continue;
  const titles={train:['🚆 รถไฟ','🚆 Train'],strain:['🚆 รถไฟ S-tog','🚆 S-train'],metro:['Ⓜ Metro','Ⓜ Metro'],bus:['🚌 รถบัส','🚌 Bus'],aarhus:['🚌 รถบัส/รถราง Aarhus','🚌 Aarhus bus/light rail'],harbour:['⛴ รถโดยสารทางน้ำ','⛴ Harbour bus']};
  const modeNames=lang=>modes.map(id=>titles[id][lang==='th'?0:1]).join(' · ');
  const labels=['วิธีขึ้นรถ: '+modeNames('th'),'How to board: '+modeNames('en')];
  const modeBody=modes.map(id=>'<section class="family-mode"><h4>'+b(...titles[id])+'</h4>'+dkModePhases(id)+'</section>').join('');
  const instructions=specific||familyFold(...labels,modeBody,'family-context family-boarding');
  const booked=(data.eventDocuments?.[a.dataset.eventId]||[]).some(id=>{const d=data.privateDocuments?.[id];return d&&!/ใบเสร็จ|receipt|kvittering/i.test([d.th,d.en,d.filename].join(' '))&&/ตั๋วรถไฟ|train ticket|billet/i.test([d.th,d.en,d.filename].join(' '))});
  const localTrip=!modes.includes('train')&&modes.some(m=>['aarhus','bus','metro','strain','harbour'].includes(m));
  const ticketBody=booked?dkP('ซื้อตั๋วแล้ว เปิดตั๋วในการ์ดนี้ให้เจ้าหน้าที่ตรวจ ไม่ต้องซื้อหรือเช็กอินซ้ำ','Already booked. Show your existing ticket. Do not check in again.'):localTrip?dsbCheckinSteps()+dkP(modes.includes('aarhus')?'หากเช็กอินไม่ได้ ให้ซื้อตั๋วที่ใช้ได้ก่อนขึ้นรถผ่านช่องทาง Midttrafik หรือเดินแทน รถบัสเมือง Aarhus ไม่ขายตั๋วบนรถ':'หากเช็กอินไม่ได้ ให้ซื้อตั๋วรายเที่ยวใน DSB App ก่อนขึ้นรถ หรือใช้ตู้ขายตั๋วที่มีให้บริการ','If check-in fails, obtain a valid ticket before boarding or walk.'):dkSteps([['เปิด DSB App ค้นหาต้นทางและปลายทางด้านบน เลือกวันและขบวนรถ','Search the stops above in DSB App and select the date and train.'],['เลือกผู้ใหญ่ 4 คน ตรวจราคาและจ่ายเงินในแอปก่อนขึ้นรถ','Select four adults, review the fare and pay before boarding.'],['เปิดตั๋วที่ซื้อสำเร็จให้เจ้าหน้าที่ตรวจ ไม่ต้อง Check-in หรือ Check-out','Show the purchased ticket; no check-in or check-out is needed.']]);
  const pairs={
'd22-e-a400282a2a70':['Hamburg Hbf','Odense St.'],'d22-e-439539d9dd0e':['Odense St.','Slagelse St.'],'d26-e-cdcdd5dac216':['Slagelse St.','Aarhus H'],'d27-e-ac3d4406e316':['Aarhus H','Odense St.'],'d27-e-01c4870cf60c':['Odense St.','København H'],'d31-e-17ca70a3ac74':['København H','Slagelse St.'],'d01-e-d66738c00df6':['Slagelse St.','København H'],'d26-e-1cde8703c95a':['Park Allé/Rådhuset','Den Gamle By'],'d28-e-ea6d7fde6a44':['Otto Mønsteds Plads (Rysensteensgade)','Nørreport St. (Nørre Voldgade)'],'d02-e-634997b43e38':['Otto Mønsteds Plads (Rysensteensgade)','Hovedbanegården, Tivoli (Bernstorffsgade)'],'d28-e-0036df689bbe':['Marmorkirken','Christianshavn'],'d28-e-745add7e8ae3':['Christianshavn','Kongens Nytorv'],'d29-e-a1275fe58e04':['København H','Frederiksborg Slot (Slangerupgade)'],'d30-e-e92ce16886cc':['Gammel Strand','Marmorkirken'],'d30-e-676d35028615':['Østerport','Emdrup'],'d30-e-f20d3020dc67':['Bispebjerg Torv (Tagensvej)','Gammel Strand'],'d02-e-0c8f0a452903':['København H','Carlsberg'],'d06-e-7683c21c27c1':['Helsingør St.','København H'],'d08-e-0859262bdc55':['København H','Københavns Lufthavn']};
const pair=pairs[a.dataset.eventId];const searchFields=(!booked&&pair)?pair.map((v,i)=>'<p>'+b(i?'ปลายทาง (Til)':'ต้นทาง (Fra)',i?'To':'From')+': <strong>'+E(v)+'</strong> <button type="button" data-copy="'+E(v)+'">'+b('คัดลอก','Copy')+'</button></p>').join(''):(!booked?dkP('ยังไม่ได้ยืนยันชื่อป้ายต้นทางและปลายทางสำหรับเที่ยวนี้ ให้ตรวจสอบก่อนซื้อ','Exact stops not yet confirmed; verify before purchase.'):'');

  const pay=familyFold(booked?'🎟 ซื้อตั๋วแล้ว':localTrip?'🎟 วิธีใช้ DSB Check-in':'🎟 วิธีซื้อตั๋ว',booked?'🎟 Already booked':localTrip?'🎟 DSB Check-in':'🎟 How to buy tickets',searchFields+ticketBody,'family-context family-payment');
  const action=a.querySelector(':scope > .event-actions'),pos=action||a.querySelector(':scope > .story,:scope > .event-links');
  if(pos){pos.before(instructions);if(action)action.after(pay);else instructions.after(pay)}else{a.append(instructions,pay)}
 }
}
function familyDayContext(root,k){
 const section=root.querySelector('#'+k);if(!section)return;
 compactOverview(section,k);
 if(k==='d26'||k==='d27')visibleLockerGuide(section,k);
 const stay=document.createElement('div');stay.className='overnight-overview';stay.innerHTML=overnightLine(k);section.querySelector(':scope > h2')?.after(stay);
 // Use the current day's exact bag record, not a new schedule or a cross-page lookup.
 const tmp=document.createElement('template');tmp.innerHTML=data.sections.bags||'';
 const bag=[...tmp.content.querySelectorAll('.bag-day')].find(a=>a.querySelector('a[href="#'+k+'"]'));
 if(bag){
  bag.querySelector('h3')?.remove();let labels=bag.querySelectorAll('.bag-label');
  if(labels[0])labels[0].innerHTML=b('กระเป๋าใบใหญ่ 3 ใบ','3 checked bags');
  if(labels[1])labels[1].innerHTML=b('กระเป๋าถือขึ้นเครื่อง 4 ใบ','4 cabin bags');
  const dayBag=familyFold('🧳 กระเป๋าของวันนี้','🧳 Today’s bags',bag.innerHTML,'family-context family-bags');dayBag.id='today-bags';
  section.querySelector(':scope > h2')?.after(dayBag);
  section.querySelectorAll('a[href="#bags"]').forEach(a=>{a.href='#today-bags';a.innerHTML=b('ดูกระเป๋าของวันนี้','View today’s bags')});
 }
 // Keep the detailed guides inside their actual activity cards, including individual pieces of art.
 const topics=[['canal','จุดที่ควรสังเกตระหว่างล่องเรือ','Landmarks to look for on the cruise'],['art','ลำดับการชม Glyptotek และงานศิลปะ','Glyptotek visit sequence and artworks']];
 for(const [id,th,en] of topics){
  if(!data.sections[id])continue;
  const links=[...section.querySelectorAll('a[href="#'+id+'"]')];
  if(!links.length)continue;
  const primary=links.find(l=>l.closest('.timeline-event'));if(!primary)continue;
  const card=primary.closest('.timeline-event');
  const fold=familyFold('ⓘ '+th,'ⓘ '+en,'','family-context family-special');fold.id='within-'+id;
  const content=fold.querySelector('.family-fold-body');
  const guide=prepareGuideSection(content,id);
  if(!guide)continue;guide.querySelector(':scope > h2')?.remove();
  if(id==='art'&&data.sections.stops){
   const fashion=familyFold('ⓘ The Power of Fashion: ชิ้นงานที่ควรชม','ⓘ The Power of Fashion: objects to see','','family-context family-special');
   fashion.id='within-stops';
   const f=prepareGuideSection(fashion.querySelector('.family-fold-body'),'stops');f?.querySelector(':scope > h2')?.remove();
   const fLink=guide.querySelector('a[href="#stops"]');if(fLink){const fCard=fLink.closest('article');(fCard||fLink).after(fashion);fLink.remove()}else guide.append(fashion);
  }
  guide.querySelectorAll('a[href="#'+k+'"]').forEach(a=>a.remove());
  const end=card.querySelector(':scope > .event-links');if(end)end.before(fold);else card.append(fold);
  links.forEach(l=>l.remove());
 }
 // Context links that were moved into action bars should not leave an empty row.
 section.querySelectorAll('.event-links').forEach(x=>{if(!x.children.length)x.remove()});
 // A single visual action row; copy and visited controls are retained, but secondary.
 section.querySelectorAll('.timeline-event .event-links').forEach(x=>{
  const copy=x.querySelector('button[data-copy]');if(copy)copy.innerHTML=b('คัดลอกชื่อ','Copy name');
 });
}

let stayCacheData=null,stayCache={};
start();

function attachPrivateDocuments(root){for(const a of root.querySelectorAll('article[data-event-id]')){const ids=data.eventDocuments?.[a.dataset.eventId]||[];if(!ids.length)continue;const box=document.createElement('div');box.className='private-ticket-box';for(const id of ids){const doc=data.privateDocuments?.[id];if(!doc)continue;const btn=document.createElement('button');btn.type='button';btn.className='private-ticket';btn.textContent='📄 '+msg(doc.th,doc.en);btn.addEventListener('click',()=>{try{const bytes=Uint8Array.from(atob(doc.base64),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)}catch(e){alert(msg('เปิดเอกสารไม่ได้','Cannot open document'))}});box.append(btn)}a.querySelector('h3')?.after(box)}}

function privateDocumentList(root){const docs=Object.entries(data.privateDocuments||{});const panel=document.createElement('section');panel.className='private-ticket-box';const h=document.createElement('h3');h.textContent=msg('ตั๋วและเอกสารทั้งหมด','All tickets and documents')+' ('+docs.length+')';panel.append(h);if(!docs.length){panel.append(msg('ยังไม่มีไฟล์ตั๋วในข้อมูลที่นำเข้า กรุณานำเข้า PRIVATE R20.3','No PDFs in imported data. Import PRIVATE R20.3.'))}for(const [id,doc] of docs){const btn=document.createElement('button');btn.className='private-ticket';btn.textContent='📄 '+msg(doc.th,doc.en)+' · '+doc.filename;btn.onclick=()=>{const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(doc.base64),c=>c.charCodeAt(0))],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)};panel.append(btn)}root.prepend(panel)}

function dkGuide(){return '<section id="dk-transport" class="dk-guide"><h3>'+b('การซื้อตั๋วเดินทางในเดนมาร์ก','Tickets in Denmark')+'</h3><div id="dk-dsb">'+dkP('ใช้ DSB App เป็นหลัก หากมีตั๋วที่ซื้อแล้ว ให้เปิดตั๋วเดิม ไม่ต้องซื้อหรือเช็กอินซ้ำ หากยังไม่มีตั๋ว ให้ค้นหาต้นทางและปลายทาง เลือกผู้ใหญ่ 4 คนเมื่อเดินทางพร้อมกัน และซื้อก่อนขึ้นรถ หากแอปไม่ขายตั๋วเที่ยวนี้ ให้ใช้ตู้ขายตั๋วหรือช่องทางของผู้ให้บริการที่สถานี','Use DSB App first. Keep existing valid tickets without checking in again. For new tickets, select origin, destination and four adults when travelling together. Buy before boarding. If unavailable in DSB, use a ticket machine or the operator’s station sales channel.')+dkP('ใช้ DSB Check-in เฉพาะเมื่อเปิดใช้งานได้จริงและยังไม่มีตั๋ว ตรวจจำนวนผู้เดินทางและทำตามคำแนะนำในแอป','Use DSB Check-in only if activated and no valid ticket is held. Verify passenger count and follow the app instructions.')+dsbCheckinSteps()+'</div></section>'}

function simplifyTravel(root){root.querySelectorAll('.route-row').forEach(row=>{for(const n of row.childNodes){if(n.nodeType===3)n.nodeValue=n.nodeValue.replace(/^(?:รอบเดิม|เส้นทางเดิม|ผลค้นหาเดิม)\s*/,'').replace(/^(?:Original route|Original departure)\s*:?\s*/i,'')}});root.querySelectorAll('tr').forEach(tr=>{if(/Rejsekort|Rejsebillet|Basiskort/i.test(tr.textContent))tr.remove()});root.querySelectorAll('a').forEach(a=>{if(/Rejsekort|Rejsebillet|Basiskort/i.test(a.textContent))a.remove()});root.querySelectorAll('.route-row').forEach(row=>{if(/Marmorkirken.*M3.*Kongens Nytorv.*M2.*Christianshavn/i.test(row.textContent)){row.textContent=row.closest('.en')?'At 14:00, walk from Frederiks Kirke to Marmorkirken station. Take M3 to Kongens Nytorv, then change to M2 towards the airport and get off at Christianshavn. Walk to Sankt Annæ Gade 29. Aim to arrive by 14:20.':'เวลา 14:00 น. เดินจากโบสถ์ Frederiks Kirke ไปสถานี Marmorkirken ขึ้นรถไฟใต้ดินสาย M3 ไปลงที่ Kongens Nytorv แล้วเปลี่ยนเป็นสาย M2 ทิศสนามบิน ลงที่สถานี Christianshavn จากนั้นเดินไป Sankt Annæ Gade 29 โดยตั้งเป้าถึงเวลา 14:20 น.'}else if(/^Rejsekort|^Rejsebillet|^Basiskort/i.test(row.textContent.trim()))row.remove()});root.querySelectorAll('a').forEach(a=>{if(/rejseplan(en)?\.dk/i.test(a.href)&&!a.closest('.story'))a.remove()});const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('script,style'))continue;n.nodeValue=n.nodeValue.replace(/เปิดเที่ยวจริงใน Rejseplanen ตรวจตำแหน่งป้ายและชื่อปลายทางก่อนออกเดิน/g,'ตรวจชื่อป้าย เลขสาย และปลายทางใน DSB App ก่อนออกเดิน').replace(/Rejseplanen/g,'DSB App')}}

function dsbCheckinSteps(){return dkP('Check-in คือการเริ่มบันทึกการเดินทาง ไม่ใช่การซื้อตั๋วล่วงหน้า ระบบคิดค่าโดยสารจากการเดินทางจริงและเรียกเก็บผ่านช่องทางชำระเงินที่ตั้งไว้','Check-in records your journey; the fare is calculated from actual travel and charged to your configured payment method.')+dkSteps([['ก่อนออกจากโรงแรม ตั้งค่าบัญชี Check-in และช่องทางชำระเงิน เปิด GPS และอินเทอร์เน็ตให้พร้อม','Set up Check-in, payment, location and mobile data before leaving.'],['เมื่อถึงป้ายต้นทาง เปิด DSB App เลือก Check-in ตรวจตำแหน่ง เพิ่มผู้ร่วมเดินทางผู้ใหญ่ 3 คน รวมตัวเองเป็น 4 คน','At the departure stop, open Check-in, verify location and add three adult companions.'],['เลือกประเภทพาหนะและปัด Check-in ให้สำเร็จก่อนขึ้นรถ ไม่ต้องจ่ายคนขับหรือแตะเครื่องอ่านบัตร','Select transport mode and complete check-in before boarding. Do not pay the driver or tap a card reader.'],['ระหว่างเดินทาง เปิดตั๋วในแอปเมื่อเจ้าหน้าที่ขอตรวจ หากเปลี่ยนประเภทพาหนะ ให้แจ้งเปลี่ยนในแอปตามคำแนะนำก่อนขึ้นรถคันถัดไป','Show the app ticket on request and register mode changes as instructed.'],['เมื่อลงรถที่ปลายทางสุดท้ายแล้ว ให้ปัด Check-out ตรวจว่าจบการเดินทางสำเร็จ','After alighting at the final destination, check out and confirm the journey ended.'],['ระบบคำนวณค่าโดยสารหลังจบการเดินทางและเรียกเก็บอัตโนมัติ ตรวจยอดและใบเสร็จในแอป เวลาตัดเงินจริงอาจต่างกันตามช่องทางชำระเงิน','The fare is calculated after travel and charged automatically. Review the receipt; settlement timing may vary.']])+ '<p><a href="https://www.dsb.dk/en/all-tickets/check-in">DSB Check-in · Official guide</a></p>'}


function overnightLine(k){if(stayCacheData!==data){stayCacheData=data;stayCache={};for(const html of Object.values(data.sections||{})){if(typeof html!=='string'||!html.includes('ห้องครอบครัว')||!html.includes('Accommodation'))continue;const t=document.createElement('template');t.innerHTML=html;const article=[...t.content.querySelectorAll('article')].find(a=>a.querySelector('label .en')?.textContent.trim()==='Accommodation');const raw=article?.querySelector('p .th')?.textContent;if(!raw)continue;let month=12;for(const part of raw.split('•')){const m=part.trim().match(/^(\d+)(?:[–-](\d+))?\s+(.+)/);if(!m)continue;const first=+m[1],last=m[2]?+m[2]:first+1;if(first<20)month=1;const body=m[3];const rooms=body.match(/(\d+)\s*ห้อง(?:ครอบครัว)?/);let name=rooms?body.slice(0,rooms.index).trim():body.split(/[.;]/)[0].trim();if(!rooms&&/คืนบนเรือ/.test(body)){name='M/S Nordic Pearl';}if(!rooms&&/บ้านเจ้าบ้าน/.test(body)){name=companionNames().join(' and ');}for(let d=first;d<last;d++){stayCache['d'+String(d).padStart(2,'0')]={name,rooms:rooms?+rooms[1]:/คืนบนเรือ/.test(body)?2:null,ferry:/คืนบนเรือ/.test(body),family:/ห้องครอบครัว/.test(body)}}}break;}}
const x=stayCache[k];if(!x)return '<small class="overnight-line">'+b('🏨 คืนนี้: '+(k===data.days.at(-1)?'เดินทางกลับ ไม่พักโรงแรม':'ยังไม่พบข้อมูลที่พัก'),k===data.days.at(-1)?'No hotel tonight — return journey':'Tonight: accommodation not found')+'</small>';return '<small class="overnight-line">'+b('🏨 คืนนี้พัก: ','🏨 Tonight: ')+E(x.name)+(x.rooms?' · '+b(x.rooms+' '+(x.ferry?'ห้องโดยสาร':x.family?'ห้องครอบครัว':'ห้อง'),x.rooms+' '+(x.ferry?'cabins':x.family?'family room':x.rooms===1?'room':'rooms')):'')+'</small>'}

function aarhusStorageUpdate(section){const cards=[...section.querySelectorAll('article[data-event-id]')];const deposit=cards.find(a=>/ฝากกระเป๋า|store luggage|luggage storage/i.test(a.querySelector('h3')?.textContent||''));const collect=cards.find(a=>/รับกระเป๋า|collect luggage|retrieve luggage/i.test(a.querySelector('h3')?.textContent||''));if(deposit){deposit.append(familyFold('ค่าฝากกระเป๋าและเวลาชำระเงิน','Locker prices and payment',dkP('จ่ายด้วยบัตรตอนฝาก คิดราคาต่อตู้ต่อ 24 ชั่วโมง ไม่ใช่ต่อใบ ตู้ XL ราคาอ้างอิง 80 DKK ขนาด 52 × 94 × 85 ซม.','Pay by card at deposit. Prices are per locker per 24 hours. XL reference price DKK 80; dimensions 52 × 94 × 85 cm.')+dkP('กระเป๋าใหญ่ 3 ใบ: ประมาณ 2 ตู้ XL รวม 160 DKK; 4 ใบ: ประมาณ 2 ตู้ XL รวม 160 DKK หากใส่ได้ตู้ละ 2 ใบ หากรวมกระเป๋าถืออีก 4 ใบแล้วไม่พอ เผื่อ 3 ตู้ XL รวม 240 DKK ตรวจขนาดและราคาหน้าตู้จริง','Three or four large bags: estimate two XL lockers, DKK 160, if two fit per locker. With four cabin bags, allow three XL lockers, DKK 240, if needed. Verify actual fit and price.')+'<p><a href="https://www.visitaarhus.dk/aarhusregionen/planlaeg-ferien/bagageopbevaring-gdk1101957">VisitAarhus · Locker prices</a></p>','family-context'));}if(collect){collect.append(dkP('สแกน QR Code จากใบเสร็จเพื่อเปิดตู้ ไม่ต้องจ่ายซ้ำหากรับภายใน 24 ชั่วโมง จ่ายเพิ่มเฉพาะเมื่อเกินเวลาที่ชำระไว้','Scan the receipt QR code to open the locker. No extra payment within 24 hours; pay extra only for overtime.'));}cards.filter(a=>/Salling/i.test(a.querySelector('h3')?.textContent||'')).forEach(a=>a.remove());}

function removeObsoleteStops(root,k){const patterns={d26:/Salling/i,d29:/Classic Car House|Frederiksborg/i,d30:/Black Diamond|Den Sorte Diamant|Christiansborg/i};const re=patterns[k];if(!re)return;root.querySelectorAll('article[data-event-id]').forEach(a=>{if(re.test(a.querySelector('h3')?.textContent||''))a.remove()});}

function visibleLockerGuide(section,k){for(const a of section.querySelectorAll('article[data-event-id]')){const h=a.querySelector('h3')?.textContent||'';if(!/ฝากกระเป๋า|ฝากสัมภาระ|store luggage|luggage storage|รับกระเป๋า|collect luggage/i.test(h))continue;if(/Salling/i.test(h))continue;const div=document.createElement('div');div.className='family-context';div.style.cssText='padding:14px;margin:12px 0;border:1px solid #b8cbdc;border-radius:12px;background:#eef5fb';div.innerHTML=/ฝากกระเป๋า|ฝากสัมภาระ|store luggage|luggage storage/i.test(h)?'<h4>'+b('🧳 วิธีฝากกระเป๋าและชำระเงิน','🧳 Locker instructions and payment')+'</h4>'+dkSteps([['มองหาป้าย Bagagebokse ที่สถานี Aarhus H เลือกตู้ XL และทดลองใส่กระเป๋า','Find Bagagebokse at Aarhus H and check XL locker fit.'],['ปิดประตู กดค้าง 3–4 วินาที แล้วไปที่เครื่องชำระเงินที่ส่งเสียง','Close and press the door for 3–4 seconds, then use the payment terminal.'],['จ่ายด้วยบัตรตอนฝาก เก็บใบเสร็จและ QR Code ไว้รับคืน','Pay by card at deposit and retain the receipt and QR code.']])+dkP('ราคาอ้างอิงตู้ XL 80 DKK ต่อตู้ต่อ 24 ชั่วโมง','Reference XL rate: DKK 80 per locker per 24 hours.')+'<table><thead><tr><th>'+b('กระเป๋าใหญ่','Large bags')+'</th><th>'+b('ค่าฝากโดยประมาณ','Estimated DKK')+'</th></tr></thead><tbody><tr><td>'+b('3 ใบ','3 bags')+'</td><td>160–240 DKK</td></tr><tr><td>'+b('4 ใบ','4 bags')+'</td><td>160–320 DKK</td></tr></tbody></table>'+dkP('ขึ้นอยู่กับจำนวนตู้ที่ใช้ ยังไม่รวมตู้เพิ่มสำหรับกระเป๋าเล็ก','Depends on locker count; excludes extra cabin-bag lockers.')+dkP('วันที่ 27 ต้องจ่ายค่าฝากใหม่ เพราะเปิดตู้รับคืนไปแล้วในวันที่ 26','On 27 Dec pay for a new rental because the previous rental ended at collection.'):dkP('รับคืนโดยสแกน QR Code บนใบเสร็จ ไม่ต้องจ่ายซ้ำหากยังอยู่ในระยะเวลาที่ชำระไว้','Scan the receipt QR code to collect. No extra payment within the paid period.');a.querySelector('h3')?.after(div);}}

function compactOverview(section,k){const summaries={d26:['เดินทางไป Aarhus ฝากกระเป๋า เที่ยวพิพิธภัณฑ์เมืองเก่า Den Gamle By และชมงานศิลปะที่ ARoS รวมถึง Colour Shift ทางเดินสีรุ้ง และ Twilight ก่อนรับกระเป๋าและเข้าโรงแรม','Travel to Aarhus, store luggage, visit Den Gamle By and ARoS, including Colour Shift, the rainbow panorama and Twilight, then collect luggage and check in.'],d27:['เที่ยวถนน Strøget ชมมหาวิหาร Aarhus Domkirke และแวะ Salling ก่อนรับกระเป๋าและนั่งรถไฟไป Copenhagen','Explore Strøget, Aarhus Cathedral and Salling, then collect luggage and travel to Copenhagen.'],d28:['เที่ยวสวน Kongens Have ปราสาท Rosenborg โบสถ์ Frederiks Kirke พระราชวัง Amalienborg และ Christiansborg ก่อนเดินเล่น Strøget','Visit Kongens Have, Rosenborg, Frederiks Kirke, Amalienborg and Christiansborg, then explore Strøget.'],d29:['เที่ยวพิพิธภัณฑ์เรือไวกิ้งและมหาวิหาร Roskilde กับ Tanja และ Nikolai','Visit the Viking Ship Museum and Roskilde Cathedral with Tanja and Nikolai.'],d30:['ขึ้นหอคอย Vor Frelsers Kirke ชม Amalienborg Museum และโบสถ์ Grundtvigs Kirke ก่อนเที่ยวปราสาท Frederiksborg','Visit the tower of Vor Frelsers Kirke, Amalienborg Museum, Grundtvigs Kirke and Frederiksborg Castle.'],d31:['เดินทางไป Slagelse และฉลองปีใหม่กับ Henning และ Ditte','Travel to Slagelse and celebrate New Year with Henning and Ditte.'],d01:['กลับ Copenhagen หลังพบครอบครัวเจ้าบ้าน แล้วเที่ยวสวนสนุก Tivoli','Return to Copenhagen after visiting the hosts, then enjoy Tivoli.'],d02:['เที่ยว Home of Carlsberg แล้วขึ้นเรือ Nordic Pearl ไป Oslo','Visit Home of Carlsberg and board Nordic Pearl for Oslo.'],d03:['เที่ยวห้องสมุด Deichman Bjørvika ถนน Karl Johans gate โรงอุปรากร Oslo และพิพิธภัณฑ์ MUNCH','Visit Deichman Bjørvika, Karl Johans gate, Oslo Opera House and MUNCH.'],d04:['ชมสวนประติมากรรม Vigelandsparken ก่อนนั่งรถบัสไป Gothenburg','Visit Vigelandsparken before taking the bus to Gothenburg.'],d05:['เที่ยว Haga Nygata ตลาดปลา Feskekörka จัตุรัส Götaplatsen พิพิธภัณฑ์ศิลปะ และถนน Kungsportsavenyn','Explore Haga Nygata, Feskekörka, Götaplatsen, the art museum and Kungsportsavenyn.'],d06:['เดินทางผ่าน Helsingborg และ Helsingør เที่ยวปราสาท Kronborg แล้วกลับ Copenhagen','Travel via Helsingborg and Helsingør, visit Kronborg Castle and return to Copenhagen.'],d07:['ชมรูปปั้นนางเงือกน้อยและ Kastellet เที่ยว Nyhavn ล่องเรือ ชมโบสถ์ Vor Frelsers Kirke เดินชม Christiania และพิพิธภัณฑ์ Glyptotek','See the Little Mermaid and Kastellet, visit Nyhavn, take a canal cruise, visit Vor Frelsers Kirke and explore Christiania and Glyptotek.'],d08:['เช็กเอาต์และเดินทางไปสนามบิน Copenhagen เพื่อบินกลับประเทศไทย','Check out and travel to Copenhagen Airport for the flight to Thailand.']};const x=summaries[k];if(!x)return;for(const h of section.querySelectorAll('h3,h4,h2')){if(!/วันนี้เราจะทำอะไรบ้าง|What.*today/i.test(h.textContent))continue;const a=h.closest('article')||h.parentElement;const p=a.querySelector('p');if(p)p.innerHTML=b(x[0],x[1]);else h.insertAdjacentHTML('afterend','<p>'+b(x[0],x[1])+'</p>');break;}}

function applyApprovedRoute(section,k){if(k!=='d28')return;const cards=[...section.querySelectorAll('article[data-event-id]')];let palace=false;for(const a of cards){const h=a.querySelector('h3')?.textContent||'';if(/Christiansborg/i.test(h)&&/เดินทาง|travel/i.test(h)){const t=a.querySelector('time');if(t)t.innerHTML=b('หลังอาหารกลางวัน–13:30','After lunch–13:30');const p=a.querySelector('p');if(p)p.innerHTML=b('หลังรับประทานอาหารกลางวันใกล้ Amalienborg ให้เดินไปสถานี Marmorkirken ขึ้น Metro สาย M3 หรือ M4 ฝั่งที่ไปทาง Kongens Nytorv แล้วลงที่สถานี Gammel Strand แล้วเดินไปพระราชวัง Christiansborg Slot ให้ถึงเวลา 13:30 น.','After lunch near Amalienborg, walk to Marmorkirken, take M3 or M4 in the direction via Kongens Nytorv to Gammel Strand, then walk to Christiansborg by 13:30.');}else if(/Christiansborg|Royal Stables|Royal Reception Rooms|Royal Kitchen|Ruins|คอกม้าหลวง|ห้องรับรอง|ห้องครัวหลวง/i.test(h)){const t=a.querySelector('time');if(t)t.innerHTML=palace?b('ภายใน 13:30–16:30','Within 13:30–16:30'):'13:30–16:30';palace=true;}else if(/Kongens Nytorv/i.test(h)&&/รถไฟใต้ดิน|metro/i.test(h)){a.remove();}}}

function readerJan2(root,k){if(k!=='d02')return;for(const a of root.querySelectorAll('article[data-event-id]')){const h=a.querySelector(':scope > h3'),t=a.querySelector(':scope > time'),p=a.querySelector(':scope > p');if(!h||!p)continue;const title=h.textContent,body=p.textContent;let x;if(/Home of Carlsberg/i.test(title)&&!/เดินทาง|transport/i.test(title)){x=['10:00–12:35','เที่ยวพิพิธภัณฑ์เบียร์ Home of Carlsberg','Visit Home of Carlsberg','ช่วงเช้าเราจะไปเรียนรู้ประวัติการผลิตเบียร์ Carlsberg ที่โรงเบียร์เก่า ชมนิทรรศการและแวะพักดื่มเครื่องดื่ม หากมีเวลาให้ชมคอกม้าและประตูช้าง Elephant Gate ก่อนออกเดินทางเวลา 12:35 น. ต้องซื้อตั๋วเข้าชมก่อนเข้า','Explore the historic brewery and exhibition, enjoy a drink and, if time allows, see the stables and Elephant Gate. Leave at 12:35. Admission ticket required.'];}else if(/Danhostel/i.test(title)&&/12:50|13:25|แท็กซี่|taxi/i.test(body)){x=['12:35–13:30','กลับโรงแรม Danhostel เพื่อรับกระเป๋า','Return to Danhostel to collect luggage','เดินจากพิพิธภัณฑ์ไปสถานี Carlsberg St. ขึ้นรถไฟ S-tog ฝั่งที่ผ่าน København H แล้วลงที่สถานี København H จากนั้นขึ้นรถบัสสาย 5C ทิศสนามบิน ลงป้าย Otto Mønsteds Plads แล้วเดินกลับโรงแรม Danhostel Copenhagen City เพื่อรับกระเป๋าเล็ก 4 ใบ ตรวจรอบรถใน DSB App ก่อนขึ้น','Walk to Carlsberg station, take an S-train via København H, then bus 5C towards the airport to Otto Mønsteds Plads. Walk to Danhostel and collect four cabin bags. Check departures in DSB.'];}else if(/Dampfærgevej/i.test(title)){x=['13:30–14:30','เดินทางไปท่าเรือ Nordic Pearl','Travel to the Nordic Pearl ferry terminal','จากโรงแรมเดินทางไปสถานี København H แล้วขึ้น Metro M3 หรือ M4 ไปลง Østerport เลือกขบวนที่ไปถึง Østerport ตาม DSB App จากนั้นขึ้นรถบัสสาย 27 ทิศ Færgeterminal Søndre Frihavn ลงที่ท่าเรือและเดินไปอาคารเช็กอินที่ Dampfærgevej 30 เป้าหมายถึงเวลา 14:30 น. เรานำกระเป๋าเล็ก 4 ใบไปด้วย','From the hostel travel to København H, take M3 or M4 to Østerport, then bus 27 towards Færgeterminal Søndre Frihavn. Walk to check-in at Dampfærgevej 30 by 14:30 with four cabin bags.'];}else if(/Go Nordic Cruiseline/i.test(title)){x=['14:30–16:30','เช็กอินและขึ้นเรือ Nordic Pearl ไป Oslo','Check in and board Nordic Pearl for Oslo','เมื่อถึงท่าเรือ ให้ผู้เดินทางทั้ง 4 คนเตรียมหนังสือเดินทางและใบยืนยันการจองเพื่อเช็กอิน เราจองห้องวิวทะเล 2 ห้องไว้แล้ว ตามแผนเริ่มขึ้นเรือ 15:15 น. และปิดเช็กอิน 16:15 น. เรือออกเวลา 16:30 น. รับประทานอาหารเย็นที่ Skagerak เวลา 18:00 น. ซึ่งรวมในค่าจองแล้ว และพักบนเรือหนึ่งคืนก่อนถึง Oslo เช้าวันถัดไป','At the terminal, have passports and booking confirmation ready for all four travelers. Two sea-view cabins are booked. Planned boarding 15:15, check-in closes 16:15, departure 16:30. Dinner at Skagerak at 18:00 is included. Overnight aboard, arriving in Oslo next morning.'];}if(x){h.innerHTML=b(x[1],x[2]);if(t)t.textContent=x[0];p.innerHTML=b(x[3],x[4]);}}}
