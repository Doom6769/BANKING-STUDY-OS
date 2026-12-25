import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const KEY='bso_data_v2';
const CONTENT_KEY='bso_content_v1';
const FEED_URL='https://raw.githubusercontent.com/Doom6769/BANKING-STUDY-OS/main/content/daily.json';
const LEVELS=['Beginner','Easy','Moderate','Exam','Advanced'];
let content={daily:[],subjects:[],practice:[],pyq:[],lessons:[],currentAffairs:[]};
let state=loadState();
let currentQuestions=[],currentIndex=0,score=0,answered=false,selectedDailyDay=null;

function loadState(){
  try{
    return JSON.parse(localStorage.getItem(KEY))||{
      completed:[],answers:{},mastery:{},lastUpdate:null,
      startDate:localDate(),content:null
    };
  }catch{
    return {completed:[],answers:{},mastery:{},lastUpdate:null,startDate:localDate(),content:null};
  }
}
function saveState(){localStorage.setItem(KEY,JSON.stringify(state))}
function saveContent(){localStorage.setItem(CONTENT_KEY,JSON.stringify(content))}
function localDate(d=new Date()){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function dayNumber(){
  const a=new Date(state.startDate+'T00:00:00');
  const b=new Date(localDate()+'T00:00:00');
  return Math.max(1,Math.floor((b-a)/86400000)+1);
}
function esc(s=''){
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function toast(s){
  const el=document.querySelector('#toast');
  el.textContent=s;el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'),2500);
}
function mergeArray(a=[],b=[]){
  const m=new Map(a.map(x=>[x.id,x]));
  b.forEach(x=>{if(x&&x.id)m.set(x.id,x)});
  return [...m.values()];
}
function mergeContent(a,b){
  return {
    ...a,...b,
    daily:mergeArray(a.daily,b.daily),
    practice:mergeArray(a.practice,b.practice),
    lessons:mergeArray(a.lessons,b.lessons),
    currentAffairs:mergeArray(a.currentAffairs,b.currentAffairs),
    subjects:b.subjects?.length?b.subjects:a.subjects,
    pyq:mergeArray(a.pyq,b.pyq)
  };
}
function getTodayLesson(){
  const day=dayNumber();
  return content.daily.find(x=>Number(x.day)===day) || null;
}
function getSelectedDailyLesson(){
  const days=content.daily.map(x=>Number(x.day)).filter(Number.isFinite).sort((a,b)=>a-b);
  if(!days.length)return null;
  if(!days.includes(Number(selectedDailyDay))){
    selectedDailyDay=days.includes(dayNumber())?dayNumber():days[0];
  }
  return content.daily.find(x=>Number(x.day)===Number(selectedDailyDay))||null;
}
function masteryKey(q){return q.topic||q.subject||'General'}
function getMastery(key){return state.mastery[key]||{correct:0,attempts:0,streak:0,level:0}}
function recordAnswer(q,correct){
  const key=masteryKey(q),m=getMastery(key);
  m.attempts++;
  if(correct){m.correct++;m.streak++}
  else m.streak=0;
  const rate=m.correct/m.attempts;
  if(m.attempts>=5&&rate>=0.8&&m.streak>=3&&m.level<4){
    m.level++;m.streak=0;
    toast('Great progress! '+key+' moved to '+LEVELS[m.level]+'.');
  }else if(m.attempts>=5&&rate<0.45&&m.level>0){
    m.level--;m.streak=0;
    toast('Revision recommended for '+key+'.');
  }
  state.mastery[key]=m;
  state.answers[q.id]={correct,at:Date.now()};
  saveState();
}
function currentLevel(subject){
  const related=Object.entries(state.mastery).filter(([k])=>k===subject);
  if(!related.length)return 'Beginner';
  const avg=related.reduce((n,[,m])=>n+m.level,0)/related.length;
  return LEVELS[Math.max(0,Math.min(4,Math.floor(avg)))];
}
async function init(){
  document.querySelector('#today').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  try{
    const r=await fetch('content/daily.json');
    if(r.ok)content=await r.json();
  }catch{}
  try{const cached=localStorage.getItem(CONTENT_KEY);if(cached)content=mergeContent(content,JSON.parse(cached))}catch{}
  if(state.content){content=mergeContent(content,state.content);saveContent();delete state.content;saveState()}
  if(!state.startDate){state.startDate=localDate();saveState()}
  render();
  checkNetwork();
  window.addEventListener('online',()=>{checkNetwork();refreshContent()});
  window.addEventListener('offline',checkNetwork);
}
async function checkNetwork(){
  const el=document.querySelector('#network');
  el.textContent='CHECKING';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),5000);
  try{
    const r=await fetch(FEED_URL+'?status='+Date.now(),{cache:'no-store',signal:controller.signal});
    el.textContent=r.ok?'ONLINE':'OFFLINE READY';
  }catch{
    el.textContent='OFFLINE READY';
  }finally{
    clearTimeout(timer);
  }
}
function render(){
  renderSubjects();renderStudy();renderDaily();renderPyq();renderCurrentAffairs();
  const lesson=getTodayLesson();
  document.querySelector('#dailyTitle').textContent=lesson?.title||'Offline content pack needed';
  document.querySelector('#dailyText').textContent=lesson?.lesson||`Day ${dayNumber()} is not downloaded yet. Connect to the internet and check for a new content pack.`;
  document.querySelector('#dailyStatus').textContent=state.completed.includes(localDate())?'COMPLETED':'DAY '+dayNumber();
  document.querySelector('#lastUpdate').textContent=state.lastUpdate?'UPDATED':'SAVED LOCALLY';
  document.querySelector('#storageInfo').textContent=`Completed days: ${state.completed.length}. Learning progress and downloaded content are stored on this device.`;
  document.querySelector('#practiceSubject').innerHTML=['All subjects',...content.subjects.map(s=>s.name)].map((s,i)=>`<option value="${i===0?'All':esc(s)}">${esc(s)}</option>`).join('');
}
function renderSubjects(){
  document.querySelector('#subjectGrid').innerHTML=content.subjects.map(s=>`
    <button class="subject" data-subject="${esc(s.id)}">
      <span class="symbol">${esc(s.icon||'•')}</span>
      <strong>${esc(s.name)}</strong><small>${s.topics.length} topics</small>
    </button>`).join('');
}
function renderStudy(){
  document.querySelector('#studyList').innerHTML=content.subjects.map(s=>`
    <div class="item"><span class="tag">${esc(s.id.toUpperCase())}</span>
    <h3>${esc(s.name)}</h3><p>${s.topics.length} learning topics · ${currentLevel(s.name)}</p>
    <button class="secondary" data-subject="${esc(s.id)}">Explore topics</button></div>`).join('');
}
function openSubject(id){
  const s=content.subjects.find(x=>x.id===id);if(!s)return;
  const box=document.querySelector('#lesson');box.classList.remove('hidden');
  box.innerHTML=`<span class="tag">SUBJECT · ${esc(currentLevel(s.name))}</span>
    <h2>${esc(s.name)}</h2>
    ${s.topics.map((t,i)=>`<div class="item"><h3>${i+1}. ${esc(t)}</h3>
    <p>Mastery: ${getMastery(t).attempts?Math.round(getMastery(t).correct/getMastery(t).attempts*100)+'%':'Not tested yet'}</p>
    <button class="secondary" data-topic="${esc(t)}" data-subject-name="${esc(s.name)}">Open topic</button></div>`).join('')}`;
  box.scrollIntoView({behavior:'smooth'});
}
function openTopic(topic,subject){
  const box=document.querySelector('#lesson');
  const m=getMastery(topic);
  const lesson=content.lessons.find(x=>
    String(x.topic||'').toLowerCase()===topic.toLowerCase() &&
    (!x.subject||x.subject===subject)
  );
  const related=content.practice.filter(q=>
    q.topic===topic && q.subject===subject
  );
  const list=(title,items)=>items?.length?
    `<div class="item"><h3>${esc(title)}</h3>${items.map(x=>`<p>• ${esc(x)}</p>`).join('')}</div>`:'';
  box.innerHTML=`<button class="secondary" id="backTopics">← Back to topics</button>
    <span class="tag">${esc(subject)} · ${esc(lesson?.level||'BEGINNER')}</span>
    <h2>${esc(topic)}</h2>
    <div class="item"><h3>Your progress</h3>
    <p>Level: ${LEVELS[m.level]}</p>
    <p>Questions attempted: ${m.attempts} · Accuracy: ${m.attempts?Math.round(m.correct/m.attempts*100)+'%':'Not tested'}</p></div>
    ${lesson?`
      <div class="item"><h3>Concept</h3><p>${esc(lesson.explanation||'')}</p></div>
      ${list('Prerequisites',lesson.prerequisites)}
      ${list('Important formulas',lesson.formulas)}
      ${list('Key points',lesson.keyPoints)}
      ${list('Solved examples',lesson.examples)}
      ${list('Shortcuts and tips',lesson.shortcuts)}
      ${list('Common mistakes',lesson.commonMistakes)}
      ${lesson.source?`<p class="muted">Reference: ${esc(lesson.source)} ${esc(lesson.sourceDate||'')}</p>`:''}
    `:'<p class="muted">This topic lesson is not in the downloaded pack yet. Existing study material remains available.</p>'}
    ${related.length?`<div class="item"><h3>Topic practice</h3><p>${related.length} questions available. Open Practice and select ${esc(subject)}.</p></div>`:''}`;
  box.scrollIntoView({behavior:'smooth'});
  document.querySelector('#backTopics').onclick=()=>openSubject(content.subjects.find(s=>s.name===subject)?.id);
}
function questionHTML(q){
  return `<div class="item" data-qid="${esc(q.id)}">
    <span class="tag">${esc(q.subject||'Practice')} · ${esc(q.level||'Beginner')}</span>
    <div class="question">${esc(q.question)}</div>
    ${(q.options||[]).map((o,i)=>`<button class="option" data-answer="${i}">${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('')}
    <div class="feedback hidden"></div></div>`;
}
function renderDaily(){
  const lesson=getSelectedDailyLesson(),area=document.querySelector('#dailyQuestions');
  const picker=document.querySelector('#dayPicker');
  const days=content.daily.map(x=>Number(x.day)).filter(Number.isFinite).sort((a,b)=>a-b);
  if(picker){
    picker.innerHTML=days.map(d=>`<option value="${d}">Day ${d}${d===dayNumber()?' · Today':''}</option>`).join('');
    if(selectedDailyDay!==null)picker.value=String(selectedDailyDay);
  }
  if(!lesson){
    area.innerHTML=`<div class="panel"><h3>No daily content downloaded</h3>
    <p>Your existing lessons and practice remain available. Connect to the internet to download content.</p>
    <button class="secondary" id="refreshDaily">Check for content</button></div>`;
    return;
  }
  const day=Number(lesson.day),questions=lesson.questions?.length?lesson.questions:[lesson];
  area.innerHTML=`<div class="panel"><span class="tag">DAY ${day}${day===dayNumber()?' · TODAY':' · SELECTED'} · ${esc(lesson.level||'Beginner')}</span>
    <h2>${esc(lesson.title)}</h2><p>${esc(lesson.lesson||'')}</p>
    ${(lesson.examples||[]).map(x=>`<div class="item"><b>Example</b><p>${esc(x)}</p></div>`).join('')}
    ${(lesson.formulas||[]).length?`<div class="item"><h3>Formulas</h3>${lesson.formulas.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:''}
    ${(lesson.keyPoints||[]).length?`<div class="item"><h3>Remember</h3>${lesson.keyPoints.map(x=>`<p>• ${esc(x)}</p>`).join('')}</div>`:''}
    ${(lesson.vocabulary||[]).length?`<h3>Vocabulary</h3>${lesson.vocabulary.map(v=>`<div class="item"><b>${esc(v.word)}</b><p>${esc(v.meaning)}</p><p>${esc(v.example||'')}</p></div>`).join('')}`:''}
    ${lesson.source?`<p class="muted">Source: ${esc(lesson.source)} · ${esc(lesson.sourceDate||'')}</p>`:''}
    </div>${questions.map(q=>questionHTML(q)).join('')}`;
}
let pyqPage=0;
let pyqAnswered=new Set();

function getFilteredPyq(){
  const search=(document.querySelector('#pyqSearch')?.value||'').trim().toLowerCase();
  const exam=document.querySelector('#pyqExam')?.value||'All';
  const subject=document.querySelector('#pyqSubject')?.value||'All';
  const year=document.querySelector('#pyqYear')?.value||'All';
  return (content.pyq||[]).filter(q=>
    (exam==='All'||q.exam===exam) &&
    (subject==='All'||q.subject===subject) &&
    (year==='All'||String(q.year)===year) &&
    (!search||String(q.question||'').toLowerCase().includes(search)||
      (q.options||[]).some(o=>String(o).toLowerCase().includes(search)))
  );
}

function renderPyq(){
  const list=document.querySelector('#pyqList');
  if(!list)return;
  const items=content.pyq||[];
  const fill=(id,values,label)=>{
    const el=document.querySelector('#'+id);
    if(!el)return;
    const previous=el.value||'All';
    el.innerHTML=`<option value="All">All ${label}</option>`+
      values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
    el.value=values.includes(previous)?previous:'All';
  };
  fill('pyqExam',[...new Set(items.map(q=>q.exam).filter(Boolean))].sort(),'exams');
  fill('pyqSubject',[...new Set(items.map(q=>q.subject).filter(Boolean))].sort(),'subjects');
  fill('pyqYear',[...new Set(items.map(q=>String(q.year)).filter(Boolean))].sort().reverse(),'years');

  const filtered=getFilteredPyq();
  const pageSize=10;
  const totalPages=Math.max(1,Math.ceil(filtered.length/pageSize));
  pyqPage=Math.min(pyqPage,totalPages-1);
  const shown=filtered.slice(pyqPage*pageSize,(pyqPage+1)*pageSize);

  const info=document.querySelector('#pyqInfo');
  if(info)info.textContent=`${filtered.length} questions found · ${items.length} total memory-based PYQs`;
  list.innerHTML=shown.length?shown.map(q=>{
    const done=pyqAnswered.has(String(q.id));
    return `<div class="item pyq-item" data-pyq-id="${esc(q.id)}">
      <span class="tag">${esc(q.exam||'Exam')} · ${esc(q.year||'')} · ${esc(q.type||'Memory-based')}</span>
      <h3>${esc(q.subject||'General')}</h3>
      <div class="question">${esc(q.question)}</div>
      ${(q.options||[]).map((o,i)=>`<button class="option ${done&&i===Number(q.answer)?'selected':''}" data-pyq-answer="${i}" ${done?'disabled':''}>${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('')}
      <div class="feedback ${done?'':'hidden'}">${done?'Answer: '+String.fromCharCode(65+Number(q.answer))+' · '+esc(q.explanation||'Review the correct answer.'):''}</div>
    </div>`;
  }).join(''):'<p class="muted">No questions match these filters. Try changing your search or filters.</p>';

  const pageInfo=document.querySelector('#pyqPageInfo');
  if(pageInfo)pageInfo.textContent=`Page ${pyqPage+1} of ${totalPages}`;
  const prev=document.querySelector('#pyqPrev'),next=document.querySelector('#pyqNext');
  if(prev)prev.disabled=pyqPage===0;
  if(next)next.disabled=pyqPage>=totalPages-1;
}

let currentAffairsFilter='All';

function renderCurrentAffairs(){
  const area=document.querySelector('#currentAffairsArea');
  if(!area)return;
  const items=content.currentAffairs||[];
  const categories=['All',...new Set(items.map(x=>x.category).filter(Boolean))];
  const filtered=items.filter(x=>currentAffairsFilter==='All'||x.category===currentAffairsFilter);
  area.innerHTML=`
    <div class="panel">
      <div class="panel-head"><strong>${items.length} SAVED UPDATES</strong><span>Offline ready</span></div>
      <div class="filter-row">${categories.map(c=>`<button class="secondary" data-ca-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    </div>
    ${filtered.length?filtered.map(x=>`
      <article class="panel ca-card">
        <span class="tag">${esc(x.category||'General')} · ${esc(x.date||'')}</span>
        <h2>${esc(x.title||'Current Affairs update')}</h2>
        <p>${esc(x.summary||'')}</p>
        ${x.examNote?`<p><strong>Exam note:</strong> ${esc(x.examNote)}</p>`:''}
        ${x.sourceUrl?`<p class="muted">Source: <a href="${esc(x.sourceUrl)}" target="_blank" rel="noopener">${esc(x.source||'Official source')}</a> · ${esc(x.sourceDate||'')}</p>`:''}
        ${x.quizQuestion?`
          <div class="item">
            <h3>Quick MCQ</h3><p>${esc(x.quizQuestion)}</p>
            ${(x.options||[]).map((o,i)=>`<button class="secondary ca-option" data-ca-answer="${i}" data-ca-id="${esc(x.id)}">${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('')}
            <p id="ca-feedback-${esc(x.id)}" class="muted"></p>
          </div>`:''}
      </article>`).join(''):'<div class="panel"><p>No updates in this category.</p></div>'}
  `;
}

function startPractice(){
  const sub=document.querySelector('#practiceSubject').value;
  const level=document.querySelector('#practiceLevel').value;
  let qs=content.practice.filter(q=>(sub==='All'||q.subject===sub)&&q.level===level);
  if(!qs.length){toast('No questions at this level in the downloaded pack.');return}
  currentQuestions=qs.slice().sort(()=>Math.random()-.5).slice(0,10);
  currentIndex=0;score=0;showPracticeQuestion();
}
function showPracticeQuestion(){
  const q=currentQuestions[currentIndex],area=document.querySelector('#practiceArea');
  if(!q){
    area.innerHTML=`<div class="panel"><h2>Practice complete</h2><h3>Score: ${score}/${currentQuestions.length}</h3>
    <p>Your results have been saved. Review weak topics and practise again.</p><button class="primary" id="again">Try again</button></div>`;
    render();return;
  }
  answered=false;
  area.innerHTML=`<div class="panel"><div class="panel-head"><span>QUESTION ${currentIndex+1}/${currentQuestions.length}</span><span>SCORE ${score}</span></div>
  <div class="progress"><span style="width:${currentIndex/currentQuestions.length*100}%"></span></div>
  ${questionHTML(q)}<button id="nextQuestion" class="primary hidden">Next question</button></div>`;
}
function answerQuestion(btn){
  if(answered)return;
  const item=btn.closest('[data-qid]');
  if(!item)return;
  const q=[...content.daily.flatMap(x=>x.questions?.length?x.questions:[x]),...content.practice]
    .find(x=>String(x.id)===String(item.dataset.qid));
  if(!q){
    const f=item.querySelector('.feedback');
    if(f){f.classList.remove('hidden');f.textContent='Question data not found. Please refresh content.'}
    return;
  }
  answered=true;
  const correct=Number(btn.dataset.answer)===Number(q.answer);
  if(correct&&document.querySelector('#practiceArea [data-qid]'))score++;
  item.querySelectorAll('.option').forEach((b,i)=>{
    b.disabled=true;
    if(i===Number(q.answer))b.classList.add('selected');
  });
  const f=item.querySelector('.feedback');
  if(f){
    f.classList.remove('hidden');
    f.classList.toggle('wrong',!correct);
    f.textContent=(correct?'Correct! ':'Not quite. ')+(q.explanation||'Review the correct answer.');
  }
  recordAnswer(q,correct);
  if(item.closest('#dailyQuestions')){
    if(!document.querySelector('#dailyQuestions .option:not(:disabled)')){
      if(Number(selectedDailyDay)===dayNumber()){
        if(!state.completed.includes(localDate()))state.completed.push(localDate());
        saveState();
        const status=document.querySelector('#dailyStatus');
        if(status)status.textContent='COMPLETED';
        toast('Today’s questions completed!');
      }else{
        toast('Revision completed. Today’s progress is unchanged.');
      }
    }
  }else{
    const next=document.querySelector('#nextQuestion');
    if(next)next.classList.remove('hidden');
  }
}
function nextQuestion(){currentIndex++;showPracticeQuestion()}
async function refreshContent(){
  if(!navigator.onLine){toast('Offline. Saved content is available.');return}
  if(!FEED_URL){toast('Online feed will be connected when the content repository is published.');return}
  try{
    const r=await fetch(FEED_URL+'?t='+Date.now(),{cache:'no-store'});
    if(!r.ok)throw Error('Network response');
    const fresh=await r.json();
    if(fresh.schemaVersion!==1)throw Error('Unsupported content version');
    content=mergeContent(content,fresh);saveContent();
    state.lastUpdate=new Date().toISOString();saveState();render();
    toast('New content saved for offline study.');
  }catch(e){toast('Update failed. Your saved content is safe.')}
}
async function exportBackup(){
  const data={app:'BANKING STUDY OS',schemaVersion:1,exportedAt:new Date().toISOString(),progress:state,content};
  const json=JSON.stringify(data,null,2),filename=`banking-study-os-backup-${localDate()}.json`;
  try{
    if(window.Capacitor?.isNativePlatform()){
      const f=await Filesystem.writeFile({path:filename,data:json,directory:Directory.Cache,encoding:Encoding.UTF8});
      await Share.share({title:'BANKING STUDY OS Backup',text:'Study data backup',url:f.uri,dialogTitle:'Save backup'});
    }else{
      const a=document.createElement('a'),url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
    }
    toast('Backup export started.');
  }catch(e){toast('Export failed: '+e.message)}
}
async function importBackup(){
  const file=document.querySelector('#importFile').files[0];
  if(!file){toast('Choose a JSON file first.');return}
  try{
    const data=JSON.parse(await file.text());
    if(data.schemaVersion!==1)throw Error('Unsupported JSON version');
    if(data.app==='BANKING STUDY OS'&&data.progress){
      if(!confirm('Restore this backup? Current progress will be replaced.'))return;
      state=data.progress;
      if(data.content)content=mergeContent(content,data.content);
      saveContent();saveState();render();toast('Backup restored.');
    }else if(data.type==='contentPack'||Array.isArray(data.daily)||Array.isArray(data.practice)){
      const pack=data.content||data;
      if(!confirm('Import this content pack and keep your progress?'))return;
      content=mergeContent(content,pack);saveContent();saveState();render();
      toast('Content pack imported and saved offline.');
    }else throw Error('This is not a compatible backup or content pack.');
  }catch(e){toast('Import failed: '+e.message)}
}
document.addEventListener('change',e=>{
  if(['pyqExam','pyqSubject','pyqYear'].includes(e.target.id)){pyqPage=0;renderPyq();return}

  if(e.target.id==='dayPicker'){
    selectedDailyDay=Number(e.target.value);
    answered=false;
    renderDaily();
  }
});

document.addEventListener('input',e=>{
  if(e.target.id==='pyqSearch'){pyqPage=0;renderPyq()}
});
document.addEventListener('click',e=>{
  const page=e.target.closest('[data-page]');if(page){showPage(page.dataset.page);return}
  const go=e.target.closest('[data-go]');if(go){showPage(go.dataset.go);return}
  const sub=e.target.closest('[data-subject]');if(sub){showPage('study');openSubject(sub.dataset.subject);return}
  const topic=e.target.closest('[data-topic]');if(topic){openTopic(topic.dataset.topic,topic.dataset.subjectName);return}

  const caFilter=e.target.closest('[data-ca-filter]');
  if(caFilter){currentAffairsFilter=caFilter.dataset.caFilter;renderCurrentAffairs();return}
  const caAnswer=e.target.closest('[data-ca-answer]');
  if(caAnswer){
    const item=(content.currentAffairs||[]).find(x=>x.id===caAnswer.dataset.caId);
    if(!item)return;
    const feedback=document.querySelector('#ca-feedback-'+item.id);
    const correct=Number(caAnswer.dataset.caAnswer)===Number(item.answer);
    if(feedback)feedback.textContent=(correct?'Correct! ':'Not quite. Correct answer: '+(item.options||[])[Number(item.answer)]+'. ')+(item.explanation||'');
    caAnswer.parentElement.querySelectorAll('[data-ca-answer]').forEach(b=>b.disabled=true);
    return;
  }


  const pyqAns=e.target.closest('[data-pyq-answer]');
  if(pyqAns){
    const item=pyqAns.closest('[data-pyq-id]');
    const q=(content.pyq||[]).find(x=>String(x.id)===String(item?.dataset.pyqId));
    if(!q||pyqAnswered.has(String(q.id)))return;
    pyqAnswered.add(String(q.id));
    const correct=Number(pyqAns.dataset.pyqAnswer)===Number(q.answer);
    item.querySelectorAll('[data-pyq-answer]').forEach((b,i)=>{
      b.disabled=true;
      if(i===Number(q.answer))b.classList.add('selected');
    });
    const feedback=item.querySelector('.feedback');
    if(feedback){
      feedback.classList.remove('hidden');
      feedback.classList.toggle('wrong',!correct);
      feedback.textContent=(correct?'Correct! ':'Not quite. Correct answer: ')+
        String.fromCharCode(65+Number(q.answer))+'. '+(q.options||[])[Number(q.answer)]+
        '. '+(q.explanation||'Review the correct answer.');
    }
    return;
  }
  if(e.target.id==='pyqPrev'){pyqPage=Math.max(0,pyqPage-1);renderPyq();return}
  if(e.target.id==='pyqNext'){pyqPage++;renderPyq();return}
  const ans=e.target.closest('[data-answer]');if(ans){answerQuestion(ans);return}
  if(e.target.id==='startDaily')showPage('daily');
  if(e.target.id==='startPractice')startPractice();
  if(e.target.id==='nextQuestion')nextQuestion();
  if(e.target.id==='again')startPractice();
  if(e.target.id==='refresh'||e.target.id==='refreshDaily')refreshContent();
  if(e.target.id==='export')exportBackup();
  if(e.target.id==='import')importBackup();
});
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));
  document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page===id));
  window.scrollTo(0,0);
}
init();
