const $=s=>document.querySelector(s), main=$('main'),pad=n=>String(n).padStart(2,'0'),letters='АБВГД',num=i=>i<136?'№'+(i+1):'15.'+(i-135)
let S={done:{},known:{},scores:{},last:0},current=0,flip=false,sel=[],checked=false
try{Object.assign(S,JSON.parse(localStorage.litopys15||'{}'))}catch{}
function save(){try{localStorage.litopys15=JSON.stringify(S)}catch{}}
function resize(){document.documentElement.classList.toggle('big',!!S.big)}
resize();$('#size').onclick=()=>{S.big=!S.big;resize();save()}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function fmt(s){return esc(s).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\[(z\d+|\d+-\d+)\]/g,(_,k)=>'<img class="qimg" tabindex="0" alt="Ілюстрація до завдання" src="'+A[k][0]+'" onclick="event.stopPropagation();zoom(\''+k+'\')" onkeydown="if(event.key===\'Enter\')this.click()">')}
function copy(a){return '<div class="copy">'+a.flatMap(x=>x.split('\n')).map(s=>'<p class="'+(s.startsWith('•')?'dot':'')+'">'+fmt(s.replace(/^• /,'')).replace(/(1[789]\d{2}(?:[—–-]\d{4})? рр?\.)/g,'<mark>$1</mark>')+'</p>').join('')+'</div>'}
const labels=Object.fromEntries(L.flatMap(l=>l.pics))
function zoom(k,caption=false){let d=$('dialog');$('dialog div').innerHTML='<img alt="Збільшене зображення" onclick="this.classList.toggle(\'zoom\')" src="'+A[k][0]+'"><p>'+(caption?labels[k]+' · ':'')+'Натисніть на зображення для зміни масштабу</p>';d.showModal();d.scrollTop=0;d.scrollLeft=0}
const media=a=>'<div class="media">'+a.map(([k,t])=>'<figure><button onclick="zoom(\''+k+'\',true)"><img loading="lazy" src="'+A[k][0]+'" alt="'+esc(t)+'"></button><figcaption>'+t+' · <a target="_blank" rel="noopener" href="'+A[k][1]+'">Джерело →</a></figcaption></figure>').join('')+'</div>'
const back='<a class="back" href="#home">← До змісту теми</a>'
function home(cards=false){
let count=cards?Object.values(S.known).filter(Boolean).length:Object.values(S.done).filter(Boolean).length,total=cards?120:12
main.innerHTML=(cards?'<small>Тема 15 · Повторення</small><h1>Флешкартки</h1><p>Пригадайте відповідь, переверніть картку й позначте, що вже знаєте.</p>':`<div class="hero"><small>НМТ &nbsp; / &nbsp; Історія України &nbsp; / &nbsp; Тема 15</small><h1>Українські землі<br>у складі Російської<br>імперії</h1><p>Друга половина XIX століття</p><a class="btn" href="#read/${S.last}">${S.started?'Продовжити':'Почати навчання'} &nbsp; →</a><a href="#quiz/0/all">До тестів →</a></div>`)+`<div class="row section"><div><small>12 розділів &nbsp; · &nbsp; 120 карток &nbsp; · &nbsp; 186 завдань</small><h2>${cards?'Оберіть розділ':'Зміст теми'}</h2></div><div class="progress">${cards?'Знаю карток':'Пройдено розділів'} &nbsp; <b>${count} / ${total}</b><div class="bar"><div style="width:${100*count/total}%"></div></div></div></div><div class="grid">`+L.map((l,i)=>`<a class="item" href="#${cards?'deck':'read'}/${i}"><div class="cover"><img alt="" loading="lazy" src="${A[[ '0-3','1-1','18-2','3-0','24-1','15-0','6-6','12-1','8-2','9-3','26-0','19-0'][i]][0]}"><b>${pad(i+1)}</b></div><section><small>${l.date}</small><h3>${l.title}</h3></section><div class="row"><span>${S.done[i]?'✓ Опрацьовано · ':''}${cards?'Знаю '+known(i)+' із 10':'10 карток · Завдань '+pool(i).length}</span><b>→</b></div></a>`).join('')+'</div>'
}
function known(i){return L[i].cards.filter((_,j)=>S.known[i+'-'+j]).length}
function deck(i){
let k=i+'-'+current, a=L[i].cards[current]
$('#deck').innerHTML=`<div class="row"><small>Картка ${current+1} / 10</small><span>Знаю ${known(i)} із 10</span></div><button class="face" onclick="turnCard(${i})"><small>${flip?'Відповідь':'Запитання'} ${S.known[k]?'✓':''}</small>${a[+flip]}<em>Натисніть, щоб перевернути</em></button><div class="row"><button aria-label="Попередня" onclick="move(${i},-1)">←</button><button onclick="move(${i},1,false)">Повторити</button><button class="gold" onclick="move(${i},1,true)">Знаю ✓</button><button aria-label="Наступна" onclick="move(${i},1)">→</button></div>`
}
function move(i,d,v){let before=known(i);if(v!==undefined){S.known[i+'-'+current]=v;save()}current=(current+d+10)%10;flip=false;deck(i);animateFace(d);if(before===9&&known(i)===10)celebrate("Усі 10 карток вивчено!") }
const entries=a=>a.map(x=>'<div class="entry">'+fmt(x)+'</div>').join('')
function lesson(i,only){
const l=L[i];current=0;flip=false
if(!only){S.last=i;S.started=true;save()}
main.innerHTML=`<article class="reader"><div class="row">${back}<small>Розділ ${pad(i+1)} / 12</small></div><small>${l.date}</small><h1>${l.title}</h1><div class="tools"><a class="btn" href="#quiz/${pool(i)[0]}/${i}">Тести розділу (${pool(i).length})</a><a class="btn" href="#${only?'read':'deck'}/${i}">${only?'Читати теорію':'10 флешкарток'}</a></div>`+(only?'':`<blockquote>${l.quote[0]}<cite>— ${l.quote[1]}</cite></blockquote><h2>${l.lead}</h2>${copy([l.p[0]])}${media(l.pics.slice(0,1))}<h2>${['Війна на українських землях','Умови селянської реформи','Що змінилося у суді й самоврядуванні','Від початкової школи до університету','Як формувався промисловий район','Як змінилося суспільство','Правобережжя в роки повстання','Як діяли громади','Від заборон до наукової роботи','Що заборонив Емський указ','Від гуртків до Чигиринської змови','Від культурної роботи до політики'][i]}</h2>${copy(l.body)}${media(l.pics.slice(1))}${copy([l.p[1]])}<div class="panel"><small>Для завдань НМТ</small>${copy([l.extra])}</div><details><summary>Дати, діячі та поняття розділу</summary><div>${entries(l.refs)}</div></details><details><summary>Розбір відповідей до завдань (${pool(i).length})</summary><div>${pool(i).map(j=>'<details><summary>'+num(j)+' · '+esc(Q[j][0].replace(/\[.*?\]/g,'').slice(0,80))+'…</summary><div>'+solution(j)+'<a class="back" href="#quiz/'+j+'/'+i+'">Відкрити завдання →</a></div></details>').join('')}</div></details><h2 style="margin-top:38px">Перевірте себе</h2>`)+`<div id="deck" class="deck"></div><div class="row"><button id="done" onclick="toggleDone(${i})"></button><a class="btn" href="${i===11?'#home':'#'+(only?'deck':'read')+'/'+(i+1)}">${i===11?'До змісту':'Наступний розділ'} →</a></div></article>`
toggleDone(i,false);deck(i)
}
function toggleDone(i,change=true){if(change){S.done[i]=!S.done[i];save();if(S.done[i])celebrate("Розділ "+pad(i+1)+" пройдено!")}$('#done').textContent=S.done[i]?'✓ Опрацьовано':'Позначити як опрацьований'}
function pool(f){return Q.map((q,i)=>i).filter(i=>f==='all'||(f==='zno'?i<136:f==='extra'?i>=136:f==='img'?/\[(z\d+|25-1)\]/.test(Q[i].slice(0,2).join()):f==='wrong'?S.scores[i]===false:Q[i][3]===+f))}
function solution(i){
let [q,o,k]=Q[i],m=o.length===9,a=m?o.slice(4):o
return '<p><b>'+[...k].join(' · ')+'</b></p>'+[...k].map((ch,j)=>'<p>'+(m?fmt(o[j])+' → ':k.length===4?(j+1)+'. ':'')+fmt(a[o.length===7?Number(ch)-1:letters.indexOf(ch)])+'</p>').join('')+(i===66?'<p>У ключі добірки вказано 1863 р. Указ про закриття недільних шкіл датовано 1862 р., цього варіанта немає.</p>':i===40?'<p>У тесті обрано В. Антоновича. Заснування організації 1897 р. пов’язане з діяльністю Володимира Антоновича й Олександра Кониського.</p>':i===70?'<p>Варіант Б правильно вказує видавця та місто. Дата початку видання «Громади» в ньому неточна. Запам’ятайте 1878 р.</p>':i===85?'<p>У формулюванні є неточність. Відділ відкрили 1873 р., у другій половині століття.</p>':i===130?'<p>На монеті В зображене родинне дерево Симиренків.</p>':'')
}
let list=[],filter,idx
function quiz(i,f){
filter=f;list=pool(f);idx=i;sel=[];checked=false
if(!list.includes(i))idx=list[0]
main.innerHTML=`<article class="reader">${back}<h2>Тренувальні тести</h2><div class="tools"><select aria-label="Добірка" onchange="location.hash='quiz/'+(pool(this.value)[0]||0)+'/'+this.value">${[['all','Усі завдання'],['zno','ЗНО / НМТ · Освіта.ua'],['extra','Тести до теми 15'],['img','З ілюстраціями'],['wrong','Робота над помилками'],...L.map((l,j)=>[j,l.title])].map(([v,t])=>'<option value="'+v+'" '+(f==v?'selected':'')+'>'+t+' ('+pool(v).length+')</option>').join('')}</select></div><div id="task"></div><details><summary>Усі номери завдань</summary><div class="numbers"></div></details></article>`
if(!list.length){$('#task').innerHTML='<p>Поки що помилок немає.</p>';return}draw()
}
function draw(){
let i=idx,[q,o,k,c]=Q[i],m=o.length===9,multi=o.length===7,seq=!m&&k.length===4,pos=list.indexOf(i),right=sel.join('')===k,opts=m?o.slice(4):o
let answers=opts.map((s,j)=>{let v=multi?String(j+1):letters[j];return `<${m?'div':'button type="button"'} class="option ${!m&&sel.includes(v)?'selected':''} ${checked&&!m?(k.includes(v)?'ok':sel.includes(v)?'bad':''):''}" ${m?'':'onclick="choose(\''+v+'\')"'}><b>${v}</b><span>${i===130?fmt(s).replace("event.stopPropagation();zoom","return;zoom").replace('class="qimg"','class="qimg coin"'):fmt(s)}</span>${seq&&sel.includes(v)?'<strong>№'+(sel.indexOf(v)+1)+'</strong>':''}</${m?'div':'button'}>`}).join('')
if(m)answers+=o.slice(0,4).map((s,j)=>`<label class="match"><span>${j+1}. ${fmt(s)}</span><select aria-label="Пара ${j+1}" ${checked?'disabled':''} onchange="sel[${j}]=this.value;refresh()"><option value="">—</option>${[...letters].map(v=>'<option '+(sel[j]===v?'selected':'')+'>'+v+'</option>').join('')}</select></label>`).join('')
$('#task').innerHTML=`<div class="row"><small>${pos+1} / ${list.length}</small><span>Правильно · ${list.filter(j=>S.scores[j]).length} з ${list.length}</span></div><div class="panel"><small>${i<136?'Освіта.ua':'Тема 15'} · ${num(i)} ${[148,174,183].includes(i)?'· Адаптовано':''}</small><div class="question">${fmt(q)}</div><p class="muted">${m?'Оберіть літеру для кожної пари':multi?'Оберіть три відповіді':seq?'Натискайте варіанти в потрібній послідовності. Повторне натискання скасовує вибір.':'Оберіть одну відповідь'}</p>${answers}${seq?'<p>Послідовність · '+sel.join(' → ')+'</p>':''}<div id="result">${checked?'<div class="feedback '+(right?'ok':'bad')+'"><strong>'+(right?'Правильно!':'Правильна відповідь')+'</strong>'+solution(i)+'</div>':''}</div><div class="tools">${checked?'<button onclick="checked=false;sel=[];draw()">Ще раз</button>':'<button class="primary" id="check" onclick="check()">Перевірити</button>'}<a class="back" href="#read/${c}">До теорії →</a></div></div><div class="row">${pos?'<a class="btn" href="#quiz/'+list[pos-1]+'/'+filter+'">← Назад</a>':'<span></span>'}${pos<list.length-1?'<a class="btn" href="#quiz/'+list[pos+1]+'/'+filter+'">Далі →</a>':'<a class="btn" href="#home">До змісту →</a>'}</div>`
$('.numbers').innerHTML=list.map(j=>'<a class="'+(j===i?'active ':'')+(S.scores[j]===undefined?'':S.scores[j]?'ok':'bad')+'" href="#quiz/'+j+'/'+filter+'">'+num(j)+'</a>').join('')
refresh()
}
function refresh(){if(!checked)$('#check').disabled=sel.filter(Boolean).length!==Q[idx][2].length}
function choose(v){if(checked)return;let n=Q[idx][2].length;if(n===1)sel=[v];else if(sel.includes(v))sel=sel.filter(x=>x!==v);else if(sel.length<n)sel.push(v);if(n===3)sel.sort();draw()}
function check(){checked=true;S.scores[idx]=sel.join('')===Q[idx][2];save();draw();$('#result').scrollIntoView({block:'nearest'})}
const titles=['Хронологія','Персоналії','Словник','Ілюстрації']
function reference(i){main.innerHTML=back+'<h1>Довідник</h1><div class="tools">'+titles.map((t,j)=>'<a class="btn '+(j===i?'gold':'')+'" href="#ref/'+j+'">'+t+'</a>').join('')+'</div><div class="tools"><input type="search" placeholder="Пошук за словом або роком" aria-label="Пошук"></div><div id="found"></div>'
let search=()=>{let s=$('input').value.toLowerCase(),a=(i===3?Object.entries(labels):R[i]).filter(x=>String(x).toLowerCase().includes(s));$('#found').innerHTML=a.length?(i===3?media(a):entries(a)):'Збігів немає.'};$('input').oninput=search;search()}
function render(){
let [page,n,f]=location.hash.slice(1).split('/'),i=Number(n)||0
if($('dialog').open)$('dialog').close()
$('nav').innerHTML=[['home','Тема'],['cards','Картки'],['quiz/0/all','Тести'],['ref/0','Довідник'],['ref/3','Галерея']].map(([p,t],j)=>'<a href="#'+p+'" class="'+(j===(page==='quiz'?2:page==='cards'||page==='deck'?1:page==='ref'?i===3?4:3:0)?'active':'')+'">'+icon(j)+t+'</a>').join('')
if((page==='read'||page==='deck')&&L[i])lesson(i,page==='deck')
else if(page==='quiz')quiz(i,f||'all')
else if(page==='ref'&&titles[i])reference(i)
else if(page==='sources')main.innerHTML=back+`<article class="reader source"><h1>Джерела та примітки</h1><p>Основою є конспект теми 15 з хронологією, біографіями й термінами. Цитати з конспекту відокремлено від уривків документів. Додано пояснення для уроку та зв’язки із суміжними темами.</p><p>Завдання №1–136, ключі та зображення до них — <a href="https://zno.osvita.ua/ukraine-history/tag-ukrayinski_zemli_v_rosijskij_imperiyi_drughoyi_polovyny_khikh_st/">ЗНО.Освіта.ua</a>. Нумерацію з наданої копії збережено. До №41, №67, №71 і №86 подано зауваження. Тести 15.1–15.50 — друга надана добірка, ключі укладено за теорією. У 15.13 використано іншу карту, у 15.39 та 15.48 уточнено варіанти. За кожне повністю виконане завдання нараховується один результат. Це тренувальний режим без переведення у бали НМТ.</p><p>Ілюстрації з Wikimedia Commons, Вікіпедії та Освіта.ua мають посилання під підписами. На обкладинці — <a href="${A['0-0'][1]}">Вільям Сімпсон, штурм Малахового кургану</a>. Оформлення та розмір ілюстрацій адаптовано до екрана.</p><p>Для уточнення матеріалів — <a href="https://bohdan-books.com/upload/data_files/tmp_catalog/978-966-10-6748-5_history_9kl.pdf">Історія України, 9 клас</a>, <a href="https://old.uinp.gov.ua/historyday/30-lipnya">УІНП про Валуєвський циркуляр</a>, <a href="https://old.uinp.gov.ua/sites/default/files/nash_krym_2016.pdf">«Наш Крим»</a>.</p><p>Прогрес зберігається у цьому браузері на цьому пристрої.</p></article>`
else home(page==='cards')
window.scrollTo(0,0);wire(page,i);
}

const paths=['M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20ZM12 6V22','M3 9H18V21H3ZM6 6H21V18M9 3H22','M5 3H19V21H5ZM8 9L10 11L15 6M8 16H16','M4 4H20V20H4ZM8 4V20M11 9H17M11 13H16','M3 4H21V20H3ZM3 17L9 11L14 16L17 13L21 17M16 8h.1']
function icon(i){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'}
let timer
function motion(){let off=S.off??matchMedia('(prefers-reduced-motion: reduce)').matches;document.body.classList.toggle('still',off);$('#motion').textContent=off?'Рух −':'Рух +';$('#motion').setAttribute('aria-label',off?'Увімкнути анімації':'Вимкнути анімації');$('#motion').title=$('#motion').getAttribute('aria-label')}
$('#motion').onclick=()=>{S.off=!document.body.classList.contains('still');save();motion();notice(S.off?'Анімації вимкнено':'Анімації ввімкнено')}
function notice(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),2000)}
function celebrate(t){
 notice(t)
 if(document.body.classList.contains('still'))return
 for(let j=0;j<34;j++){
 let el=document.createElement('i');el.className='paper';el.style.cssText='left:'+Math.random()*100+'%;background:'+['#e8a038','#3573a0','#ad5238','#f7ce56'][j%4];document.body.append(el)
 el.animate([{transform:'translate(0,-10vh) rotate(0)'},{transform:'translate('+(Math.random()*120-60)+'px,105vh) rotate(600deg)'}],{duration:1300+Math.random()*950,delay:Math.random()*250}).finished.then(()=>el.remove())
 }
}
function animateFace(d){if(document.body.classList.contains('still'))return;$('.face').animate([{transform:d?'translateX('+(d*55)+'px)':'perspective(800px) rotateY(-84deg)',opacity:.32},{transform:'none',opacity:1}],{duration:d?240:330,easing:'ease-out'})}
function turnCard(i){flip=!flip;deck(i);animateFace(0);$('.face').focus({preventScroll:true})}
function scrollUpdate(){
 let max=document.documentElement.scrollHeight-innerHeight;$('#track i').style.transform='scaleX('+(max>0?Math.max(0,Math.min(1,scrollY/max)):0)+')';$('#top').hidden=scrollY<650
}
$('#top').onclick=()=>scrollTo({top:0,behavior:document.body.classList.contains('still')?'instant':'smooth'})
window.addEventListener('scroll',scrollUpdate,{passive:true})
function wire(page,i){
 scrollUpdate();main.classList.remove('arrive');void main.offsetHeight;main.classList.add('arrive')
 let d=$('#deck')
 if(!d)return
 let start
 d.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 d.addEventListener('touchend',e=>{if(!start)return;let t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(dy)){if(e.cancelable)e.preventDefault();move(i,dx<0?1:-1)}start=null},{passive:false})
 d.insertAdjacentHTML('beforebegin','<p class="hint">Гортайте картки пальцем або стрілками ← →</p>')
}
window.addEventListener('keydown',e=>{let d=$('#deck');if(!d||$('dialog').open||d.getBoundingClientRect().top>innerHeight||d.getBoundingClientRect().bottom<0)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft')move(+location.hash.split('/')[1],e.key==='ArrowRight'?1:-1)})
motion();window.onhashchange=render;render()
