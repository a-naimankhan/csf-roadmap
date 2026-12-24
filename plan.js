// Стартовая страница: как готовиться по сайту. Прогресс берётся из остальных разделов
const PLAN_DAYS=[
['1','Экзамен завтра',[['Сейчас','Вариант 1 и сразу «Мои ошибки».'],['Потом','В Игре только станции по слабым лекциям. В Кейсах ролики подряд.'],['Вечером','Вариант 2 и «Фразы из вопросов». И выспись.']]],
['3','2–3 дня',[['День 1','Вариант 1, «Мои ошибки», станции по слабым лекциям.'],['Дальше','Кейсы, схемы и карточки терминов.'],['Последний день','Вариант 2, «Мои ошибки», «Фразы из вопросов».']]],
['7','4 дня и больше',[['День 1','Вариант 1, «Мои ошибки» и линия «Крипта» в Игре.'],['День 2','Остальные станции Игры, слабые лекции первыми.'],['День 3','Кейсы, схемы и Вариант 2.'],['Последний день','Вариант 3, «Мои ошибки», «Фразы из вопросов».'],['Каждый день','10 карточек терминов. Если дней больше, ещё и тест «10 случайных».']]]
];

function planSteps(){const t=T(),F=t.hist.filter(h=>h.mode==='final'),last=F[F.length-1],wr=Object.keys(t.wrong).filter(byId),names=[...new Set(F.map(h=>h.name))],
vd=[1,2,3,4].filter(v=>isDone('v:'+v)),free=[1,2,3,4].find(v=>!vd.includes(v))||1,stn=STOPS.filter(comp).length,cs=CASES.filter(c=>CS()[c.id]===1).length,seen=CASES.filter(c=>isDone('c:'+c.id)).length,sch=SCHEMES.filter(s=>isDone('h:'+s.id)).length,gl=GL.filter(x=>GT().known[x[2]]).length;
let weak='';if(last){const by={};last.ids.forEach(id=>{const b=byId(id);if(!b)return;const x=by[b.l]||(by[b.l]=[0,0]);x[1]++;if(last.ans[id]===0)x[0]++});
const w=Object.entries(by).filter(([,x])=>x[0]<x[1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,3).map(x=>x[0]);if(w.length)weak=` Твои слабые лекции: ${w.join(', ')}.`}
const go=h=>()=>location.hash=h,fin=v=>()=>{if(t.cur){location.hash='test';return}start('final',variant(v-1),'Вариант '+v)};
const L=[
{t:'Проверь себя',d:'Реши Вариант 1 до всякой подготовки. Так видно, что ты уже знаешь и куда не надо тратить время.',s:F.length?`${F[0].name}: ${F[0].ok} из ${F[0].n}`:vd.length?'отмечено вручную':'40 вопросов, до 80 минут',ok:vd.length>0,b:F.length||vd.length?'Открыть тесты':t.cur?'Продолжить тест':'Начать Вариант 1',f:F.length||vd.length||t.cur?go('test'):fin(1)},
{t:'Разбери ошибки',d:'В отчёте видно, какие лекции проседают. Отчёт можно скопировать в любую ИИ и попросить объяснить.',s:!F.length?'откроется после первого варианта':wr.length?`осталось ошибок: ${wr.length}`:'ошибок не осталось',ok:F.length>0&&!wr.length,b:F.length&&wr.length?'Мои ошибки':null,f:()=>t.cur?location.hash='test':start('train',shuf(wr),'Мои ошибки')},
{t:'Пойми темы в Игре',d:'На каждой станции аналогия, штука, которую можно сломать, и вопросы. Не обязательно подряд.'+(weak||' Начинай со слабых лекций.'),s:`станций: ${stn} из ${STOPS.length}`,ok:stn===STOPS.length,b:'Открыть карту',f:go('game')},
{t:'Посмотри кейсы',d:`${CASES.length} историй, у каждой ролик меньше минуты. На экзамене спрашивают, в чём был урок, поэтому потом сыграй в «Угадай урок».`,s:`посмотрел: ${seen} из ${CASES.length}, уроков угадано: ${cs}`,ok:seen===CASES.length,b:'Открыть кейсы',f:go('cases')},
{t:'Разбери схемы атак',d:'Атака идёт по шагам. Включи защиту и найди шаг, на котором всё ломается.',s:`схем: ${sch} из ${SCHEMES.length}`,ok:sch===SCHEMES.length,b:'Открыть схемы',f:go('schemes')},
{t:'Подтяни английский',d:'Вопросы на английском. Учи термины карточками по 10 штук и загляни во «Фразы из вопросов»: там слова-ловушки вроде NOT.',s:`терминов: ${gl} из ${GL.length}`,ok:gl===GL.length,b:'Открыть глоссарий',f:go('gloss')},
{t:'Проверь себя ещё раз',d:'Реши следующий вариант и сравни с первым. Потом снова «Мои ошибки».',s:names.length>1?F.slice(-3).map(h=>`${h.name}: ${h.ok}`).join(', '):'лучше в последний день',ok:vd.length>1,b:vd.length?`Начать Вариант ${free}`:null,f:t.cur?go('test'):fin(free)}
];return L.map((x,n)=>{PLAN_OK[n]=x.ok;return{...x,ok:isDone('p:'+n)}})}

function planPage(){const P=planSteps(),i=P.findIndex(x=>!x.ok&&x.b),nx=P[i],days=$('div'),fresh=!P.some(x=>x.ok);
const draw=()=>{const k=S.days||'7',d=PLAN_DAYS.find(x=>x[0]===k)||PLAN_DAYS[2];days.replaceChildren($('div',{class:'row',role:'group','aria-label':'Сколько дней до экзамена'},PLAN_DAYS.map(x=>{const b=btn(x[1],()=>{S.days=x[0];save();draw()},x===d?'on':'');b.setAttribute('aria-pressed',x===d);return b})),$('dl',{class:'days'},d[2].flatMap(([a,b])=>[$('dt',{},a),$('dd',{},b)])))};draw();
app.replaceChildren($('h1',{},'Как готовиться к финалу'),$('p',{},'Кибербезопасность: 40 вопросов на английском, 4 варианта ответа, 80 минут. Иди по шагам, сайт сам запоминает, где ты остановился. Уже знаешь тему? Нажми на номер шага, он станет пройденным.'),
nx?$('div',{class:'row'},btn((fresh?'Начать: ':'Дальше: ')+nx.t.toLowerCase(),nx.f,'go')):msg('Все шаги пройдены. Перед экзаменом повтори «Мои ошибки» и выспись.','ok'),
$('ol',{class:'steps'},P.map((x,n)=>$('li',{class:(x.ok?'done':'')+(n===i?' now':'')},tickBox('p:'+n,x.t,'num2',String(n+1)),$('div',{},$('h2',{},x.t),$('p',{},x.d),$('div',{class:'row act'},x.b?btn(x.b,x.f):null,$('span',{class:'mut small'},(x.ok?'Готово. ':'')+x.s)))))),
$('h2',{style:'margin-top:34px'},'Сколько дней до экзамена?'),days,
$('p',{class:'mut small',style:'margin-top:26px'},'Прогресс хранится только в этом браузере. С телефона и с компьютера он будет разный. Браузер внутри Telegram тоже считается отдельным, поэтому открывай сайт всегда в одном и том же.'))}
