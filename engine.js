const stages=[
 ['Врата вопроса','Запрос','REQ',1,'Сформулируй вопрос, с которым входишь в путешествие.','gate'],
 ['Зал отражений','Истина','REF',2,'Отдели факты от предположений и прислушайся к эмоциям.','mirror'],
 ['Лес теней','Осознание','SHD',2,'Рассмотри барьеры, которые влияют на выбор.','tree'],
 ['Хранилище ресурсов','Возможности','RES',2,'Узнай, на что ты можешь опереться.','gem'],
 ['Перекрёсток путей','Свобода','PTH',2,'Сформируй три альтернативы и свои критерии выбора.','paths'],
 ['Храм времени','Мудрость','CON',2,'Посмотри на последствия каждого из трёх путей.','temple'],
 ['Мост решения','Решение','ACT',1,'Определи следующий шаг и срок.','bridge']
];
const ends=['Путь выбран','Путь исследуется','Осознанная пауза','Новый перекрёсток'];
const scales=['Ясность','Понимание ресурсов','Готовность действовать','Неопределённость'];
const altFields=['Выгоды','Потери','Риски','Ресурсы','Ценности','Обратимость','Неизвестное'];
const notes=[['Конкретный запрос'],['Факты','Предположения','Эмоции','Приоритеты'],['Барьеры'],['Доступные ресурсы','Недостающие ресурсы']];
const roman=['I','II','III','IV','V','VI','VII'];
const makeSession=()=>({id:crypto.randomUUID(),version:'1.0',status:'active',created:new Date().toISOString(),phase:'prep',stage:0,topic:'',query:'',desired:'',before:{},after:{},queues:{},draws:[],current:null,count:0,keys:[],alternatives:[{},{},{}],criteria:Array.from({length:3},()=>({name:'',weight:'1',rates:{}})),notes:{},ending:'',nextAction:'',deadline:'',actionDone:false,endingPath:'',effects:[]});
let deck=[],byId={};
function draw(s,code,kind,stage=s.stage){let q=s.queues[code];if(!q?.length){q=deck.filter(c=>c.id.startsWith(code+'-')).map(c=>c.id);for(let i=q.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}s.queues[code]=q}const r={id:q.pop(),kind,stage,status:'open',a:{},opened:false};s.draws.push(r);s.current=s.draws.length-1;s.phase='card';return r}
function nextStage(s){s.stage++;s.count=0;s.phase='location';s.current=null}
function mainDraw(s){draw(s,stages[s.stage][2],'main')}
function award(s){if(!s.keys.includes(s.stage))s.keys.push(s.stage);if([2,4].includes(s.stage))draw(s,'EVT','event');else if(s.stage===6)s.phase='after';else nextStage(s)}
function resume(s,ret){s.phase=ret.phase;s.current=ret.current}
function finishCard(s){const r=s.draws[s.current];
 const fields=r.id.startsWith('CON')?['0','1','2']:['text'];
 if(!fields.every(key=>String(r.a[key]??'').trim()))return;
 r.status='done';if(r.id.startsWith('EVT')){if(['EVT-002','EVT-005'].includes(r.id)){const k=r.id==='EVT-002'?1:3;const b=draw(s,stages[k][2],'effect',k);b.eventIndex=s.draws.indexOf(r);return}if(['EVT-001','EVT-007','EVT-008'].includes(r.id))s.effects.push(r.id)}
 if(r.kind==='effect'){exitEvent(s,s.draws[r.eventIndex]);return}
 if(['event','perspective'].includes(r.kind)){exitEvent(s,r);return}
 if(r.kind!=='main'){resume(s,r.ret);return}
 s.count++;s.current=null;if(s.count<stages[s.stage][3])s.phase='location';else s.phase=s.stage===6?'ending':'work'}
function exitEvent(s,r){if(r.kind==='perspective')resume(s,r.ret);else nextStage(s)}
function replace(s){let r=s.draws[s.current];r.status='replaced';let n=draw(s,r.id.split('-')[0],r.kind,r.stage);n.ret=r.ret;n.eventIndex=r.eventIndex}
function score(s,i){let n=0,d=0;for(let c of s.criteria){if(!c.name.trim()||!Number(c.rates[i])||!Number(c.weight))return null;n+=Number(c.rates[i])*Number(c.weight);d+=Number(c.weight)}return n/d}
