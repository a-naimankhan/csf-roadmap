// Раздел «Рилсы»: ролики по кейсам на весь экран, после каждого окошко с вопросом
// Вопросы: [вопрос, верный, неверный, неверный, неверный]. В банк теста не входят, чтобы не спойлерить варианты
const REEL_Q={
snowflake:['The attackers had the right password. What would still have stopped them?','A second login factor','A newer version of the platform','Antivirus on the cloud servers','A longer work session'],
change:['Why was one stolen password enough to get inside?','The remote login had no second factor','The password had only four digits','The encryption key was published online','The firewall was updated too late'],
uber22:['How did the attacker get past the second factor?','They sent prompts until the employee agreed','They guessed the code from the phone','They moved the number to a new SIM card','They broke the encryption of the app'],
ms:['What weakness did the attackers use to get in?','Poor identity checks at the help desk','An unpatched flaw in the online shop','A laptop stolen from the office','A wrong setting in the cloud'],
midnight:['Which habit would most likely have closed this door?','Disabling accounts nobody needs','Writing longer emails to managers','Buying more storage for the mail server','Changing the office Wi-Fi password'],
leak16:['Your password is in this collection. Why are your other accounts also in danger?','You may use the same password there','All websites share one database','The leak turns off the second factor','Old passwords can never be changed'],
oauth:['What let the attackers read the data without a password?','Stolen tokens of a trusted service','A fake login page for every client','A flaw in the database engine','A weak password of the director'],
mskey:['What could the attackers do with the stolen signing key?','Create login passes that looked valid','Read all passwords as plain text','Turn off the second factor on phones','Install updates on home computers'],
equifax:['What was missing, so that one portal stayed without the patch?','A complete list of systems','A patch from the vendor','A strong administrator password','A second data centre'],
krack:['A friend sets a longer Wi-Fi password against KRACK. Why does it not help?','The flaw is in the protocol itself','The new password is still too simple','The router sends the password by SMS','The attack works only through a cable'],
oracle:['Who was responsible for updating these programs in the cloud?','The customer that uses them','The cloud provider','The internet provider','Nobody, the cloud updates everything'],
win10:['The old computer still works well. Why does the risk keep growing?','New flaws in it stay open','Its hardware wears out faster','Its saved files lose encryption','Its passwords expire every day'],
crowd:['Which security property was lost in this failure?','Availability','Confidentiality','Integrity','Non-repudiation'],
capital:['Whose mistake opened the data?','The bank: it configured the firewall','Amazon: it owns the servers','The clients: they chose weak passwords','The regulator: it allowed the cloud'],
npd:['What was the root cause of this leak?','A database configuration error','An SQL injection attack','A phishing email to the director','A ransomware infection'],
xz:['How did the attacker get the right to change the code?','By helping the project for two years','By guessing the server password','By buying the whole project','By stealing the laptop of the author'],
npm:['One developer was deceived. Why did so many programs suffer?','They were built with the same libraries','They all used the same password','They were stored on the same server','Their authors opened the same email'],
shady:['Which habit protects best against this kind of attack?','Keep few extensions and remove unused ones','Trust every extension with a badge','Restart the browser every evening','Use a longer password for Wi-Fi'],
moveit:['Thousands of organizations suffered. What did they have in common?','They used one vulnerable program','They had one internet provider','They used one administrator password','They hired one dishonest employee'],
diginotar:['The padlock was real. Why could the site still be fake?','A hacked authority signed its certificate','The browser had not been updated','The site did not use any encryption','The user ignored a red warning'],
kzcert:['What can the owner of an installed root certificate do?','Sign a certificate for any website','Unlock the phone from far away','Delete files from the hard disk','Change the password of the router'],
triada:['Why does deleting an app not remove this malware?','It is built into the phone system','It hides inside the home router','It comes back with every SMS','It lives only on the SIM card'],
sony:['Which rule of digital signatures did Sony break?','The random number must never repeat','The public key must stay secret','The signed file must be very small','The hash must be easy to decrypt'],
flame:['What is a hash collision?','Two different files have the same hash','One file is stored in two places','A hash is turned back into a file','Two users choose the same password'],
clickfix:['What shows that this "robot check" is fake?','It asks you to run a command','It asks you to tick a box','It shows you several pictures','It opens before the page loads'],
cafe:['Why did the fake page open the real cafe site at the end?','So the victim would not suspect anything','To give the victim the promised discount','To check the computer for viruses','To encrypt the password of the victim'],
pegasus:['Which advice really helps against a zero-click attack?','Install updates quickly','Never open unknown links','Use a longer screen password','Check the name of the sender'],
mamont:['Why does an SMS code not protect the victim here?','The trojan can read the messages','The code has too few digits','The bank sends the code too late','The code works for only one phone'],
uber16:['What turned this data theft into a legal problem?','The company hid it','The company used the cloud','The company had many drivers','The company changed its director'],
maersk:['Why did the copy in Ghana survive?','It was offline during the attack','It had the strongest password','It used a different encryption','It was protected by a new antivirus']};
let stopReel=()=>{};
const RL=()=>S.rl||(S.rl={});

function reelsPage(list){stopReel();
// Сначала непросмотренное, потом ошибки, потом всё остальное
const pool=CASES.filter(c=>c.v&&REEL_Q[c.id]),rank=c=>!isDone('c:'+c.id)?0:RL()[c.id]===0&&(S.mk||{})['c:'+c.id]!==1?1:2,queue=list||[0,1,2].flatMap(r=>shuf(pool.filter(c=>rank(c)===r)));
let i=-1,quiz=false,busy=false;const res={};
// Один video на все ролики: телефон разрешает звук тому элементу, который уже запустили касанием
const vid=$('video',{playsinline:'',preload:'auto'}),nextVid=$('video',{preload:'auto',muted:'',class:'pre','aria-hidden':'true',tabindex:'-1'});nextVid.muted=true;
const bar=$('i'),cnt=$('span'),ttl=$('b'),play=btn('▶',()=>toggle(),'rplay'),sheet=$('div',{class:'rsheet',role:'dialog','aria-label':'Вопрос по ролику'}),err=$('div',{class:'rerr',role:'status'});
play.setAttribute('aria-label','Включить ролик');
const ask=btn('К вопросу',()=>openQuiz(),'rbtn'),up=btn('↑',()=>go(-1),'rbtn'),down=btn('↓',()=>go(1),'rbtn');up.setAttribute('aria-label','Предыдущий ролик');down.setAttribute('aria-label','Следующий ролик');
const stage=$('div',{class:'rstage'},vid,play,err),box=$('div',{class:'reel'},$('div',{class:'rframe'},stage,$('div',{class:'rtop'},cnt,btn('Закрыть',()=>location.hash='cases','rbtn')),$('div',{class:'rbot'},ttl,$('div',{class:'rctl'},ask,up,down)),$('div',{class:'rbar','aria-hidden':'true'},bar),sheet,nextVid));
const start=()=>{const p=vid.play();if(p)p.catch(()=>{if(!quiz&&vid.paused)play.classList.add('on')})};
const toggle=()=>{if(quiz)return;vid.paused?start():vid.pause()};
vid.addEventListener('play',()=>play.classList.remove('on'));
vid.addEventListener('pause',()=>{if(!quiz&&!vid.ended)play.classList.add('on')});
vid.addEventListener('timeupdate',()=>{const d=vid.duration||1;bar.style.width=vid.currentTime/d*100+'%';const n=queue[i+1];if(n&&vid.currentTime/d>.4&&nextVid.getAttribute('src')!==n.v)nextVid.src=n.v});
vid.addEventListener('ended',()=>{watched(queue[i].id);openQuiz()});
vid.addEventListener('error',()=>{if(vid.getAttribute('src')){err.textContent='Ролик не загрузился. Вопрос всё равно открыт.';openQuiz()}});
function show(n){i=n;quiz=false;const c=queue[i];sheet.classList.remove('on');sheet.replaceChildren();err.textContent='';bar.style.width=0;cnt.textContent=`${i+1} из ${queue.length}`;ttl.textContent=c.t;up.disabled=i===0;box.classList.remove('asking');vid.src=c.v;start()}
function go(d){if(busy)return;const n=i+d;if(n<0)return;if(n>=queue.length){finish();return}
if(matchMedia('(prefers-reduced-motion:reduce)').matches){show(n);return}
busy=true;stage.style.transform=`translateY(${-d*100}%)`;setTimeout(()=>{stage.style.transition='none';stage.style.transform=`translateY(${d*100}%)`;show(n);stage.offsetHeight;stage.style.transition='';stage.style.transform='';busy=false},200)}
function openQuiz(){if(quiz)return;quiz=true;vid.pause();play.classList.remove('on');box.classList.add('asking');const c=queue[i],[q,...o]=REEL_Q[c.id],opts=shuf(o),fb=$('div');
const h=$('b',{class:'rq',tabindex:'-1'},q),B=opts.map(t=>btn(t,()=>{const r=t===o[0];res[c.id]=r;RL()[c.id]=r?1:0;unmk('c:'+c.id);save();
B.forEach((b,k)=>{b.disabled=true;b.style.opacity=1;if(opts[k]===o[0])b.classList.add('ok');else if(opts[k]===t)b.classList.add('bad')});
const nx=btn(i<queue.length-1?'Дальше':'Результат',()=>go(1),'go');fb.replaceChildren($('p',{role:'status'},$('b',{},r?'Верно. ':'Нет. '),c.u),$('div',{class:'row'},nx,again()));nx.focus({preventScroll:true});nx.scrollIntoView({block:'nearest'})},'opt'));
const again=()=>btn('Ролик ещё раз',()=>show(i));
sheet.replaceChildren(h,...B,fb);if(!err.textContent)fb.append($('div',{class:'row'},again()));sheet.scrollTop=0;sheet.classList.add('on');h.focus({preventScroll:true})}
function finish(){quiz=true;vid.pause();play.classList.remove('on');box.classList.add('asking');const uniq=pool.filter(c=>res[c.id]===false),seen=Object.keys(res).length,ok=seen-uniq.length,all=pool.filter(c=>isDone('c:'+c.id)).length;
sheet.replaceChildren($('h2',{},seen?`Верно ${ok} из ${seen}`:'Ролики закончились'),$('p',{},`Всего просмотрено: ${all} из ${pool.length}.`),$('div',{class:'row'},uniq.length?btn(`Повторить ошибки: ${uniq.length}`,()=>reelsPage(shuf(uniq)),'go'):null,btn('Смотреть сначала',()=>reelsPage()),btn('К кейсам',()=>location.hash='cases')));sheet.classList.add('on')}
// Листание: палец, колесо, клавиши. Касание без движения ставит на паузу
let y0=null,moved=false,wh=0;
stage.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;moved=false},{passive:true});
stage.addEventListener('touchend',e=>{if(y0==null)return;const d=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(d)>50){moved=true;setTimeout(()=>moved=false,400);go(d<0?1:-1)}},{passive:true});
stage.addEventListener('click',e=>{if(e.target===play||moved)return;toggle()});
stage.addEventListener('wheel',e=>{const t=Date.now();if(Math.abs(e.deltaY)<20||t-wh<700)return;wh=t;go(e.deltaY>0?1:-1)},{passive:true});
const key=e=>{if(e.key==='Escape')location.hash='cases';else if(quiz)return;else if(e.key==='ArrowDown'){e.preventDefault();go(1)}else if(e.key==='ArrowUp'){e.preventDefault();go(-1)}else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();toggle()}};
const hid=()=>{if(document.hidden)vid.pause()};
addEventListener('keydown',key);document.addEventListener('visibilitychange',hid);document.body.classList.add('reeling');
stopReel=()=>{removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hid);quiz=true;[vid,nextVid].forEach(v=>{v.pause();v.removeAttribute('src');v.load()});document.body.classList.remove('reeling');stopReel=()=>{}};
app.replaceChildren(box);show(0)}
