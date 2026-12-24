// Что пройдено. Считается само по действиям, ручная отметка важнее. S.mk = ручные отметки {ключ:1|0}, S.vw = досмотренные ролики
// Ключи: c: кейс, h: схема, s: станция, v: вариант, l: лекция в тесте, p: шаг плана
const PLAN_OK=[];
const autoDone=k=>{const t=k[0],id=k.slice(2);
if(t==='c')return !!(S.vw&&S.vw[id])||RL()[id]!=null;
if(t==='h')return !!(SG()[id+0]||SG()[id+1]);
if(t==='s'){const s=STOPS.find(x=>x.id===id),z=S[id];return !!z&&z.lab&&s.q.every((_,i)=>z.q[i]!=null)}
if(t==='v')return T().hist.some(h=>h.mode==='final'&&h.name==='Вариант '+id);
if(t==='l')return bank().filter(b=>b.l==id).every(b=>T().res[b.id]!=null);
return !!PLAN_OK[id]};
const isDone=k=>{const m=(S.mk||{})[k];return m==null?autoDone(k):m===1};
// Прошёл по-настоящему после снятой галочки: снятие больше не действует
const unmk=k=>{if(S.mk&&S.mk[k]===0&&autoDone(k))delete S.mk[k]};
const flip=k=>{const v=!isDone(k),m=S.mk||(S.mk={});if(v===autoDone(k))delete m[k];else m[k]=v?1:0;save()};
const watched=id=>{(S.vw||(S.vw={}))[id]=1;unmk('c:'+id);save();drawMarks()};

// Галочка в списке. После нажатия список рисуется заново на том же месте
function tickBox(k,name,cls='tick',txt){const on=isDone(k),b=btn(txt==null||on?'✓':txt,()=>{flip(k);const y=scrollY;route();scrollTo(0,y);const n=document.querySelector(`[data-k="${k}"]`);if(n)n.focus({preventScroll:true})},cls+(on?' on':''));
b.dataset.k=k;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label','Пройдено: '+name);b.title=on?'Снять отметку':'Отметить пройденным';return b}
const pick=(b,k,name)=>$('div',{class:'pick'},b,tickBox(k,name));

// Кнопка на странице кейса, схемы, станции: страница не перерисовывается, чтобы не сбить ролик
const drawMarks=()=>document.querySelectorAll('.mark').forEach(b=>b.draw());
function markBtn(k){const b=btn('',()=>{flip(k);b.draw()},'mark');b.draw=()=>{const on=isDone(k);b.textContent=on?'✓ Пройдено':'Отметить пройденным';b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};b.draw();return $('div',{class:'row'},b)}
