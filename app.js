(()=>{
const $=q=>document.querySelector(q),app=$('#app'),modal=$('#modal'),storageKey='perekrestok.v01';
let db={ok:false,s:null,history:[],large:false},page='home',tab=0,record=null,locked=false;
try{let raw=localStorage.getItem(storageKey);if(raw)db=JSON.parse(raw)}catch{locked=true}
let s=db.s;if(s&&db.view==='game')page='game';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const symbols={
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 7-2.5 7-6 3 2.5-7z"/>',
 book:'<path d="M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2v14"/>',
 profile:'<circle cx="12" cy="8" r="3.5"/><path d="M4 21c0-8 16-8 16 0"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 0-1 1-1 2m0 2v1"/>',
 gate:'<path d="M4 20h16M6 20v-9a6 6 0 0 1 12 0v9M9 20v-9a3 3 0 0 1 6 0v9"/>',
 mirror:'<ellipse cx="12" cy="9.5" rx="6" ry="6.5"/><path d="M12 16v4.5a1 1 0 0 1-2 0v-4.8m.2-5.8 3.2-3.1"/>',
 tree:'<path d="M5 21c3-4 5-9 13-16m-7 9c-4-.5-5-3-4.5-6 3.5.5 5.2 2.2 4.5 6Zm2.7-3C15 7.4 17.7 7 21 8c-1.6 3.4-4.4 4.2-7.3 3Z"/>',
 gem:'<path d="m6 17 2-9 4-4 4 4 2 9-6 4-6-4Zm2-9 4 3 4-3m-4 3v10"/>',
 paths:'<path d="M12 21v-6c0-4-7-4-7-9V4m7 11V4m0 11c0-4 7-4 7-9V4"/>',
 temple:'<path d="M4 9 12 4l8 5H4Zm2 11h12M8 11v6m4-6v6m4-6v6"/>',
 bridge:'<path d="M3 9h18M4 17v-6m16 6v-6M5 17a7 7 0 0 1 14 0M3 17h2m14 0h2"/>',
 key:'<circle cx="8" cy="8" r="4"/><path d="m11 11 9 9m-3-3 3-3m-6 0 2-2"/>'};
const atlasEngravings={
 gate:'<path d="M3 21h18M5 21v-9a7 7 0 0 1 14 0v9m-3 0v-9a4 4 0 0 0-8 0v9m4-13v13m-4-7 4 2 4-2M11 5l1-2 1 2"/>',
 mirror:'<ellipse cx="12" cy="12" rx="6.6" ry="8"/><path d="M7 6C4 6 4 3 8 4l4-2 4 2c4-1 4 2 1 2m-9 13c-2 1-2 3 0 3h8c2 0 2-2 0-3m-6-5 4-5"/>',
 tree:'<path d="M3 21c6-4 5-9 6-14l-4-3m4 8c0-3 3-5 6-6l3-3m-1 18c-2-2-3-7 0-10l4-2m-8 12c-1-3-1-5 1-7m-6 7 2-2"/>',
 gem:'<path d="M3 21h18m-15-1v-3h12v3M5 14V9a7 7 0 0 1 14 0v5m-7-8 3 5-3 4-3-4 3-5Z"/>',
 paths:'<path d="M12 14V7l-4-2m4 4 4-4M7 9 5 7l2-4 5-1 5 1 2 4-2 2m-5 5c-1 3-6 3-8 7m8-7v7m0-7c1 3 6 3 8 7"/>',
 temple:'<circle cx="12" cy="10" r="7"/><ellipse cx="12" cy="10" rx="3" ry="7" transform="rotate(35 12 10)"/><path d="M5 10h14m-7 7v4m-5 0h10"/>',
 bridge:'<path d="M3 11q9-6 18 0M3 14q9-6 18 0m-16-1v7m14-7v7M6 20a6 6 0 0 1 12 0m-8-7-1 2m6-2 1 2"/>'};
function icon(n,size=22,paths=symbols){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+paths[n]+'</svg>'}
function btn(label,action,cl='btn',extra=''){return '<button type="button" class="'+cl+'" data-act="'+action+'" '+extra+'>'+label+'</button>'}
document.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary)e.target.closest('button:not(:disabled)')?.classList.add('is-pressed')
},{passive:true});
for(const event of ['pointerup','pointercancel']){
 document.addEventListener(event,e=>{
  if(e.pointerType==='touch'&&e.isPrimary)document.querySelector('.is-pressed')?.classList.remove('is-pressed')
 },{capture:true,passive:true})
}
function toast(t){$('#notice').textContent=t;$('#notice').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#notice').classList.remove('visible'),3500)}
function save(){if(s)s.updated=new Date().toISOString();db.s=s;try{if(locked)throw Error();localStorage.setItem(storageKey,JSON.stringify(db));$('#saveError')?.remove()}catch{if(!$('#saveError'))document.body.insertAdjacentHTML('afterbegin','<aside id="saveError">Сохранение недоступно. Проверь свободное место и настройки браузера.</aside>')}}
function go(p){modal.close();page=p;db.view=p;if(s)save();render();scrollTo(0,0)}
function pop(title,body,primary,{scrollBody=false}={}){
 modal.classList.toggle('consent-dialog',scrollBody);
 modal.setAttribute('aria-labelledby','dialog-title');
 modal.innerHTML='<div class="dialoghead"><h2 id="dialog-title">'+title+'</h2>'+btn('×','close','close','aria-label="Закрыть"')+'</div>'+
  (scrollBody?'<div class="dialog-scroll" tabindex="0">'+body+'</div>':body)+
  '<div class="dialog-primary">'+primary+'</div>';
 if(!modal.open)modal.showModal()
}
function nav(){
 const items=[['home','compass','Путешествие'],['rules','help','Правила'],['book','book','Книга путей'],['profile','profile','Профиль'],['rules','help','Как играть']];
 return '<div class="bar">'+btn('Распутье','home','brand')+'<details class="site-menu"><summary>Меню <span aria-hidden="true">⋯</span></summary><nav aria-label="Разделы игры">'+
  items.map(([action,mark,label])=>btn(icon(mark,17)+label,action,'navitem')).join('')+'</nav></details></div>'
}
function zoneArt(i, extra=''){
 return '<span class="atlas-illustration '+extra+'" data-art="'+i+'"><img class="atlas-art" src="art/place-'+i+'.webp" width="504" height="376" alt=""></span>'
}
function zoneMark(i,paths){
 return '<span class="zone-mark">'+icon(stages[i][5],19,paths)+'</span>'
}
function routeProgress(showNext=true){
 const keys=s?.keys??[];
 const next=showNext&&stages.find((_,i)=>!keys.includes(i));
 return '<div class="route-progress"><span class="counter">'+icon('key',17)+' '+keys.length+' / '+stages.length+' ключей</span>'+
  (next?'<span class="route-next">Дальше: '+esc(next[0])+'</span>':'')+'</div>'
}
function mapPanel(){
 const stops=stages.map((v,i)=>{
  const current=(s?.stage??0)===i;
  const state=(current?' active':'')+(s?.keys.includes(i)?' complete':'');
  const label='<span class="stop-caption"><small>'+roman[i]+'</small><span>'+v[0]+'</span></span>';
  return btn(zoneArt(i,'place-art')+zoneMark(i,atlasEngravings)+label,'stage:'+i,'stop'+state,'data-zone="'+i+'"'+(current?' aria-current="step"':''));
 }).join('');
 const trail='<svg class="vertical-trail" viewBox="0 0 100 700" preserveAspectRatio="none" aria-hidden="true"><path d="M47 0Q35 18 50 50T50 150T50 250T50 350T50 450T50 550T50 650Q45 682 55 700" vector-effect="non-scaling-stroke"/></svg>';
 return '<section class="atlas" aria-labelledby="map-title"><div class="maphead"><h2 id="map-title">Карта путешествия</h2>'+routeProgress()+'</div><div class="route">'+trail+stops+'</div></section>'
}
function home(){
 const start=s?'Продолжить: '+(s.phase==='prep'?'Подготовка':stages[s.stage][0]):'Разобрать свой вопрос';
 const restart=s?btn('Начать новый вопрос','newquestion','btn ghost'):'';
 return '<section class="hero"><div class="label">Игра о жизненном выборе</div><h1>Распутье</h1><p class="subtitle">Семь ключей выбора</p>'+
  '<p class="intro">Возьми вопрос из жизни, сравни три способа поступить и наметь ближайший шаг.</p><div class="actions">'+btn(esc(start),'start','btn primary')+restart+'</div>'+
  '<p class="resumequery">30–60 минут · Можно сделать паузу и вернуться позже</p>'+
  (s?.query?'<p class="saved-query">Твой вопрос: '+esc(s.query)+'</p>':'')+'</section>'+mapPanel()
}
function beforeJourney(){
 pop('Перед путешествием','<div class="before-journey">'+
  '<section><h3>Индивидуальная игра · 18+</h3><p>Ты самостоятельно определяешь смысл ответов и выбираешь следующий шаг.</p></section>'+
  '<section><h3>Важные предупреждения</h3><p>Авторская методика не валидирована. Игра не заменяет профессиональную помощь.</p><p>При угрозе безопасности не откладывай необходимые действия.</p></section>'+
  '<section><h3>Хранение ответов</h3><p>Ответы сохраняются в этом браузере на этом устройстве. На общем устройстве их могут прочитать другие люди.</p><p>Чтобы перейти дальше, ответь на вопрос. Можно сохранить путь и вернуться позже.</p></section>'+
  '</div>',btn('Мне есть 18 лет. Начать','consent','btn primary'),{scrollBody:true})
}
function rules(){pop('Правила путешествия','<p>Выбери жизненный вопрос и исследуй его в семи локациях. Ключ отмечает пройденный этап. Победителей и проигравших здесь нет.</p><h3>Карты и события</h3><p>За базовую сессию открываются 12 основных карт и два события — после Леса теней и Перекрёстка путей. Карты можно бесплатно менять. Для перехода дальше нужен ответ. До исчерпания колоды карты не повторяются.</p><h3>Выбор пути</h3><p>Сравни три альтернативы по собственным критериям и рискам. Итог и следующий шаг определяешь ты. Можно сделать паузу или завершить сессию досрочно.</p>',btn('Понятно','close','btn primary'))}
function nameAlt(i){return s.alternatives[i].name||'Путь '+(i+1)}
function get(path){return path.split('.').reduce((v,k)=>v?.[k],s)}
function field(label,path,type='textarea',ph='',hint=''){let v=esc(get(path));let attr=' data-field="'+path+'" placeholder="'+esc(ph)+'"'+(hint?' aria-describedby="'+path+'-hint"':'');return '<label class="field"><span>'+esc(label)+'</span>'+(type==='textarea'?'<textarea rows="2"'+attr+'>'+v+'</textarea>':'<input type="'+type+'"'+attr+' value="'+v+'">')+(hint?'<small id="'+path+'-hint" class="field-hint">'+esc(hint)+'</small>':'')+'</label>'}
function select(label,path,options){let v=get(path);return '<label class="field"><span>'+esc(label)+'</span><select data-field="'+path+'">'+options.map(([k,t])=>'<option value="'+esc(k)+'" '+(String(v??'')===String(k)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'}
function scaleForms(key){return scales.map((v,i)=>select(scaleLabel(i)+(key==='after'&&s.before[i]!==undefined&&s.before[i]!==''?' · до игры: '+s.before[i]:''),key+'.'+i,[['','Выбери оценку'],...Array.from({length:11},(_,n)=>[n,n])])).join('')}
const topicNames=['Отношения','Карьера','Деньги','Семья','Переезд','Саморазвитие','Свой запрос'];
function example(){return topicExamples[s.topic]||topicExamples['Свой запрос']}
function requestLine(){return s.query.trim()?'<div class="requestline"><small>Ты ищешь ответ на вопрос</small><strong>«'+esc(s.query)+'»</strong></div>':s.topic?'<div class="requestline"><small>Тема твоего решения</small><strong>'+esc(s.topic)+'</strong></div>':'<p class="hint">Подумай об одном решении из жизни. Если захочешь, запиши его в рабочей тетради.</p>'}
function priorAnswer(stage,scope){
 const rows=s.draws.map((r,i)=>({r,i})).reverse();
 for(const {r,i} of rows){
  if(i===s.current&&scope==='card'||r.status!=='done'||r.stage>stage)continue;
  const lines=Object.entries(r.a).filter(([,v])=>v.trim()).map(([k,v])=>k==='text'?v:nameAlt(Number(k))+' — '+v);
  if(lines.length)return {label:byId[r.id].question,value:lines.join(' • ')};
 }
 return null
}
function contextGuide(stage,scope){
 const prev=priorAnswer(stage,scope);
 const anchors=[[],[],[['Твой приоритет',s.notes.s1f3],['Твоё предположение',s.notes.s1f1]],[['Препятствие из твоей записи',s.notes.s2f0]],[['Доступный ресурс',s.notes.s3f0],['Препятствие',s.notes.s2f0]],[['Твои варианты',s.alternatives.map(a=>a.name).filter(Boolean).join(' · ')]],[['Важные для тебя критерии',s.criteria.map(c=>c.name).filter(Boolean).join(' · ')]]];
 const anchor=anchors[stage]?.find(([,v])=>v?.trim());
 const row=(l,v)=>'<div class="memory"><small>'+esc(l)+'</small><span>'+esc(v)+'</span></div>';
 return requestLine()+(anchor?row(...anchor):'')+(prev?'<details class="earlier"><summary>Посмотреть предыдущий ответ</summary>'+row(prev.label,prev.value)+'</details>':s.desired.trim()?row('Что ты хочешь получить в итоге',s.desired):'')
}
function opening(c){const [code,index]=c.id.split('-');return openings[code][Number(index)-1]}
function scaleLabel(i){return ['Насколько ясно, какой выбор предстоит?','Насколько понятно, на что можно опереться?','Насколько ты готов сделать следующий шаг?','Сколько ещё остаётся неизвестного?'][i]}
function prep(){return '<div class="label">ПОДГОТОВКА</div><h1>С чего начинается путь?</h1>'+select('Тема путешествия','topic',[['','Выбери тему'],...topicNames.map(t=>[t,t])])+field('Твой запрос','query','textarea','Какой вопрос сейчас требует решения?','Пример: «Стоит ли менять работу или попробовать договориться о новых условиях?»')+field('Что ты хочешь понять к концу игры?','desired','textarea','Например: понять, с каким условием я готов согласиться.')+'<h3>Состояние до путешествия</h3><p>0 означает «совсем нет», 10 — «максимально». В последнем вопросе 10 означает, что неизвестного ещё много.</p><div class="grid2">'+scaleForms('before')+'</div>'+btn('Войти во Врата вопроса','begin','btn primary')}
function journeyTools(){
 return '<div class="toolrow"><div class="actions">'+btn(icon('book',17)+'Рабочая тетрадь','notebook','btn mini')+
  btn('Сохранить и выйти','pause','btn mini')+'</div><div class="journey-exit">'+btn('Завершить досрочно','stop','textbtn')+'</div></div>'
}
function cardCaption(opened=false,openedLabel='Ответь на вопрос'){
 return '<h1 class="card-caption" data-open-label="'+esc(openedLabel)+'">'+(opened?esc(openedLabel):'Открой карту')+'</h1>'
}
function cardBack(action,opened=false){
 const route='<svg class="card-back-route" viewBox="0 0 240 155" aria-hidden="true" fill="none">'+
  '<path class="back-frame" d="M9 10h222v135H9z"/>'+
  '<path class="back-trail" d="M35 119c20-5 34 8 52-5 16-12 11-27 31-37 18-9 28-37 62-42m-62 42c27-15 52 15 83-6m-83 6c27-3 17 26 65 34"/>'+
  '<circle cx="35" cy="119" r="4"/><circle cx="118" cy="77" r="5"/><circle cx="180" cy="35" r="4"/><circle cx="201" cy="71" r="4"/><circle cx="183" cy="111" r="4"/></svg>';
 return btn(route+'<span class="card-open-label">Открыть карту</span>',action,'card-face card-back',
  opened?'inert aria-hidden="true"':'')
}
function location(){
 const st=stages[s.stage];
 return cardCaption()+'<div class="card-stage"><div class="card-turn">'+cardBack('draw')+'</div></div>'+
  '<p>'+bridges[s.stage]+'</p><p class="muted">Карта '+(s.count+1)+' из '+st[3]+' · Ключ «'+st[1]+'»</p>'+contextGuide(s.stage,'location')
}
function cardView(){
 const r=s.draws[s.current], c=byId[r.id], evt=c.type==='event'||r.id.startsWith('EVT');
 const extra={'EVT-005':'ресурса','EVT-002':'отражения'}[r.id];
 const task=extra?'После ответа нажми «Получить карту '+extra+'». Игра выдаст её автоматически.':c.task;
 const prompt=evt?'Посмотри на свой запрос под другим углом':r.id.startsWith('CON')?'Примени вопрос отдельно к каждому пути':'Подумай о своей ситуации и ответь';
 const p='draws.'+s.current+'.a.';
 const fields=r.id.startsWith('CON')?s.alternatives.map((a,i)=>field('Если выбрать «'+nameAlt(i)+'»',p+i)).join(''):field('Твой ответ',p+'text');
 const followup=r.id==='EVT-010'?field('Уточнённый запрос','query'):
  ['EVT-003','EVT-006'].includes(r.id)?btn('Открыть предыдущие записи','notebook','btn mini'):
  evt&&['EVT-001','EVT-007','EVT-008'].includes(r.id)?'<p class="muted">Задание останется доступным в карте выбора.</p>':'';
 return `<section class="card-play" data-zone="${r.stage}"${r.opened?' data-open=""':''}>
  ${cardCaption(r.opened,r.id.startsWith('CON')?'Ответь за каждый путь':'Ответь на вопрос')}
  <div class="card-stage">
   <div class="card-turn">
    ${cardBack('reveal',r.opened)}
    <div class="card-face card-front"${r.opened?'':' inert aria-hidden="true"'}>
     ${zoneMark(r.stage)}
     ${zoneArt(r.stage)}
     <p class="card-title">${esc(c.title)}</p>
    </div>
   </div>
  </div>
  <div class="card-response" id="card-response"${r.opened?'':' hidden'}>
   <h2 class="card-question" id="card-question" tabindex="-1">${esc(c.question)}</h2>
   ${fields}
   <p class="card-instruction">${esc(prompt)}<br>${esc(task)}</p>
   <details class="answerhelp"><summary>Как начать ответ?</summary><p>«${esc(opening(c))}»</p></details>
   ${contextGuide(r.stage,'card')}
   ${followup}
   <div class="actions">${btn(extra?'Получить карту '+extra:'Продолжить','done','btn primary')}${btn('Заменить','replace','btn ghost')}</div>
  </div>
 </section>`
}
function revealCard(){
 const r=s.draws[s.current];
 if(s.phase!=='card'||!r||r.opened)return;
 r.opened=true;
 save();
 const play=$('.card-play');
 play.classList.add('opening');
 play.dataset.open='';
 const back=play.querySelector('.card-back');
 back.inert=true;
 back.setAttribute('aria-hidden','true');
 const finish=()=>{
  if(!play.isConnected)return;
  play.classList.remove('opening');
  const caption=play.querySelector('.card-caption');
  caption.textContent=caption.dataset.openLabel;
  const front=play.querySelector('.card-front');
  front.inert=false;
  front.removeAttribute('aria-hidden');
  play.querySelector('.card-response').hidden=false;
  if(!modal.open&&!$('#header').contains(document.activeElement)){
   const question=play.querySelector('#card-question');
   question.focus({preventScroll:true});
   question.scrollIntoView({block:'nearest'})
  }
 };
 const animations=play.querySelector('.card-stage').getAnimations();
 if(animations.length)Promise.allSettled(animations.map(animation=>animation.finished)).then(finish);
 else finish()
}
function effectList(){return [...new Set(s.effects)].map(id=>'<p class="hint"><strong>'+esc(byId[id].title)+'</strong> · '+esc(byId[id].task)+'</p>').join('')}
function alts(){let i=tab;return effectList()+'<p>Назови три разных действия, которые возможны в твоей ситуации. Заполни вкладки по очереди. Если третьего варианта пока нет, укажи, что можно выяснить перед выбором.</p><div class="tabs">'+s.alternatives.map((a,i)=>btn('Путь '+(i+1),'alt:'+i,'btn '+(tab===i?'gold':'mini'))).join('')+'</div>'+field('Как ты можешь поступить?','alternatives.'+i+'.name','text','Начни с действия: попробовать, оставить, обсудить…')+'<div class="grid2">'+altFields.map((v,n)=>field(pathQuestions[n],'alternatives.'+i+'.f'+n)).join('')+'</div>'+field('При каком условии ты откажешься от этого пути, даже если у него много плюсов?','alternatives.'+i+'.veto')+field('Если пока всё оставить как есть, что изменится со временем?','notes.inaction')+criteria()}
const reflections={
 'Карьера':['В договоре указан график до 19:00.','Мне кажется, что придётся часто задерживаться.','Я тревожусь, когда думаю о позднем возвращении.','Хочу проводить вечера с семьёй.'],
 'Отношения':['Вчера мы обсудили совместную жизнь.','Я думаю, что партнёр уже готов к переезду.','Я радуюсь и немного волнуюсь.','Хочу сохранить возможность побыть наедине с собой.'],
 'Деньги':['Я записал цену и свои расходы за месяц.','Мне кажется, позже покупка подорожает.','Меня тревожит размер траты.','Хочу сохранить запас на обычные расходы.'],
 'Семья':['Мы обсудили, кто может помогать по выходным.','Мне кажется, вся нагрузка останется на мне.','Я чувствую усталость.','Мне важно иметь время на отдых.'],
 'Переезд':['Я посмотрел квартиру и узнал стоимость аренды.','Думаю, что дорога станет короче.','Меня радует мысль о новом месте.','Хочу сохранить привычный бюджет.'],
 'Саморазвитие':['В расписании курса два занятия в неделю.','Мне кажется, что я успею выполнять задания.','Я чувствую интерес и волнение.','Мне важно сохранить время на отдых.'],
 'Свой запрос':['Я уже обсудил один из вариантов.','Я предполагаю, что смогу попробовать его на неделю.','Когда представляю этот шаг, чувствую интерес.','Мне важно сохранить свободу передумать.']
};
function reflection(){
 const i=s.reflectionStep??0;
 const q=['Что ты уже точно знаешь по своему вопросу?','Что ты пока только предполагаешь?','Что ты чувствуешь, когда думаешь об этом выборе?','Что для тебя важно сохранить при любом решении?'];
 const help=['Вспомни один случай, разговор или условие, которое можно проверить.','Запиши одну мысль, которую ещё предстоит проверить.','Можно назвать одно чувство и то, что его вызывает.','Представь, что решение уже принято. Что ты хотел бы оставить в своей жизни?'];
 const examples=reflections[s.topic]||reflections['Свой запрос'];
 return '<div class="label">ЗАЛ ОТРАЖЕНИЙ · '+(i+1)+' ИЗ 4</div>'+requestLine()+'<h2>'+q[i]+'</h2><p>'+help[i]+'</p><details><summary>Пример ответа</summary><p>'+esc(examples[i])+'</p></details>'+field('Твоя запись','notes.s1f'+i)+'<div class="actions">'+(i?btn('Назад','reflect:'+ (i-1),'btn ghost'):'')+(i<3?btn('Дальше','reflect:'+(i+1),'btn primary'):btn('Получить ключ «Истина»','award','btn primary'))+'</div>'
}
function pathStatus(i,active){
 if(i===active)return 'В процессе';
 const path=s.alternatives[i];
 const answers=[...pathQuestions.map((_,n)=>path['f'+n]),path.veto];
 if(path.name?.trim()&&answers.every(answer=>answer?.trim()))return 'Готов';
 return answers.some(answer=>answer?.trim())?'В процессе':'Не начат'
}
function pathBranches(content,active=-1,inputs=false){
 const fork='<svg class="fork-horizontal" viewBox="0 0 300 58" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0c0 25-97 13-100 55M150 0v55m0-55c0 25 97 13 100 55" vector-effect="non-scaling-stroke"/></svg>';
 const vertical='<svg class="fork-vertical" viewBox="0 0 36 300" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0c0 31 16 34 32 50M3 0v111c0 25 15 36 32 39M3 0v208c0 28 16 38 32 42" vector-effect="non-scaling-stroke"/></svg>';
 return '<div class="path-fork'+(inputs?' path-fork-inputs':'')+'">'+fork+vertical+
  '<ol class="path-branches" aria-label="Три пути">'+s.alternatives.map((_,i)=>'<li class="path-branch" data-branch="'+i+'"'+(active===i?' aria-current="step"':'')+'>'+content(i)+
   '<span class="path-status">'+pathStatus(i,active)+'</span></li>').join('')+'</ol></div>'
}
function pathWizard(){
 const step=s.pathStep??0;
 if(step===0)return '<h2>Какие варианты ты видишь?</h2><p>Назови три способа поступить. Если один ещё неясен, запиши, что стоит выяснить перед решением.</p>'+pathBranches(i=>field('Путь '+(i+1),'alternatives.'+i+'.name','text','Что можно сделать?'),-1,true)+btn('Разобрать первый путь','pathstep:1','btn primary');
 if(step===4)return '<h2>Общие критерии для трёх путей</h2>'+pathBranches(i=>'<strong>'+esc(nameAlt(i))+'</strong>')+field('Если пока всё оставить как есть, что может измениться?','notes.inaction')+criteria()+'<div class="actions">'+btn('Назад','pathstep:3','btn ghost')+btn('Получить ключ «Свобода»','award','btn primary')+'</div>';
 const i=step-1, path='alternatives.'+i+'.';
 const next=['Перейти ко второму пути','Перейти к третьему пути','Перейти к общим критериям'][i];
 const questions=[['name','Как ты можешь поступить?'],...pathQuestions.map((q,n)=>['f'+n,q]),['veto','При каком условии ты откажешься от этого пути?']];
 const j=s.pathQuestion??0;
 const [key,label]=questions[j];
 return pathBranches(i=>'<strong>'+esc(nameAlt(i))+'</strong>',i)+'<div class="label">ПУТЬ '+step+' ИЗ 3 · ВОПРОС '+(j+1)+' ИЗ '+questions.length+'</div><h2>'+esc(nameAlt(i))+'</h2>'+field(label,path+key,key==='name'?'text':'textarea')+'<div class="actions">'+btn(j===8?next:'Следующий вопрос',j===8?'pathnext:'+step:'pathquestion:'+(j+1),'btn primary')+btn('Назад',j?'pathquestion:'+(j-1):'pathstep:'+(step-1),'btn ghost')+'</div>'

}
function criteria(){return '<h3>Что для тебя важно при выборе?</h3><p>По каким признакам ты поймёшь, что вариант тебе подходит? Выбери 3–5 признаков, общих для всех путей. Каждый такой признак — критерий.</p><p class="hint">Пример: «'+esc(example()[2])+'» Критерием может стать «'+esc(example()[1])+'». Если он решающий, поставь ему вес 5. Если он мало влияет на выбор — 1.</p>'+(s.notes.s1f3?'<p>Ранее ты указал, что важно: «'+esc(s.notes.s1f3)+'». Какой критерий поможет это учесть?</p>':'')+s.criteria.map((c,i)=>'<div class="crit">'+field('Критерий '+(i+1),'criteria.'+i+'.name','text')+select('Вес','criteria.'+i+'.weight',[1,2,3,4,5].map(n=>[n,n]))+(s.criteria.length>3?btn('Убрать','rmcrit:'+i,'textbtn'):'')+'</div>').join('')+(s.criteria.length<5?btn('Добавить критерий','addcrit','btn mini'):'')}
function consequences(i){const rows=s.draws.filter(r=>r.id.startsWith('CON')&&r.status==='done'&&r.a[i]?.trim());return rows.length?'<details><summary>Что ты ожидаешь от этого пути</summary>'+rows.map(r=>'<div class="memory"><small>'+esc(byId[r.id].question)+'</small><span>'+esc(r.a[i])+'</span></div>').join('')+'</details>':''}
function compare(){return effectList()+overview()+'<p>Теперь оцени каждый путь по тем же признакам. Вес показывает, насколько признак важен лично тебе. Оценка показывает, насколько конкретный путь тебе подходит: 1 — совсем не подходит, 3 — частично, 5 — полностью. Так, при весе 5 неудобному варианту можно дать оценку 1. Итог появится после заполнения всех критериев и оценок пути.</p>'+s.alternatives.map((a,i)=>'<section class="subpanel"><h3>'+esc(nameAlt(i))+'</h3>'+field('Условие отказа от этого пути','alternatives.'+i+'.veto')+consequences(i)+altFields.map((f,k)=>a['f'+k]?'<p><strong>'+f+'</strong> · '+esc(a['f'+k])+'</p>':'').join('')+s.criteria.map((c,k)=>select((c.name||'Критерий '+(k+1))+' · вес '+c.weight,'criteria.'+k+'.rates.'+i,[['','Выбери оценку'],...[1,2,3,4,5].map(n=>[n,n])])).join('')+'<p>Взвешенное среднее <b data-score="'+i+'">'+scoreText(i)+'</b></p>'+'</section>').join('')+'<p class="hint">Неприемлемый риск сохраняет значение при любом балле. Решение остаётся за тобой.</p>'}
function vetoText(veto){return veto?.trim()?'Неприемлемый риск · '+veto:'Неприемлемый риск не указан'}
function overview(){return '<section class="overview"><h3>Три пути рядом</h3>'+s.alternatives.map((a,i)=>'<div><strong>'+esc(nameAlt(i))+'</strong><b data-score="'+i+'">'+scoreText(i)+'</b><small data-veto="'+i+'">'+esc(vetoText(a.veto))+'</small></div>').join('')+'</section>'}
function scoreText(i){return score(s,i)?.toLocaleString('ru',{maximumFractionDigits:2})??'—'}
function work(){let k=s.stage;if(k===1)return reflection();if(k===4)return '<div class="label">ПЕРЕКРЁСТОК ПУТЕЙ</div>'+requestLine()+effectList()+pathWizard();return '<div class="label">РАБОЧАЯ ТЕТРАДЬ</div><h1>'+(['Твой вопрос','Что видно в отражении?','Тени на пути','Твои ресурсы','Карта выбора','Сравнение путей'][k])+'</h1>'+contextGuide(k,'work')+'<p>'+['Используй ответ на карту, чтобы уточнить вопрос. Если он уже точен, оставь его как есть.','Собери наблюдения по отдельности. Запиши то, что знаешь сейчас.','Выбери из своих записей препятствие, с которым хочешь разобраться дальше.','Запиши, что уже есть для работы с препятствием и что предстоит найти.','Теперь преврати идеи с карт в конкретные варианты.','Сопоставь последствия, которые ты описал для каждого пути.'][k]+'</p>'+(k===4?alts():k===5?compare():notes[k].map((v,n)=>field(noteQuestions[k][n],k===0?'query':'notes.s'+k+'f'+n)).join(''))+btn('Получить ключ «'+stages[k][1]+'»','award','btn primary')}
function endingUsesPath(outcome){return outcome===ends[0]||outcome===ends[1]}
function endingPathChoices(){
 const label=s.ending===ends[1]?'Какой путь ты хочешь исследовать?':'Выбранный путь';
 return `<fieldset class="path-choice"><legend>${label}</legend>${s.alternatives.map((a,i)=>`
  <label><input type="radio" name="ending-path" data-field="endingPath" value="${i}" required${String(s.endingPath)===String(i)?' checked':''}>
  <span>${esc(nameAlt(i))}</span></label>`).join('')}</fieldset>`
}
function copyStepButton(text){
 return btn('Скопировать шаг','copystep','btn mini',text?.trim()?'':'disabled')
}
async function copyStep(){
 const text=page==='record'?db.history.find(h=>h.id===record)?.nextAction:s?.nextAction;
 if(!text?.trim())return;
 try{
  await navigator.clipboard.writeText(text);
  toast('Шаг скопирован')
 }catch{
  toast('Не удалось скопировать. Выдели текст шага и скопируй вручную.')
 }
}
function ending(){
 return '<div class="label">ФИНАЛ ПУТЕШЕСТВИЯ</div><h1>Твоё решение</h1>'+contextGuide(6,'ending')+
  '<section class="journal-step"><h2>Мой ближайший шаг</h2>'+
  field('Какое одно действие ты сделаешь после игры?','nextAction','textarea','Например: задать один вопрос, проверить условие или назначить дату пересмотра.')+
  '<div class="actions">'+copyStepButton(s.nextAction)+'</div>'+field('Срок','deadline','date')+'</section>'+overview()+
  '<p>Если решение созрело, выбери путь. Если нужна информация — исследуй его. Если сейчас важно подождать — возьми паузу. Если в процессе появился другой главный вопрос — выбери новый перекрёсток.</p>'+
  select('Финал','ending',[['','Выбери финал'],...ends.map(t=>[t,t])])+(endingUsesPath(s.ending)?endingPathChoices():'')+
  btn('Получить ключ «Решение»','endkey','btn primary')
}
function game(){
 if(!s)return home();
 const {phase,stage}=s;
 const v=({prep,location,card:cardView,work,ending,after:()=>'<div class="label">СЕМЬ КЛЮЧЕЙ СОБРАНЫ</div><h1>Что изменилось?</h1>'+requestLine()+'<p>Повтори самооценку от 0 до 10. Обе оценки останутся в Книге путей.</p><div class="grid2">'+scaleForms('after')+'</div>'+btn('Сохранить в Книгу путей','finish','btn primary')})[phase]();
 const current=phase==='card'?s.draws[s.current].stage:stage;
 const progress=phase==='prep'?'':`<div class="sheethead">${routeProgress(false)}</div><div class="milestones" aria-hidden="true">${stages.map((_,i)=>'<i class="'+(s.keys.includes(i)?'earned ':i===stage?'current':'')+'"></i>').join('')}</div>`;
 const scene=phase==='prep'?zoneArt(7,'scene-strip'):'';
 return `<div class="gamewrap"><div class="crumb">${btn('Путешествие','home','textbtn')} <span> / ${phase==='prep'?'Подготовка':esc(stages[current][0])}</span></div><section class="sheet game-sheet" data-zone="${current}" data-phase="${phase}">${progress}${scene}${v}</section>${journeyTools()}</div>`
}
function notebook(){let body=select('Тема путешествия','topic',[['','Без темы'],...topicNames.map(t=>[t,t])])+field('Исходный запрос (текущая формулировка)','query')+field('Желаемый результат','desired')+'<details><summary>Состояние до путешествия</summary>'+scaleForms('before')+'</details>';for(let k=1;k<4;k++)if(s.stage>=k)body+='<details><summary>'+stages[k][0]+'</summary>'+notes[k].map((v,n)=>field(v,'notes.s'+k+'f'+n)).join('')+'</details>';body+=s.draws.map((r,j)=>{if(!['done','skipped'].includes(r.status))return '';let c=byId[r.id];return '<details><summary>'+esc(c.title)+(r.status==='skipped'?' · пропущена':'')+'</summary><p>'+esc(c.question)+'</p>'+(r.id.startsWith('CON')?s.alternatives.map((a,i)=>field(nameAlt(i),'draws.'+j+'.a.'+i)).join(''):field('Ответ','draws.'+j+'.a.text'))+'</details>'}).join('');if(s.stage>=4)body+='<details><summary>Три альтернативы и критерии</summary>'+alts()+'</details>';if(s.stage>=5)body+='<details><summary>Сравнение путей</summary>'+compare()+'</details>';pop('Рабочая тетрадь',body,btn('Вернуться в путешествие','close','btn primary'))}
const date=d=>new Date(d).toLocaleDateString('ru-RU');
function book(){return '<div class="pagehead"><div class="label">'+icon('book',18)+' ЛИЧНЫЕ ЗАПИСИ</div><h1>Книга путей</h1></div>'+(db.history.length?[...db.history].reverse().map(h=>'<article class="entry"><div class="label">'+date(h.finished)+' · '+(h.status==='finished'?'Завершено':'Остановлено')+'</div><h2>'+esc(h.query||h.topic||'Путешествие')+'</h2><p>'+esc(h.ending||'Досрочное завершение')+' · '+h.keys.length+' / 7 ключей</p>'+btn('Читать запись','record:'+h.id,'btn ghost')+'</article>').join(''):'<section class="empty">'+icon('book',44)+'<h2>Первая страница впереди</h2><p>Здесь сохранятся твои пути, решения и следующие шаги.</p>'+btn(s?'Продолжить путешествие':'Начать путешествие','start','btn primary')+'</section>')}
function detail(){
 const h=db.history.find(v=>v.id===record);
 if(!h)return book();
 const para=(k,v)=>v!==undefined&&v!==''?'<p><strong>'+esc(k)+'</strong> · '+esc(v)+'</p>':'';
 const paths=h.alternatives.map((a,i)=>{
  const result=score(h,i);
  return `<article class="journal-path" data-branch="${i}"><h3>${esc(a.name||'Путь '+(i+1))}</h3>
   ${para('Взвешенное среднее',result?.toFixed(2)||'—')}${para('Неприемлемые риски',a.veto)}
   <details><summary>Разбор пути</summary>${altFields.map((f,k)=>para(f,a['f'+k])).join('')}${h.criteria.map(c=>para((c.name||'Критерий')+' · вес '+c.weight,c.rates[i]||'—')).join('')}</details></article>`
 }).join('');
 const selectedPath=endingUsesPath(h.ending)?h.alternatives[h.endingPath]:null;
 const chosen=selectedPath?para(h.ending===ends[1]?'Путь для исследования':'Выбранный путь',selectedPath.name||'Путь '+(Number(h.endingPath)+1)):'';
 const step=h.nextAction?btn(h.actionDone?'✓ Шаг выполнен':'Отметить шаг выполненным','actiondone','btn mini'):'';
 const journalNotes='<h3>До и после</h3>'+scales.map((v,i)=>para(v,(h.before[i]??'—')+' → '+(h.after[i]??'—'))).join('')+'<h3>Записи путешествия</h3>'+h.draws.filter(r=>['done','skipped'].includes(r.status)).map(r=>'<details><summary>'+esc(byId[r.id].title)+(r.status==='skipped'?' · пропущена':'')+'</summary><p>'+esc(byId[r.id].question)+'</p>'+Object.entries(r.a).map(([k,v])=>para(k==='text'?'Ответ':h.alternatives[k]?.name||'Путь '+(Number(k)+1),v)).join('')+'</details>').join('')+notes.flatMap((g,k)=>g.map((v,n)=>para(v,h.notes['s'+k+'f'+n]))).join('')+para('Последствия бездействия',h.notes.inaction);
 return `<div class="gamewrap"><div class="crumb">${btn('Книга путей','book','textbtn')}</div><article class="sheet journal">
  <header class="journal-head"><div class="label">${icon('book',18)} Дневник путешествия</div>
   <h1>${esc(h.query||h.topic||'Путешествие')}</h1><span class="muted">${date(h.finished)} · ${h.keys.length} / 7 ключей</span></header>
  <section class="journal-step"><h2>Мой ближайший шаг</h2>${h.nextAction?'<p>'+esc(h.nextAction)+'</p>':'<p>Шаг пока не записан.</p>'}${para('Срок',h.deadline)}
   ${h.nextAction?'<div class="actions">'+copyStepButton(h.nextAction)+step+'</div>':''}</section>
  <section class="journal-section"><h2>Карта выбора</h2><div class="journal-paths">${paths}</div></section>
  <section class="journal-section"><h2>Выводы</h2><h3>${esc(h.ending||'Путь остановлен')}</h3>${para('Тема',h.topic)}${para('Желаемый результат',h.desired)}${chosen}</section>
   <section class="journal-section">${journalNotes}</section>${btn('Удалить запись','delete','textbtn danger')}</article></div>`
}
function profile(){return '<div class="gamewrap"><section class="sheet"><div class="label">'+icon('profile',16)+' ЛИЧНОЕ ПРОСТРАНСТВО</div><h1>Профиль</h1><h3>Твои путешествия</h3><p>Завершено · '+db.history.filter(h=>h.status==='finished').length+'<br>В процессе · '+(s?1:0)+'<br>Выполнено действий · '+db.history.filter(h=>h.actionDone).length+'</p><h3>Чтение</h3>'+btn(db.large?'Вернуть обычный текст':'Увеличить текст','large','btn mini')+'<h3>Конфиденциальность</h3><p>Ответы хранятся в этом браузере. На общем устройстве их может прочитать другой человек. При очистке данных браузера записи будут потеряны.</p>'+btn('Удалить все данные','wipe','textbtn danger')+'</section></div>'}
modal.addEventListener('close',()=>{if(page==='game')render()});
function validateAnswers(){
 const missing=[...app.querySelectorAll('.sheet [data-field]')].find(input=>!input.value.trim()||!input.validity.valid);
 if(!missing)return true;
 const label=missing.closest(missing.type==='radio'?'fieldset':'label');
 let message=label.querySelector('.fieldError');
 if(!message){message=document.createElement('small');message.className='fieldError';message.setAttribute('role','alert');label.append(message)}
 message.textContent=missing.type==='radio'?'Выбери путь, чтобы продолжить.':
  missing.tagName==='SELECT'?'Выбери значение, чтобы продолжить.':'Запиши ответ, чтобы продолжить.';
 missing.setAttribute('aria-invalid','true');missing.focus();return false
}
function render(){document.documentElement.classList.toggle('large',!!db.large);$('#header').innerHTML=nav();app.innerHTML=({home,game,book,profile,record:detail})[page]()}
function storeSession(status){
 s.status=status;
 s.finished=new Date().toISOString();
 db.history.push(s);
 const id=s.id;
 s=null;
 return id
}
function archive(status){record=storeSession(status);save();go('record')}
function accept(){if(!s){s=makeSession();tab=0}save();go('game')}
document.addEventListener('input',e=>{let path=e.target.dataset.field;if(!path||!s)return;if(e.target.value.trim()){
 const group=e.target.closest(e.target.type==='radio'?'fieldset':'label');
 group?.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
 group?.querySelector('.fieldError')?.remove()
}let a=path.split('.'),k=a.pop(),obj=a.reduce((o,p)=>o[p],s);obj[k]=e.target.value;
 if(path==='nextAction'){
  const copy=app.querySelector('[data-act="copystep"]');
  if(copy)copy.disabled=!s.nextAction.trim()
 }
 const veto=path.match(/^alternatives\.(\d+)\.veto$/);
 if(veto)document.querySelectorAll('[data-veto="'+veto[1]+'"]').forEach(el=>el.textContent=vetoText(e.target.value));
 save();document.querySelectorAll('[data-score]').forEach(el=>el.textContent=scoreText(Number(el.dataset.score)))});
document.addEventListener('change',e=>{if(e.target.dataset.field==='ending')render()});
document.addEventListener('keydown',e=>{
 const menu=$('.site-menu[open]');
 if(e.key==='Escape'&&menu&&!modal.open){
  menu.open=false;
  menu.querySelector('summary').focus();
  e.preventDefault()
 }
});
document.addEventListener('click',e=>{
 const menu=$('.site-menu[open]');
 if(menu&&!menu.contains(e.target))menu.open=false;
 if(menu&&e.target.closest('.site-menu nav button')){
  menu.open=false;
  menu.querySelector('summary').focus()
 }
 let b=e.target.closest('[data-act]');if(!b||b.disabled)return;let [a,val]=b.dataset.act.split(':');
 if(['home','book','profile'].includes(a))return go(a);if(a==='close')return modal.close();if(a==='rules')return rules();
 if(a==='start')return db.ok?accept():beforeJourney();
 if(a==='newquestion')return pop('Начать новый вопрос?','<p>Текущее путешествие завершится досрочно. Его ответы останутся в Книге путей, а новый вопрос начнётся с подготовки.</p>',
  '<div class="action-stack">'+btn('Продолжить текущее','start','btn primary')+btn('Начать новый вопрос','confirmnewquestion','btn ghost')+'</div>');
 if(a==='confirmnewquestion'&&s){storeSession('stopped');return accept()}
 if(a==='copystep')return copyStep();
 if(a==='consent'){db.ok=true;return accept()}
 if(a==='stage'){let k=Number(val),v=stages[k];return pop(v[0],'<div class="label">'+icon(v[5],24)+' ЛОКАЦИЯ '+roman[k]+'</div><p>'+v[4]+'</p><p>Ключ «'+v[1]+'» · '+v[3]+' '+(v[3]===1?'карта':'карты')+'</p>',btn(s?'Вернуться к текущему этапу':'Начать путешествие','start','btn primary'))}
 if(a==='record'){record=val;return go('record')}
 if(a==='large'){db.large=!db.large;save();return render()}
 if(a==='actiondone'){let h=db.history.find(h=>h.id===record);h.actionDone=!h.actionDone;save();return render()}
 if(['delete','wipe','stop'].includes(a)){
  if(a==='stop')return pop('Остановить путешествие?',
   '<p>Пауза сохраняет возможность продолжить. Досрочное завершение перенесёт записи в Книгу путей.</p>',
   '<div class="action-stack">'+btn('Сохранить и сделать паузу','pause','btn primary')+
   btn('Вернуться','close','textbtn')+'<div class="journey-exit">'+btn('Завершить досрочно','early','btn ghost')+'</div></div>');
  return pop(a==='wipe'?'Удалить все данные?':'Удалить запись?',
   '<p>Восстановить удалённые данные будет невозможно.</p>',
   '<div class="action-stack">'+btn('Удалить','confirm'+a,'btn primary')+btn('Вернуться','close','textbtn')+'</div>')
 }
 if(a==='pause')return go('home');if(a==='early')return archive('stopped');if(a==='confirmdelete'){db.history=db.history.filter(h=>h.id!==record);save();return go('book')}
 if(a==='confirmwipe'){s=null;db={ok:false,s:null,history:[],large:false};locked=false;localStorage.removeItem(storageKey);return go('home')}
 if(!s)return;
 const forward=['begin','done','award','endkey','finish','pathnext'].includes(a)
  ||a==='reflect'&&Number(val)>(s.reflectionStep??0)
  ||a==='pathstep'&&Number(val)>(s.pathStep??0)
  ||a==='pathquestion'&&Number(val)>(s.pathQuestion??0);
 if(forward&&!validateAnswers())return;
 if(a==='pathquestion'){s.pathQuestion=Number(val);save();render();scrollTo(0,0);return}
 if(a==='reflect'||a==='pathstep'||a==='pathnext'){
  if(a==='reflect')s.reflectionStep=Number(val);
  else if(a==='pathnext'){s.pathStep=Number(val)+1;s.pathQuestion=0}
  else {s.pathQuestion=Number(val)<(s.pathStep??0)?8:0;s.pathStep=Number(val)}
  save();render();scrollTo(0,0);return
 }
 if(a==='notebook')return notebook();
 if(a==='draw'&&s.phase==='location'){
  mainDraw(s);
  render();
  return revealCard()
 }
 if(a==='reveal')return revealCard();
 if(a==='begin'){s.phase='location'}
 else if(a==='replace')replace(s);else if(a==='done')finishCard(s);
 else if(a==='award'||a==='endkey'){if(a==='endkey'&&!s.ending)return toast('Выбери один из четырёх финалов');if(a==='endkey'&&endingUsesPath(s.ending)&&!s.alternatives[s.endingPath])return toast('Укажи выбранный путь');if(a==='endkey'&&(!s.nextAction.trim()||!s.deadline))return toast('Укажи следующий шаг и срок');let key=stages[s.stage][1];award(s);toast('Получен ключ «'+key+'»')}
 else if(a==='alt'||a==='addcrit'||a==='rmcrit'){if(a==='alt')tab=Number(val);if(a==='addcrit'&&s.criteria.length<5)s.criteria.push({name:'',weight:'1',rates:{}});if(a==='rmcrit'&&s.criteria.length>3)s.criteria.splice(Number(val),1);save();if(modal.open){notebook();let ds=modal.querySelectorAll('details');[...ds].find(d=>d.querySelector('summary').textContent==='Три альтернативы и критерии').open=true;return}render();return}
 else if(a==='finish')return archive('finished');else return;save();render();scrollTo(0,0)
});
fetch('cards.json').then(r=>r.json()).then(data=>{deck=data.cards;byId=Object.fromEntries(deck.map(c=>[c.id,c]));render();if(locked)save()}).catch(()=>{app.textContent='Не удалось загрузить колоду. Обнови страницу.'})
})();
