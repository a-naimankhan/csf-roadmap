// Раздел «Глоссарий»: список, карточки, «угадай термин», фразы из вопросов
// Фразы: [английский, перевод, на что смотреть в вопросе]
const glRef=x=>x[1]?`Лекция ${x[0]}, слайд ${x[1]}`:`К теме лекции ${x[0]}, нет на слайдах`;
const PH=[
['most likely','скорее всего','Подходить могут несколько ответов. Бери самый вероятный.'],
['primarily','в первую очередь','Ищи главную цель, а не побочную пользу.'],
['main purpose','главная цель','Зачем это сделали, а не как оно устроено.'],
['fundamental difference','принципиальная разница','Нужна суть отличия, а не мелкая деталь.'],
['best describes','лучше всего описывает','Верно может быть частично всё. Бери самое полное.'],
['which statement is correct','какое утверждение верно','Проверяй каждый вариант отдельно.'],
['NOT','не','Ищешь неверное или лишнее. Легко пропустить!'],
['except','кроме','Три варианта подходят, нужен четвёртый.'],
['by itself','само по себе','Без других мер. Подпись by itself текст не прячет.'],
['at least','как минимум','Столько или больше.'],
['at most','не больше чем','Столько или меньше.'],
['rather than','а не','Верно то, что до rather than.'],
['instead of','вместо','Одно заменили другим.'],
['even if','даже если','Условие ничего не меняет.'],
['unless','если только не','Читай как if not.'],
['therefore','поэтому','Дальше идёт вывод.'],
['however','однако','Дальше идёт то, что меняет смысл.'],
['prevent','предотвратить','Не дать случиться. Не то же, что detect.'],
['detect','обнаружить','Заметить. Само по себе не останавливает.'],
['mitigate','снизить ущерб','Уменьшить риск, а не убрать полностью.'],
['ensure','обеспечить, гарантировать','То, что мера реально даёт.'],
['allow','позволять','Кто и что теперь может сделать.'],
['require','требовать','Без этого не сработает.'],
['rely on','полагаться на','От чего зависит защита.'],
['lead to','приводить к','Слева причина, справа следствие.'],
['due to','из-за','После due to стоит причина.'],
['vulnerable to','уязвимый для','После to стоит атака.'],
['exposed','открытый, попавший наружу','Данные стали доступны чужим.'],
['compromised','взломанный','Аккаунт или система уже у чужого.'],
['deliberately','намеренно','Сделано специально, это не ошибка.']
];
const GT=()=>S.gl||(S.gl={known:{},hard:{}});
const say=t=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.9;const v=speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)};
const spk=t=>window.speechSynthesis?$('button',{class:'spk',type:'button','aria-label':'Послушать: '+t,on:e=>{e.stopPropagation();say(t)}},'Слушать'):null;
const mark=(t,ok)=>{const g=GT();if(ok){g.known[t]=1;delete g.hard[t]}else{g.hard[t]=1;delete g.known[t]}save()};
// Термины и фразы, которые встретились в тексте. Длинные важнее: «static integrity» убирает «integrity»
let RX=null;
function wordsIn(text){if(!RX)RX=[...GL.map(g=>[g[2],g[3]]),...PH.map(p=>[p[0],p[1]])].sort((a,b)=>b[0].length-a[0].length).map(([t,r])=>[t,r,new RegExp('(?<![A-Za-z-])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es)?(?![A-Za-z-])',t==='NOT'?'g':'gi')]);
const out=[];for(const[t,r,x]of RX){x.lastIndex=0;if(x.test(text)){out.push([t,r]);x.lastIndex=0;text=text.replace(x,' # ')}}return out.slice(0,8)}
function wordsBox(b){const w=wordsIn(b.q+' . '+b.o.join(' . '));return w.length?$('p',{class:'small words'},$('b',{},'Слова: '),w.map(([t,r],i)=>$('span',{},(i?'; ':'')+t+' — '+r))):null}
const gTabs=cur=>$('div',{class:'row'},[['gloss','Термины'],['gloss/phrases','Фразы из вопросов']].map(([h,n])=>btn(n,()=>location.hash=h,cur===h?'on':'')));

function glossHome(){const g=GT(),kn=GL.filter(x=>g.known[x[2]]).length,hd=GL.filter(x=>g.hard[x[2]]).length;let lec=0;
const inp=$('input',{type:'search',class:'find',placeholder:'Найти термин или перевод','aria-label':'Найти термин или перевод'}),list=$('div'),
sel=$('select',{class:'find','aria-label':'Лекция'},$('option',{value:0},'Все лекции'),Object.entries(LECT).map(([l,n])=>$('option',{value:l},`${l}. ${n}`)));
const row=x=>$('div',{class:'term'},$('div',{class:'termh'},$('b',{},x[2]),$('span',{},x[3]),spk(x[2])),$('p',{},x[4]),$('p',{class:'mut'},x[5]),$('p',{class:'mut small'},glRef(x)+(g.known[x[2]]?' · знаю':g.hard[x[2]]?' · повторить':'')));
const draw=()=>{const q=inp.value.trim().toLowerCase(),f=GL.filter(x=>(!lec||x[0]===lec)&&(!q||(x[2]+' '+x[3]).toLowerCase().includes(q)));
if(q||lec)list.replaceChildren(...(f.length?f.map(row):[msg('Ничего не нашлось.')]));
else list.replaceChildren(...Object.entries(LECT).map(([l,n])=>{const z=f.filter(x=>x[0]==l),d=$('details',{},$('summary',{},`${l}. ${n}`,$('span',{class:'mut small'},` ${z.length}`)));d.addEventListener('toggle',()=>{if(d.open&&d.children.length===1)d.append(...z.map(row))});return d}))};
inp.oninput=draw;sel.onchange=()=>{lec=+sel.value;draw()};
const pool=()=>GL.filter(x=>!lec||x[0]===lec);
app.replaceChildren($('h1',{},'Глоссарий'),$('p',{},`${GL.length} терминов из лекций: перевод, простой английский и пример.`),gTabs('gloss'),$('p',{class:'mut'},`Знаешь ${kn} из ${GL.length}. На повторение: ${hd}.`),
sel,$('div',{class:'row'},btn('Карточки: 10 штук',()=>glossCards(pickCards(pool())),'go'),btn('Угадай термин',()=>glossQuiz(pool())),hd?btn(`Повторить трудные: ${hd}`,()=>glossCards(GL.filter(x=>g.hard[x[2]]).slice(0,10))):null),
$('h2',{style:'margin-top:26px'},'Все термины'),inp,list);draw()}

const pickCards=p=>{const g=GT(),h=shuf(p.filter(x=>g.hard[x[2]])).slice(0,4),n=shuf(p.filter(x=>!g.hard[x[2]]&&!g.known[x[2]])),r=[...h,...n].slice(0,10);return r.length?r:shuf(p).slice(0,10)};
// Карточка с «Не помню» возвращается в конец колоды
function glossCards(deck){const all=deck.length,first={};let q=deck.slice(),open=false;
const draw=()=>{if(!q.length){const bad=deck.filter(x=>!first[x[2]]);app.replaceChildren($('h1',{},'Колода пройдена'),$('p',{},`С первого раза: ${all-bad.length} из ${all}.`),bad.length?$('p',{},'Повтори ещё: '+bad.map(x=>`${x[2]} — ${x[3]}`).join('; ')):null,$('div',{class:'row'},btn('Ещё 10',()=>glossCards(pickCards(GL)),'go'),btn('К глоссарию',glossHome)));return}
const x=q[0],ans=ok=>{if(!(x[2] in first)){first[x[2]]=ok;mark(x[2],ok)}q.shift();if(!ok)q.push(x);open=false;draw()};
app.replaceChildren($('p',{},btn('← Глоссарий',glossHome)),$('p',{class:'mut'},`Осталось ${q.length}. Вспомни перевод, потом открой.`),
$('div',{class:'card'},$('h1',{},x[2]),spk(x[2]),open?$('div',{},$('h2',{},x[3]),$('p',{},x[4]),$('p',{class:'mut'},x[5]),$('p',{class:'mut small'},glRef(x))):null),
$('div',{class:'row'},open?[btn('Помню',()=>ans(true),'go'),btn('Не помню',()=>ans(false))]:btn('Показать ответ',()=>{open=true;draw()},'go')));scrollTo(0,0)};draw()}

function glossQuiz(pool){const qs=shuf(pool).slice(0,10);let i=0,ok=0;const bad=[];
const draw=()=>{if(i>=qs.length){app.replaceChildren($('h1',{},`${ok} из ${qs.length}`),bad.length?$('div',{},$('p',{},'Эти термины ушли в повторение:'),bad.map(x=>$('p',{},$('b',{},x[2]),` — ${x[3]}. ${x[4]}`))):$('p',{},'Без ошибок.'),$('div',{class:'row'},btn('Ещё 10',()=>glossQuiz(pool),'go'),btn('К глоссарию',glossHome)));return}
const x=qs[i],near=shuf(GL.filter(y=>y!==x&&y[0]===x[0])),opts=shuf([x,...[...near,...shuf(GL.filter(y=>y[0]!==x[0]))].slice(0,3)]),fb=$('div'),
B=opts.map((y,n)=>btn('ABCD'[n]+'. '+y[2],()=>{const r=y===x;if(r)ok++;else bad.push(x);mark(x[2],r);B.forEach((b,k)=>{b.disabled=true;b.style.opacity=1;if(opts[k]===x)b.classList.add('ok');else if(opts[k]===y)b.classList.add('bad')});
fb.replaceChildren(msg(`<b>${r?'Верно.':'Нет.'}</b> ${x[2]} — ${x[3]}.<br>${x[5]}`+(r?'':`<br><span class="mut small">Ты выбрал: ${y[2]} — ${y[3]}</span>`),r?'ok':'bad'),btn(i<qs.length-1?'Дальше':'Результат',()=>{i++;draw()},'go'))},'opt'));
app.replaceChildren($('p',{},btn('← Глоссарий',glossHome)),$('p',{class:'mut'},`Вопрос ${i+1} из ${qs.length}. Какой это термин?`),$('div',{class:'q'},$('b',{},x[4]),B),fb);scrollTo(0,0)};draw()}

function glossPhrases(){app.replaceChildren($('h1',{},'Фразы из вопросов'),$('p',{},'Эти слова решают, какой ответ верный. Их чаще всего пропускают.'),gTabs('gloss/phrases'),...PH.map(p=>$('div',{class:'term'},$('div',{class:'termh'},$('b',{},p[0]),$('span',{},p[1]),spk(p[0])),$('p',{},p[2]))))}
