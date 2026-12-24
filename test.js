// Раздел «Тест»: тренировка блоками по 10 и финал 40 вопросов / 80 минут, потом отчёт
const FIN_N=40,FIN_MIN=80;let BANK=null,tick=null;
function bank(){if(BANK)return BANK;BANK=[];STOPS.forEach(s=>s.q.forEach((q,i)=>BANK.push({l:SRC[s.id][i][0],p:SRC[s.id][i][1],s:s.id,q:q[0],o:q[1],e:q[2]})));NEW.forEach(x=>BANK.push({l:x[0],p:x[1],s:x[2],q:x[3],o:x[4],e:x[5]}));EXTRA.forEach(x=>BANK.push({l:x[0],p:x[1],s:x[2],q:x[3],o:x[4],e:x[5],x:1}));BANK.forEach(b=>{b.id=sha(b.q).slice(0,8);b.ord=b.o.map((t,k)=>[sha(b.q+t),k]).sort((x,y)=>x[0]<y[0]?-1:1).map(x=>x[1])});BANK.sort((a,b)=>a.l-b.l||(a.id<b.id?-1:1));return BANK}
const byId=id=>bank().find(b=>b.id===id);
// Вариант берёт каждый четвёртый вопрос из списка по лекциям: все лекции представлены поровну, варианты не пересекаются. Дополнительные (x) не входят
const variant=v=>bank().filter(b=>!b.x).filter((_,i)=>i%4===v).map(b=>[sha(v+b.id),b.id]).sort().map(x=>x[1]);
// res = последний ответ на каждый вопрос: верно 1, неверно 0. У старых пользователей собираем из истории
const T=()=>{const t=S.test||(S.test={cur:null,hist:[],wrong:{}});if(!t.res){t.res={};t.hist.forEach(h=>h.ids.forEach(id=>{if(h.ans[id]!=null)t.res[id]=h.ans[id]===0?1:0}))}return t};
const answered=(id,k)=>{T().res[id]=k===0?1:0;unmk('l:'+byId(id).l)};
const ref=b=>b.p?`Лекция ${b.l}, слайд ${b.p}`:`К теме лекции ${b.l}, термина нет на слайдах`;
const start=(mode,ids,name)=>{T().cur={mode,ids,name,ans:{},t0:Date.now(),pg:0};save();location.hash==='#test/run'?route():location.hash='test/run'};
const shuf=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);

// Отчёт для любой ИИшки: задание, слабые места и ошибки. Для нескольких попыток берётся последний ответ на вопрос
function aiText(hs,title){const last={};hs.forEach(h=>h.ids.forEach(id=>{if(byId(id))last[id]=h.ans[id]??null}));const ids=Object.keys(last),bad=ids.filter(id=>last[id]!==0),by={};
ids.forEach(id=>{const l=byId(id).l,x=by[l]||(by[l]={n:0,ok:0});x.n++;if(last[id]===0)x.ok++});
const lec=Object.entries(by).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n),L4=(b,k)=>'ABCD'[b.ord.indexOf(k)]+') '+b.o[k];
let o=`Я готовлюсь к финалу по Cyber Security Fundamentals: 40 вопросов с выбором ответа на английском, 80 минут. Ниже мои результаты и ошибки. Сделай ревью:
1. Найди, что общего у ошибок: какие темы я не понимаю, какие термины путаю, где мог не понять английский.
2. Объясни слабые темы простым русским через аналогии. Ключевые термины оставь на английском с переводом. Начни с самой слабой.
3. По каждой ошибке скажи, почему мой вариант неверный.
4. Потом дай 5 новых вопросов на эти же темы, по одному, и жди моего ответа.
Если не согласен с ответом из теста, скажи об этом.

${title}: верно ${ids.length-bad.length} из ${ids.length}, ошибок ${bad.length}

Слабые места:
`;
const weak=lec.filter(([,x])=>x.ok<x.n),good=lec.filter(([,x])=>x.ok===x.n);
o+=weak.map(([l,x])=>`- Лекция ${l}, ${LECT[l]}: ${x.ok} из ${x.n}`).join('\n');if(good.length)o+='\nБез ошибок: '+good.map(([l])=>`${LECT[l]} (лекция ${l})`).join('; ');
const hard=GL.filter(x=>GT().hard[x[2]]).slice(0,40);if(hard.length)o+='\n\nТермины, которые я путаю: '+hard.map(x=>`${x[2]} (${x[3]})`).join('; ');
o+='\n\nОшибки:\n';bad.sort((a,b)=>byId(a).l-byId(b).l).forEach((id,n)=>{const b=byId(id),a=last[id];o+=`\n${n+1}. ${b.q}\n${b.ord.map(k=>'   '+L4(b,k)).join('\n')}\n   Мой ответ: ${a==null?'не ответил':L4(b,a)}\n   Правильно: ${L4(b,0)}\n   Почему: ${b.e}\n   Источник: ${ref(b)}\n`});return o}
function aiBox(text,...more){const t=$('textarea',{class:'rep',readonly:'','aria-label':'Отчёт для ИИ'});t.value=text;const cp=btn('Скопировать отчёт',async()=>{let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){t.focus();t.select();try{ok=document.execCommand('copy')}catch(_){}}cp.textContent=ok?'Скопировано':'Выделено: нажми Ctrl+C';setTimeout(()=>cp.textContent='Скопировать отчёт',2500)},'go');
return $('div',{},$('h2',{style:'margin-top:26px'},'Отчёт для ИИ'),$('p',{class:'mut'},'Скопируй и вставь в ChatGPT, Claude или Gemini. Задание для ИИ уже внутри.'),t,$('div',{class:'row'},cp,more))}

function testHome(){const t=T(),B=bank(),wr=Object.keys(t.wrong).filter(byId);const seen=v=>t.hist.filter(h=>h.name==='Вариант '+(v+1)).pop();
app.replaceChildren($('h1',{},'Тест'),$('p',{},`Свои вопросы в стиле экзамена: ${B.length} штук по всем 13 лекциям. Под каждым ответом есть ссылка на лекцию. Если термина нет на слайдах, так и написано.`),$('p',{class:'mut'},`Ответил на ${B.filter(b=>t.res[b.id]!=null).length} из ${B.length} вопросов, верно ${B.filter(b=>t.res[b.id]===1).length}. Галочку справа можно поставить или снять самому.`));
if(t.cur)app.append(msg(`Есть незаконченный: <b>${t.cur.name}</b>, отвечено ${Object.keys(t.cur.ans).length} из ${t.cur.ids.length}.`),$('div',{class:'row'},btn('Продолжить',()=>location.hash='test/run','go'),btn('Бросить',()=>{t.cur=null;save();testHome()})));
app.append($('h2',{style:'margin-top:30px'},'Как на финале'),$('p',{class:'mut'},`${FIN_N} вопросов, ${FIN_MIN} минут. Ответы видно только в конце.`),$('div',{class:'grid',style:'grid-template-columns:repeat(auto-fit,minmax(230px,1fr))'},[0,1,2,3].map(v=>{const h=seen(v),b=btn('',()=>start('final',variant(v),'Вариант '+(v+1)));b.innerHTML=`<b>Вариант ${v+1}</b><br><span class="mut small">${h?`последний раз ${h.ok} из ${h.n}`:isDone('v:'+(v+1))?'отмечен вручную':'не проходил'}</span>`;return pick(b,'v:'+(v+1),'Вариант '+(v+1))})),
$('h2',{style:'margin-top:30px'},'Тренировка'),$('p',{class:'mut'},'Блоки по 10, разбор сразу после ответа.'),$('div',{class:'row'},btn('10 случайных',()=>start('train',shuf(B.map(b=>b.id)).slice(0,10),'10 случайных'),'go'),btn(`Чего нет в вариантах: ${EXTRA.length}`,()=>start('train',shuf(B.filter(b=>b.x).map(b=>b.id)),'Чего нет в вариантах')),wr.length?btn(`Мои ошибки: ${wr.length}`,()=>start('train',shuf(wr),'Мои ошибки')):null),
$('h3',{style:'margin-top:22px'},'По лекциям'),$('div',{class:'grid',style:'grid-template-columns:repeat(auto-fit,minmax(230px,1fr))'},Object.entries(LECT).map(([l,n])=>{const q=B.filter(b=>b.l==l);const b=btn('',()=>start('train',q.map(x=>x.id),'Лекция '+l));b.innerHTML=`<b>${l}. ${n}</b><br><span class="mut small">${(a=>a?`ответил ${a} из ${q.length}, верно ${q.filter(x=>t.res[x.id]===1).length}`:`вопросов: ${q.length}`)(q.filter(x=>t.res[x.id]!=null).length)}</span>`;return pick(b,'l:'+l,'Лекция '+l)})));
if(t.hist.length>1&&wr.length)app.append(aiBox(aiText(t.hist,'Все мои попытки вместе')));
if(t.hist.length)app.append($('h2',{style:'margin-top:30px'},'Прошлые попытки'),$('div',{class:'row'},t.hist.map((h,i)=>[h,i]).slice(-8).reverse().map(([h,i])=>btn(`${h.name}: ${h.ok} из ${h.n}`,()=>location.hash='test/report/'+i))))}

function testRun(){const c=T().cur;if(!c){location.hash='test';return}const fin=c.mode==='final',pages=Math.ceil(c.ids.length/10),end=c.t0+FIN_MIN*6e4;
const clock=$('span',{class:'mono'}),cnt=$('span'),box=$('div'),foot=$('nav');
const stat=()=>{cnt.textContent=`${c.name} · ${Object.keys(c.ans).length} из ${c.ids.length}`;const m=Math.max(0,end-Date.now());clock.textContent=fin?`${Math.floor(m/6e4)}:${String(Math.floor(m/1e3)%60).padStart(2,'0')}`:''};
const finish=()=>{clearInterval(tick);const t=T(),ok=c.ids.filter(i=>c.ans[i]===0).length;c.ids.forEach(i=>{if(c.ans[i]===0)delete t.wrong[i];else if(fin||c.ans[i]!=null)t.wrong[i]=1});const n=fin?c.ids.length:Object.keys(c.ans).length;t.hist.push({name:c.name,mode:c.mode,ids:fin?c.ids:c.ids.filter(i=>c.ans[i]!=null),ans:c.ans,ok,n,min:Math.round((Date.now()-c.t0)/6e4)});c.ids.forEach(i=>{if(c.ans[i]!=null&&byId(i))answered(i,c.ans[i])});if(fin)unmk('v:'+c.name.slice(-1));
// Храним 20 попыток. Лишней выкидываем старую тренировку, варианты остаются
if(t.hist.length>20){const k=t.hist.slice(0,-1).findIndex(h=>h.mode!=='final');t.hist.splice(k<0?0:k,1)}t.cur=null;save();location.hash='test/report/'+(t.hist.length-1)};
const draw=()=>{box.replaceChildren(...c.ids.slice(c.pg*10,c.pg*10+10).map((id,j)=>{const b=byId(id),a=c.ans[id],show=!fin&&a!=null;return $('div',{class:'q'},$('b',{},`${c.pg*10+j+1}. ${b.q}`),b.ord.map((k,n)=>{const e=btn('ABCD'[n]+'. '+b.o[k],()=>{c.ans[id]=k;if(!fin)answered(id,k);save();draw();stat()},'opt'+(show?(k===0?' ok':k===a?' bad':''):fin&&a===k?' on':''));if(show){e.disabled=true;e.style.opacity=1}if(fin)e.setAttribute('aria-pressed',a===k);return e}),show?msg(`<b>${a===0?'Верно.':'Нет.'}</b> ${b.e}<br><span class="mut small">${ref(b)}</span>`,a===0?'ok':'bad'):null,show?wordsBox(b):null,show?schemeLink(b.q):null,show?caseLink(b.q):null)}));
const left=c.ids.length-Object.keys(c.ans).length,go=d=>{c.pg+=d;save();draw();scrollTo(0,0)};foot.replaceChildren(c.pg?btn('Назад',()=>go(-1)):$('span'),c.pg<pages-1?btn(`Дальше: блок ${c.pg+2} из ${pages}`,()=>go(1),'go'):btn('Закончить и посмотреть отчёт',()=>{if(!fin||!left||confirm(`Без ответа: ${left}. Закончить?`))finish()},'go'))};
app.replaceChildren($('div',{class:'runbar'},cnt,clock,btn('Закончить',()=>{if(confirm('Закончить и посмотреть отчёт?'))finish()})),box,foot);draw();stat();
if(fin){if(Date.now()>=end){finish();return}tick=setInterval(()=>{stat();if(Date.now()>=end)finish()},1000)}}

function testReport(i){const h=T().hist[i];if(!h){location.hash='test';return}const by={};h.ids.forEach(id=>{const b=byId(id);if(!b)return;const x=by[b.l]||(by[b.l]={n:0,ok:0,s:{}});x.n++;if(h.ans[id]===0)x.ok++;else x.s[b.s]=1});
const L=Object.entries(by).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n),weak=L.filter(x=>x[1].ok<x[1].n);let only=true;const list=$('div'),sw=$('div',{class:'row'});
const verdict=h.mode!=='final'?'':h.ok<=9?'По силлабусу 9.4 балла и меньше на финале — это F. Начни со слабых лекций ниже.':h.ok>=36?'Отличный результат.':h.ok>=28?'Уверенно. Добей слабые лекции.':'Порог пройден, но запас небольшой.';
const draw=()=>{sw.replaceChildren(btn('Только ошибки',()=>{only=true;draw()},only?'on':''),btn('Все вопросы',()=>{only=false;draw()},only?'':'on'));const I=h.ids.map((id,n)=>[id,n]).filter(([id])=>byId(id)&&(!only||h.ans[id]!==0));list.replaceChildren(...(I.length?I.map(([id,n])=>{const b=byId(id),a=h.ans[id],ok=a===0;return $('div',{class:'q'},$('b',{},`${n+1}. ${b.q}`),ok?null:msg('Твой ответ: '+(a==null?'нет ответа':b.o[a]),'bad'),msg('Верно: '+b.o[0],'ok'),$('p',{},b.e),wordsBox(b),schemeLink(b.q),caseLink(b.q),$('p',{class:'mut small'},ref(b)+' · ',$('a',{href:'#'+b.s},STOPS.find(s=>s.id===b.s).t)))}):[msg('Ошибок нет.','ok')]))};
const bad=h.ids.filter(id=>byId(id)&&h.ans[id]!==0);
app.replaceChildren($('p',{},btn('← Тест',()=>location.hash='test')),$('p',{class:'mut'},`${h.name} · ${h.min} мин`),$('h1',{},`${h.ok} из ${h.n}`),verdict?$('p',{},verdict):null,
bad.length?aiBox(aiText([h],h.name+(h.mode==='final'?' (финал)':' (тренировка)')),btn(`Прорешать только ошибки: ${bad.length}`,()=>start('train',bad,'Ошибки: '+h.name.replace(/^(Ошибки: )+/,'')),'go')):null,
$('h2',{style:'margin-top:26px'},'По лекциям'),$('div',{},L.map(([l,x])=>$('div',{class:'lec'},$('span',{},`${l}. ${LECT[l]}`),$('span',{class:'meter','aria-hidden':'true'},$('i',{style:`width:${x.ok/x.n*100}%`})),$('span',{class:'num'},`${x.ok}/${x.n}`)))),
weak.length?$('div',{},$('h2',{style:'margin-top:26px'},'Что повторить'),$('p',{class:'mut'},'Станции карты, по которым были ошибки.'),$('div',{class:'row'},[...new Set(weak.flatMap(x=>Object.keys(x[1].s)))].slice(0,8).map(s=>btn(STOPS.find(z=>z.id===s).t,()=>location.hash=s)))):null,
$('h2',{style:'margin-top:26px'},'Разбор'),sw,list,$('div',{class:'row'},btn('Пройти снова',()=>start(h.mode,h.ids,h.name))));draw()}
