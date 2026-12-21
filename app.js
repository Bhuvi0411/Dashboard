const KEY = "studyspace-stage1-v1";
const today = new Date();
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const starter = {
  courses: [
    {id:"c1",name:"IIT Madras BS",description:"Data Science foundation",progress:35,color:"c1"},
    {id:"c2",name:"Scaler",description:"Mathematics & programming",progress:22,color:"c2"}
  ],
  tasks: [
    {id:"t1",title:"Revise vectors and dot product",courseId:"c2",date:dateKey(today),done:false},
    {id:"t2",title:"Watch the next Statistics lecture",courseId:"c1",date:dateKey(today),done:false},
    {id:"t3",title:"Practise 5 matrix problems",courseId:"c2",date:dateKey(today),done:true}
  ],
  sessions: [],
  exams: [],
  notes: []
};
const clone = value => JSON.parse(JSON.stringify(value));
let data = loadData();
function keepDamaged(){const raw=localStorage.getItem(KEY);if(raw)localStorage.setItem(KEY+"-recovery",raw)}
function loadData(){try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved && Array.isArray(saved.courses) && Array.isArray(saved.tasks)){saved.courses.forEach(c=>{if(!Array.isArray(c.subjects))c.subjects=[]});saved.tasks.forEach(t=>{if(!t.priority)t.priority="Medium"});if(!Array.isArray(saved.sessions))saved.sessions=[];if(!Array.isArray(saved.exams))saved.exams=[];if(!Array.isArray(saved.notes))saved.notes=[];return saved;}keepDamaged();return clone(starter)}catch{keepDamaged();return clone(starter)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function id(){return "id-"+Date.now()+"-"+Math.random().toString(16).slice(2,7)}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function formatMinutes(m){const h=Math.floor(m/60), mins=m%60;return `${h}h ${mins}m`}
function showToast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function courseName(courseId){return data.courses.find(c=>c.id===courseId)?.name || "General"}
function taskHTML(t){return `<div class="task-row ${t.done?"done":""}"><input class="task-check" type="checkbox" data-task="${t.id}" ${t.done?"checked":""} aria-label="Mark ${escapeHTML(t.title)} complete"><span class="task-title">${escapeHTML(t.title)}</span><span class="priority-tag priority-${(t.priority||"Medium").toLowerCase()}">${escapeHTML(t.priority||"Medium")}</span><span class="task-course">${escapeHTML(courseName(t.courseId))}</span><span class="task-meta">${t.date ? new Date(t.date+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"}) : "No date"}</span></div>`}
function courseHTML(c,i){return `<div class="course-row"><div class="course-avatar ${i%3===1?"c2":i%3===2?"c3":""}">${escapeHTML(c.name.slice(0,1).toUpperCase())}</div><div class="course-info"><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.description||"Keep learning")}</small><div class="progress-track"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,Number(c.progress)||0))}%"></div></div></div><span class="course-percent">${Number(c.progress)||0}%</span></div>`}
function renderChart(targetId,large=false){const el=document.getElementById(targetId);if(!el)return;const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=dateKey(d);const mins=data.sessions.filter(s=>s.date===key).reduce((a,s)=>a+s.minutes,0);days.push({label:d.toLocaleDateString(undefined,{weekday:"short"}).slice(0,2),hours:mins/60,key})}const max=Math.max(1,...days.map(x=>x.hours));el.innerHTML=days.map(d=>`<div class="bar-group"><div class="bar-track"><div class="bar ${d.key===dateKey(today)?"today":""}" style="height:${Math.max(d.hours?5:3,d.hours/max*100)}%"></div></div><span class="bar-day">${d.label}</span></div>`).join("");return days}
function render(){
 const todayTasks=data.tasks.filter(t=>t.date===dateKey(today));const done=data.tasks.filter(t=>t.done).length;const totalMins=data.sessions.reduce((a,s)=>a+s.minutes,0);
 document.getElementById("studyTimeStat").textContent=formatMinutes(totalMins);document.getElementById("completedStat").textContent=done;document.getElementById("courseStat").textContent=data.courses.length;document.getElementById("examStat").textContent="—";
 document.getElementById("coursePreview").innerHTML=data.courses.length?data.courses.slice(0,4).map(courseHTML).join(""):'<div class="empty-small">No courses yet. Add your first course to get started.</div>';
 document.getElementById("taskPreview").innerHTML=todayTasks.length?todayTasks.map(taskHTML).join(""):'<div class="empty-small">Nothing planned for today. Enjoy the breathing room or add a task.</div>';
 document.getElementById("taskCount").textContent=`${todayTasks.filter(t=>!t.done).length} left`;
 document.getElementById("allCourses").innerHTML=data.courses.length?data.courses.map((c,i)=>`<article class="course-card"><div class="course-card-top"><div class="course-avatar ${i%3===1?"c2":i%3===2?"c3":""}">${escapeHTML(c.name.slice(0,1).toUpperCase())}</div><button class="delete-course" data-delete-course="${c.id}" title="Delete course" aria-label="Delete ${escapeHTML(c.name)}">×</button></div><h2>${escapeHTML(c.name)}</h2><p>${escapeHTML(c.description||"Keep learning")}</p><div class="subject-chips">${(c.subjects||[]).map(s=>`<span>${escapeHTML(s)}</span>`).join("") || '<span class="muted-chip">No subjects added</span>'}</div><div class="progress-track"><div class="progress-fill" style="width:${c.progress}%"></div></div><div class="course-card-footer"><span>Course progress</span><strong>${c.progress}%</strong></div></article>`).join(""):'<div class="empty-state"><h2>No courses yet</h2><p class="muted">Add a course to start building your learning library.</p></div>';
 document.getElementById("allTasks").innerHTML=data.tasks.length?data.tasks.slice().sort((a,b)=>(a.done-b.done)||((a.date||"").localeCompare(b.date||""))).map(taskHTML).join(""):"<div class=\"empty-small\">No tasks yet. Add one when you are ready.</div>";
 document.getElementById("analyticsTime").textContent=formatMinutes(totalMins);document.getElementById("analyticsTasks").textContent=done;
 const days=renderChart("weekChart");renderChart("analyticsChart",true);const weekMins=days.reduce((a,d)=>a+d.hours*60,0);document.getElementById("weekTotal").textContent=`${(weekMins/60).toFixed(1)} hours this week`;
 const todayMins=data.sessions.filter(s=>s.date===dateKey(today)).reduce((a,s)=>a+s.minutes,0);document.getElementById("weeklyReport").textContent=`You've logged ${(weekMins/60).toFixed(1)} study hours in the last 7 days and completed ${done} task${done===1?"":"s"} overall. Today you've tracked ${formatMinutes(todayMins)}. Keep building your rhythm!`;
 const select=document.getElementById("taskCourse");const selected=select.value;select.innerHTML='<option value="">General / personal</option>'+data.courses.map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");select.value=selected;
 document.querySelectorAll("[data-task]").forEach(input=>input.addEventListener("change",()=>{const t=data.tasks.find(x=>x.id===input.dataset.task);if(t){t.done=input.checked;save();showToast(t.done?"Task completed":"Task marked incomplete")}}));
 document.querySelectorAll("[data-delete-course]").forEach(btn=>btn.addEventListener("click",()=>{if(confirm("Delete this course? Tasks linked to it will become General / personal.")){data.courses=data.courses.filter(c=>c.id!==btn.dataset.deleteCourse);data.tasks.forEach(t=>{if(t.courseId===btn.dataset.deleteCourse)t.courseId=""});save();showToast("Course deleted")}}));
}
function navigate(page){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active-page"));document.getElementById("page-"+page)?.classList.add("active-page");document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));const labels={dashboard:"Dashboard",courses:"My courses",planner:"Study planner",analytics:"Progress",notes:"Notes & files",timer:"Study timer",exams:"Exam countdown",revision:"Revision",settings:"Settings & backup"};document.getElementById("crumb").textContent=labels[page]||"Dashboard";document.getElementById("sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.goto)));
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
function openTask(){document.getElementById("taskForm").reset();document.getElementById("taskDate").value=dateKey(today);document.getElementById("taskPriority").value="Medium";document.getElementById("taskDialog").showModal();setTimeout(()=>document.getElementById("taskName").focus(),50)}
function openCourse(){document.getElementById("courseForm").reset();document.getElementById("courseProgress").value=0;document.getElementById("progressValue").textContent="0%";document.getElementById("courseDialog").showModal();setTimeout(()=>document.getElementById("courseName").focus(),50)}
["quickAddTask","addTaskInline","plannerAddTask"].forEach(id=>document.getElementById(id).addEventListener("click",openTask));["addCourseBtn"].forEach(id=>document.getElementById(id).addEventListener("click",openCourse));
document.getElementById("coursePreview").addEventListener("click",e=>{if(e.target.closest("[data-goto]"))navigate("courses")});
document.querySelectorAll(".add-course-inline").forEach(b=>b.addEventListener("click",openCourse));
document.getElementById("taskForm").addEventListener("submit",e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const title=document.getElementById("taskName").value.trim();if(!title)return;data.tasks.push({id:id(),title,courseId:document.getElementById("taskCourse").value,date:document.getElementById("taskDate").value,priority:document.getElementById("taskPriority").value,done:false});document.getElementById("taskDialog").close();save();showToast("Task added")});
document.getElementById("courseForm").addEventListener("submit",e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();const name=document.getElementById("courseName").value.trim();if(!name)return;data.courses.push({id:id(),name,description:document.getElementById("courseDescription").value.trim(),subjects:document.getElementById("courseSubjects").value.split(",").map(s=>s.trim()).filter(Boolean),progress:Number(document.getElementById("courseProgress").value)});document.getElementById("courseDialog").close();save();showToast("Course added")});
document.getElementById("courseProgress").addEventListener("input",e=>document.getElementById("progressValue").textContent=e.target.value+"%");
document.getElementById("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("studyspace-dark",document.body.classList.contains("dark"))});
if(localStorage.getItem("studyspace-dark")==="true")document.body.classList.add("dark");
document.getElementById("todayLabel").textContent=today.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
document.getElementById("dateLine").textContent=today.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}).toUpperCase();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

// STUDYSPACE_STAGE3_TIMER
const timerState = { mode:"stopwatch", running:false, elapsed:0, startedAt:0, interval:null, phase:"focus", phaseSeconds:focusMin()*60, courseId:"" };
const timerDisplay = document.getElementById("timerDisplay");
function timerElapsed(){
  return timerState.elapsed + (timerState.running ? Math.floor((Date.now()-timerState.startedAt)/1000) : 0);
}
function clockText(seconds){
  const h=Math.floor(seconds/3600), m=Math.floor((seconds%3600)/60), s=seconds%60;
  return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":");
}
function updateTimerUI(){
  if(!timerDisplay)return;
  const elapsed=timerElapsed();
  if(timerState.mode==="pomodoro"){
    const remaining=Math.max(0,timerState.phaseSeconds-elapsed);
    timerDisplay.textContent=clockText(remaining);
    document.getElementById("timerModeLabel").textContent=timerState.phase==="focus"?"FOCUS SESSION":"SHORT BREAK";
    document.getElementById("timerStatus").textContent=timerState.running?(timerState.phase==="focus"?"You're in a focus session. Keep going!":"Take a short break."):(timerState.phase==="focus"?"Ready to focus?":"Ready for a break?");
    document.getElementById("timerHint").textContent=timerState.phase==="focus"?"A completed focus session is automatically saved.":"Break time is not counted as study time.";
  }else{
    timerDisplay.textContent=clockText(elapsed);
    document.getElementById("timerModeLabel").textContent="STOPWATCH";
    document.getElementById("timerStatus").textContent=timerState.running?"Timer is running. Stay focused.":(elapsed?"Paused. You can resume or save your session.":"Ready when you are.");
    document.getElementById("timerHint").textContent="Start the stopwatch when you begin. Save your session when you're done.";
  }
  document.getElementById("timerStart").textContent=timerState.running?"Pause":(timerElapsed()?"Resume":"Start studying");
  document.getElementById("timerSave").disabled=timerState.mode==="pomodoro" || timerElapsed()<1;
  document.getElementById("todayFocusTime").textContent=formatMinutes(data.sessions.filter(s=>s.date===dateKey(new Date())).reduce((a,s)=>a+s.minutes,0));
}
function stopTimerInterval(){if(timerState.interval){clearInterval(timerState.interval);timerState.interval=null;}}
function startTimer(){
  if(timerState.running){timerState.elapsed=timerElapsed();timerState.running=false;stopTimerInterval();updateTimerUI();return;}
  timerState.courseId=document.getElementById("timerCourse").value;
  timerState.startedAt=Date.now();timerState.running=true;
  timerState.interval=setInterval(()=>{
    if(timerState.mode==="pomodoro" && timerElapsed()>=timerState.phaseSeconds){
      timerState.elapsed=timerState.phaseSeconds;timerState.running=false;stopTimerInterval();
      if(timerState.phase==="focus"){
        data.sessions.push({id:id(),date:dateKey(new Date()),minutes:timerState.phaseSeconds/60,courseId:timerState.courseId,mode:"Pomodoro",startedAt:new Date(Date.now()-timerState.phaseSeconds*1000).toISOString()});
        save();showToast("Focus session saved — take a short break!");
        timerState.phase="break";timerState.phaseSeconds=breakMin()*60;timerState.elapsed=0;
      }else{
        timerState.phase="focus";timerState.phaseSeconds=focusMin()*60;timerState.elapsed=0;showToast("Break complete. Ready for another focus session?");
      }
      updateTimerUI();return;
    }
    updateTimerUI();
  },250);
  updateTimerUI();
}
function resetTimer(){
  timerState.running=false;stopTimerInterval();timerState.elapsed=0;
  if(timerState.mode==="pomodoro"){timerState.phase="focus";timerState.phaseSeconds=focusMin()*60;}
  updateTimerUI();
}
function saveStopwatchSession(){
  const seconds=timerElapsed();if(seconds<1)return;
  const minutes=Math.max(1,Math.round(seconds/60));
  timerState.elapsed=seconds;timerState.running=false;stopTimerInterval();
  data.sessions.push({id:id(),date:dateKey(new Date()),minutes,courseId:document.getElementById("timerCourse").value,mode:"Stopwatch",startedAt:new Date(Date.now()-seconds*1000).toISOString()});
  save();resetTimer();showToast(`${formatMinutes(minutes)} saved to your progress`);
}
function setTimerMode(mode){
  if(timerState.running){showToast("Pause the timer before switching modes");return;}
  timerState.mode=mode;timerState.elapsed=0;timerState.phase="focus";timerState.phaseSeconds=focusMin()*60;
  document.getElementById("stopwatchTab").classList.toggle("active",mode==="stopwatch");
  document.getElementById("pomodoroTab").classList.toggle("active",mode==="pomodoro");
  updateTimerUI();
}
document.getElementById("timerStart").addEventListener("click",startTimer);
document.getElementById("timerReset").addEventListener("click",resetTimer);
document.getElementById("timerSave").addEventListener("click",saveStopwatchSession);
document.getElementById("stopwatchTab").addEventListener("click",()=>setTimerMode("stopwatch"));
document.getElementById("pomodoroTab").addEventListener("click",()=>setTimerMode("pomodoro"));
document.getElementById("timerCourse").addEventListener("change",e=>timerState.courseId=e.target.value);
const originalRender=render;
render=function(){
  originalRender();
  const select=document.getElementById("timerCourse");
  if(select){
    const selected=timerState.courseId || select.value;
    select.innerHTML='<option value="">General / personal</option>'+data.courses.map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
    select.value=data.courses.some(c=>c.id===selected)?selected:"";
    timerState.courseId=select.value;
  }
  const recent=document.getElementById("recentSessions");
  if(recent){
    const sessions=data.sessions.slice().sort((a,b)=>(b.startedAt||"").localeCompare(a.startedAt||"")).slice(0,6);
    recent.innerHTML=sessions.length?sessions.map(s=>`<div class="recent-session-row"><div><div class="recent-session-title">${escapeHTML(courseName(s.courseId))} · ${escapeHTML(s.mode||"Study")}</div><div class="recent-session-meta">${new Date((s.startedAt||s.date+"T12:00:00")).toLocaleString(undefined,{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</div></div><div class="recent-session-duration">${formatMinutes(s.minutes)}</div></div>`).join(""):'<div class="empty-small">Your saved sessions will appear here.</div>';
  }
  updateTimerUI();
};
updateTimerUI();

render();


// STAGE 4: Yearly study activity calendar
let calendarYear = new Date().getFullYear();
function renderYearCalendar(){
  const host=document.getElementById("yearCalendar");
  if(!host)return;
  const sessions=data.sessions.filter(s=>(s.date||"").startsWith(String(calendarYear)));
  const byDay={};
  sessions.forEach(s=>{const key=s.date;byDay[key]=(byDay[key]||0)+(Number(s.minutes)||0)});
  const completedByDay={};
  data.tasks.filter(t=>t.done && t.date && t.date.startsWith(String(calendarYear))).forEach(t=>completedByDay[t.date]=(completedByDay[t.date]||0)+1);
  const studyDays=Object.keys(byDay).filter(k=>byDay[k]>0).length;
  const minutes=sessions.reduce((a,s)=>a+(Number(s.minutes)||0),0);
  document.getElementById("calendarYear").textContent=calendarYear;
  document.getElementById("yearStudyDays").textContent=studyDays;
  document.getElementById("yearStudyHours").textContent=(minutes/60).toFixed(1)+"h";
  document.getElementById("yearSessions").textContent=sessions.length;
  document.getElementById("yearTasks").textContent=data.tasks.filter(t=>t.done && t.date && t.date.startsWith(String(calendarYear))).length;
  const first=new Date(calendarYear,0,1);
  const last=new Date(calendarYear,11,31);
  const start=new Date(first);start.setDate(first.getDate()-((first.getDay()+6)%7));
  const end=new Date(last);end.setDate(last.getDate()+(6-((last.getDay()+6)%7)));
  const weeks=[];
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+7)){
    const week=[];
    for(let i=0;i<7;i++){
      const day=new Date(d);day.setDate(d.getDate()+i);
      const key=dateKey(day), inYear=day.getFullYear()===calendarYear, mins=byDay[key]||0;
      const level=mins===0?0:mins<30?1:mins<60?2:mins<120?3:4;
      week.push({key,day,inYear,mins,level,tasks:completedByDay[key]||0});
    }
    weeks.push(week);
  }
  let monthLabels="";
  for(let m=0;m<12;m++){
    const firstDay=new Date(calendarYear,m,1);
    const offset=Math.floor((Math.floor((firstDay-start)/86400000))/7);
    monthLabels+=`<span style="grid-column:${offset+1}">${firstDay.toLocaleDateString(undefined,{month:"short"})}</span>`;
  }
  host.innerHTML=`<div class="calendar-months" style="grid-template-columns:repeat(${weeks.length},14px)">${monthLabels}</div><div class="calendar-body"><div class="weekday-labels"><span>Mon</span><span>Wed</span><span>Fri</span></div><div class="calendar-weeks">${weeks.map(w=>`<div class="calendar-week">${w.map(d=>d.inYear?`<button class="calendar-day level-${d.level}" data-calendar-day="${d.key}" title="${d.key}: ${formatMinutes(d.mins)} studied, ${d.tasks} tasks completed" aria-label="${d.key}: ${formatMinutes(d.mins)} studied">${d.day.getDate()}</button>`:`<span class="calendar-day outside"></span>`).join("")}</div>`).join("")}</div></div>`;
  host.querySelectorAll("[data-calendar-day]").forEach(btn=>btn.addEventListener("click",()=>{
    const key=btn.dataset.calendarDay;
    const mins=byDay[key]||0, tasks=completedByDay[key]||0;
    const daySessions=sessions.filter(s=>s.date===key);
    const courseTotals={};
    daySessions.forEach(s=>{const name=courseName(s.courseId);courseTotals[name]=(courseTotals[name]||0)+s.minutes});
    const courseText=Object.entries(courseTotals).map(([name,m])=>`${name}: ${formatMinutes(m)}`).join(" · ");
    document.getElementById("calendarDetail").textContent=`${new Date(key+"T12:00:00").toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"})} — ${formatMinutes(mins)} studied · ${daySessions.length} session${daySessions.length===1?"":"s"} · ${tasks} task${tasks===1?"":"s"} completed${courseText?" · "+courseText:""}.`;
  }));
}
document.getElementById("yearPrev").addEventListener("click",()=>{calendarYear--;renderYearCalendar()});
document.getElementById("yearNext").addEventListener("click",()=>{calendarYear=Math.min(new Date().getFullYear(),calendarYear+1);renderYearCalendar()});
const stage4OriginalRender=render;
render=function(){stage4OriginalRender();renderYearCalendar()};

// STAGE 5: Exam countdown
let editingExamId = null;
// Whole calendar days from today (negative once the date has passed)
function daysUntil(date){
  const [y,m,d]=date.split("-").map(Number), now=new Date();
  return Math.round((Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
}
function countdownText(n){return n===0?"Today":n===1?"Tomorrow":n>1?`${n} days left`:`${-n} day${n===-1?"":"s"} ago`}
function examWhen(x){
  const date=new Date(x.date+"T12:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
  if(!x.time)return date;
  return date+", "+new Date(`${x.date}T${x.time}`).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
}
function examCardHTML(x){
  const n=daysUntil(x.date);
  return `<article class="course-card exam-card ${n>=0&&n<=7?"soon":""}"><div class="exam-days">${countdownText(n)}</div><h2>${escapeHTML(x.title)}</h2><p>${escapeHTML(courseName(x.courseId))}<br>${examWhen(x)}</p>${x.notes?`<div class="note-preview">${escapeHTML(x.notes)}</div>`:""}<div class="exam-actions"><button class="secondary-button" data-edit-exam="${escapeHTML(x.id)}">Edit</button><button class="secondary-button" data-delete-exam="${escapeHTML(x.id)}">Delete</button></div></article>`;
}
function renderExams(){
  const sorted=data.exams.slice().sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
  const upcoming=sorted.filter(x=>daysUntil(x.date)>=0), past=sorted.filter(x=>daysUntil(x.date)<0).reverse();
  document.getElementById("examList").innerHTML=upcoming.length?upcoming.map(examCardHTML).join(""):'<div class="empty-state"><h2>No upcoming exams</h2><p class="muted">Add an exam date to start the countdown.</p></div>';
  document.getElementById("pastExams").innerHTML=past.length?`<h2 class="past-heading">Past exams</h2><div class="course-grid">${past.map(examCardHTML).join("")}</div>`:"";
  document.getElementById("examStat").textContent=upcoming.length;
  document.getElementById("examFoot").textContent=upcoming.length?`Next: ${upcoming[0].title} (${countdownText(daysUntil(upcoming[0].date)).toLowerCase()})`:"No upcoming exams";
}
function openExam(exam){
  editingExamId=exam?.id||null;
  document.getElementById("examForm").reset();
  document.getElementById("examCourse").innerHTML='<option value="">General / personal</option>'+data.courses.map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
  document.getElementById("examDialogTitle").textContent=exam?"Edit exam":"New exam";
  if(exam){
    document.getElementById("examName").value=exam.title;
    document.getElementById("examCourse").value=data.courses.some(c=>c.id===exam.courseId)?exam.courseId:"";
    document.getElementById("examDate").value=exam.date;
    document.getElementById("examTime").value=exam.time||"";
    document.getElementById("examNotes").value=exam.notes||"";
  }
  document.getElementById("examDialog").showModal();
}
document.getElementById("addExamBtn").addEventListener("click",()=>openExam());
document.getElementById("page-exams").addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit-exam]"), del=e.target.closest("[data-delete-exam]");
  if(edit)openExam(data.exams.find(x=>x.id===edit.dataset.editExam));
  if(del&&confirm("Delete this exam?")){data.exams=data.exams.filter(x=>x.id!==del.dataset.deleteExam);save();showToast("Exam deleted")}
});
document.getElementById("examForm").addEventListener("submit",e=>{
  if(e.submitter?.value==="cancel")return;
  e.preventDefault();
  const title=document.getElementById("examName").value.trim(), date=document.getElementById("examDate").value;
  if(!title||!date)return;
  const fields={title,date,courseId:document.getElementById("examCourse").value,time:document.getElementById("examTime").value,notes:document.getElementById("examNotes").value.trim()};
  const existing=data.exams.find(x=>x.id===editingExamId);
  if(existing)Object.assign(existing,fields);else data.exams.push({id:id(),...fields});
  document.getElementById("examDialog").close();save();showToast("Exam saved");
});
const stage5OriginalRender=render;
render=function(){stage5OriginalRender();renderExams()};
// Refresh the countdown when you come back to the tab on a new day
document.addEventListener("visibilitychange",()=>{if(!document.hidden)renderExams()});
render();

// STAGE 6: Notes (localStorage) and files (IndexedDB)
let editingNoteId=null;
const courseOptions=()=>'<option value="">General / personal</option>'+data.courses.map(c=>`<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
function renderNotes(){
  const q=document.getElementById("noteSearch").value.trim().toLowerCase();
  const notes=data.notes.filter(n=>`${n.title} ${n.topic||""} ${n.body} ${courseName(n.courseId)}`.toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated);
  document.getElementById("noteList").innerHTML=notes.length?notes.map(n=>`<article class="course-card note-card"><h2>${escapeHTML(n.title)}</h2><p>${escapeHTML(courseName(n.courseId))}${n.topic?", "+escapeHTML(n.topic):""}</p><div class="note-preview">${escapeHTML(n.body.slice(0,200))}</div><div class="exam-actions"><button class="secondary-button" data-edit-note="${escapeHTML(n.id)}">Open</button><button class="secondary-button" data-delete-note="${escapeHTML(n.id)}">Delete</button></div></article>`).join(""):`<div class="empty-state">${q?"No notes match your search.":"No notes yet. Choose New note to write one."}</div>`;
}
function openNote(note){
  editingNoteId=note?.id||null;
  document.getElementById("noteForm").reset();
  document.getElementById("noteCourse").innerHTML=courseOptions();
  document.getElementById("noteDialogTitle").textContent=note?"Edit note":"New note";
  if(note){
    document.getElementById("noteTitle").value=note.title;
    document.getElementById("noteCourse").value=data.courses.some(c=>c.id===note.courseId)?note.courseId:"";
    document.getElementById("noteBody").value=note.body;
  }
  document.getElementById("noteTopic").value=note?.topic||"";
  const topics=[...data.courses.flatMap(c=>c.subjects||[]),...data.notes.map(n=>n.topic).filter(Boolean)];
  document.getElementById("topicList").innerHTML=[...new Set(topics)].map(t=>`<option value="${escapeHTML(t)}">`).join("");
  document.getElementById("noteDialog").showModal();
}
document.getElementById("addNoteBtn").addEventListener("click",()=>openNote());
document.getElementById("noteSearch").addEventListener("input",renderNotes);
document.getElementById("noteList").addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit-note]"), del=e.target.closest("[data-delete-note]");
  if(edit)openNote(data.notes.find(n=>n.id===edit.dataset.editNote));
  if(del&&confirm("Delete this note?")){data.notes=data.notes.filter(n=>n.id!==del.dataset.deleteNote);save();showToast("Note deleted")}
});
document.getElementById("noteForm").addEventListener("submit",e=>{
  if(e.submitter?.value==="cancel")return;
  e.preventDefault();
  const title=document.getElementById("noteTitle").value.trim();
  if(!title)return;
  const fields={title,topic:document.getElementById("noteTopic").value.trim(),courseId:document.getElementById("noteCourse").value,body:document.getElementById("noteBody").value,updated:Date.now()};
  const existing=data.notes.find(n=>n.id===editingNoteId);
  if(existing)Object.assign(existing,fields);else data.notes.push({id:id(),...fields});
  try{save()}catch{showToast("Storage is full. Copy your note somewhere safe.");return}
  document.getElementById("noteDialog").close();showToast("Note saved");
});
// Run one IndexedDB request on the files store
function fileStore(mode,action){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open("studyspace-files",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("files",{keyPath:"id"});
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result, tx=db.transaction("files",mode), request=action(tx.objectStore("files"));
      tx.oncomplete=()=>{db.close();resolve(request.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
async function renderFiles(){
  const host=document.getElementById("fileList");
  try{
    const files=await fileStore("readonly",s=>s.getAll());
    files.sort((a,b)=>b.added-a.added);
    host.innerHTML=files.length?files.map(f=>`<div class="recent-session-row"><div class="file-name"><div class="recent-session-title">${escapeHTML(f.name)}</div><div class="recent-session-meta">${f.size<1048576?Math.ceil(f.size/1024)+" KB":(f.size/1048576).toFixed(1)+" MB"}</div></div><div class="file-actions"><button class="secondary-button" data-open-file="${f.id}">Open</button><button class="secondary-button" data-delete-file="${f.id}">Delete</button></div></div>`).join(""):'<div class="empty-small">No files uploaded yet.</div>';
  }catch{host.innerHTML='<div class="empty-small">File storage is not available in this browser.</div>'}
}
document.getElementById("fileUpload").addEventListener("change",async e=>{
  for(const file of [...e.target.files]){
    if(file.size>25*1048576){showToast(`${file.name} is over 25 MB`);continue}
    try{await fileStore("readwrite",s=>s.put({id:id(),name:file.name,size:file.size,added:Date.now(),blob:file}));showToast("File saved")}
    catch{showToast(`Could not save ${file.name}`)}
  }
  e.target.value="";renderFiles();
});
document.getElementById("fileList").addEventListener("click",async e=>{
  const openBtn=e.target.closest("[data-open-file]"), del=e.target.closest("[data-delete-file]");
  if(openBtn){
    const f=await fileStore("readonly",s=>s.get(openBtn.dataset.openFile));
    if(!f)return;
    const url=URL.createObjectURL(f.blob), a=document.createElement("a");
    a.href=url;
    // Only PDFs and common images open in a tab; other types download
    if(/^(application\/pdf|image\/(png|jpeg|gif|webp))$/.test(f.blob.type))a.target="_blank";else a.download=f.name;
    a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  if(del&&confirm("Delete this file?")){await fileStore("readwrite",s=>s.delete(del.dataset.deleteFile));renderFiles()}
});
const stage6OriginalRender=render;
render=function(){stage6OriginalRender();renderNotes()};
render();
renderFiles();

// STAGE 5b: task filters and planner statistics
let taskFilter="all";
function renderPlanner(){
  const now=dateKey(new Date());
  const match={all:()=>true,completed:t=>t.done,overdue:t=>!t.done&&t.date&&t.date<now,upcoming:t=>!t.done&&(!t.date||t.date>=now)};
  document.querySelectorAll("#allTasks [data-task]").forEach(box=>{
    const t=data.tasks.find(x=>x.id===box.dataset.task);
    box.closest(".task-row").hidden=!(t&&match[taskFilter](t));
  });
  const count=k=>data.tasks.filter(match[k]).length;
  document.getElementById("plannerStats").textContent=`${count("upcoming")} upcoming, ${count("overdue")} overdue, ${count("completed")} completed`;
  document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===taskFilter));
}
document.getElementById("taskFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b){taskFilter=b.dataset.filter;renderPlanner()}});

// STAGE 6b: advanced analytics
function barsHTML(rows){
  const max=Math.max(1,...rows.map(r=>r[1]));
  return rows.map(([label,mins])=>`<div class="hbar"><span>${escapeHTML(label)}</span><div class="progress-track"><div class="progress-fill" style="width:${mins/max*100}%"></div></div><strong>${formatMinutes(mins)}</strong></div>`).join("");
}
function renderAnalytics(){
  const byDay={},byCourse={},byWeekday=[0,0,0,0,0,0,0];
  data.sessions.forEach(s=>{
    const m=Number(s.minutes)||0, name=courseName(s.courseId);
    byDay[s.date]=(byDay[s.date]||0)+m;
    byCourse[name]=(byCourse[name]||0)+m;
    byWeekday[new Date(s.date+"T12:00:00").getDay()]+=m;
  });
  const ago=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
  const short=d=>d.toLocaleDateString(undefined,{day:"numeric",month:"short"});
  const weeks=[];
  for(let w=7;w>=0;w--){
    let total=0;for(let i=0;i<7;i++)total+=byDay[dateKey(ago(w*7+i))]||0;
    weeks.push([`${short(ago(w*7+6))} to ${short(ago(w*7))}`,total]);
  }
  const months=[],now=new Date();
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1), prefix=dateKey(d).slice(0,7);
    months.push([d.toLocaleDateString(undefined,{month:"short",year:"numeric"}),Object.keys(byDay).filter(k=>k.startsWith(prefix)).reduce((a,k)=>a+byDay[k],0)]);
  }
  let active=0;for(let i=0;i<30;i++)if(byDay[dateKey(ago(i))])active++;
  // A streak stays alive if you studied yesterday but not yet today
  let streak=0,i=byDay[dateKey(ago(0))]?0:1;while(byDay[dateKey(ago(i))]){streak++;i++}
  const best=Math.max(...byWeekday);
  const bestDay=best?["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][byWeekday.indexOf(best)]:"not enough data yet";
  const done=data.tasks.filter(t=>t.done).length;
  document.getElementById("habitStats").textContent=`Current streak: ${streak} day${streak===1?"":"s"}. Studied on ${active} of the last 30 days. Most productive day: ${bestDay}. Tasks: ${done} completed, ${data.tasks.length-done} pending.`;
  document.getElementById("weeklyBars").innerHTML=barsHTML(weeks);
  document.getElementById("monthlyBars").innerHTML=barsHTML(months);
  const courses=Object.entries(byCourse).sort((a,b)=>b[1]-a[1]);
  document.getElementById("courseBars").innerHTML=courses.length?barsHTML(courses):'<div class="empty-small">Save a study session to see this.</div>';
}
const batch1Render=render;
render=function(){batch1Render();renderPlanner();renderAnalytics()};
render();

// STAGE 8: smart study planner
const getPlan=()=>data.plan||(data.plan={goalHours:10,days:[1,2,3,4,5,6]});
const dayOffset=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d};
function renderSmartPlan(){
  const plan=getPlan(), sinceMonday=(new Date().getDay()+6)%7;
  // Minutes studied in the week that was w weeks ago (Monday to Sunday)
  const weekMins=w=>{const keys=Array.from({length:7},(_,i)=>dateKey(dayOffset(i-sinceMonday-7*w)));return data.sessions.filter(s=>keys.includes(s.date)).reduce((a,s)=>a+s.minutes,0)};
  const goal=plan.goalHours*60, mins=weekMins(0), met=[1,2,3,4].filter(w=>weekMins(w)>=goal).length;
  document.getElementById("goalHours").value=plan.goalHours;
  document.getElementById("goalFill").style.width=Math.min(100,mins/goal*100)+"%";
  document.getElementById("goalText").textContent=`${formatMinutes(mins)} of ${plan.goalHours}h this week. This goal was reached in ${met} of the previous 4 weeks.`;
  document.getElementById("studyDays").innerHTML=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((name,i)=>`<button class="secondary-button ${plan.days.includes((i+1)%7)?"active":""}" data-day="${(i+1)%7}" aria-pressed="${plan.days.includes((i+1)%7)}">${name}</button>`).join("");
  document.getElementById("schedule").innerHTML=Array.from({length:7},(_,i)=>{
    const d=dayOffset(i), tasks=data.tasks.filter(t=>!t.done&&t.date===dateKey(d));
    return `<div class="recent-session-row"><div class="recent-session-title">${d.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</div><div class="recent-session-meta">${tasks.map(t=>escapeHTML(t.title)).join("<br>")||(plan.days.includes(d.getDay())?"Free study day":"Rest day")}</div></div>`;
  }).join("");
  const select=document.getElementById("splitTask"), chosen=select.value;
  select.innerHTML=data.tasks.filter(t=>!t.done).map(t=>`<option value="${t.id}">${escapeHTML(t.title)}</option>`).join("");
  if(data.tasks.some(t=>!t.done&&t.id===chosen))select.value=chosen;
}
document.getElementById("goalHours").addEventListener("change",e=>{const v=Number(e.target.value);if(v>0)getPlan().goalHours=Math.min(100,v);save()});
document.getElementById("studyDays").addEventListener("click",e=>{
  const b=e.target.closest("[data-day]");if(!b)return;
  const plan=getPlan(), day=Number(b.dataset.day);
  plan.days=plan.days.includes(day)?plan.days.filter(x=>x!==day):[...plan.days,day];save();
});
document.getElementById("spreadTasks").addEventListener("click",()=>{
  const days=Array.from({length:7},(_,i)=>dayOffset(i)).filter(d=>getPlan().days.includes(d.getDay())).map(dateKey);
  if(!days.length){showToast("Choose at least one study day");return}
  const rank={High:0,Medium:1,Low:2};
  const waiting=data.tasks.filter(t=>!t.done&&(!t.date||t.date<dateKey(new Date()))).sort((a,b)=>rank[a.priority]-rank[b.priority]);
  if(!waiting.length){showToast("No unscheduled or overdue tasks");return}
  // Each task goes to the study day with the fewest open tasks
  const load=d=>data.tasks.filter(t=>!t.done&&t.date===d).length;
  waiting.forEach(t=>t.date=days.reduce((best,d)=>load(d)<load(best)?d:best));
  save();showToast(`${waiting.length} task${waiting.length===1?"":"s"} scheduled`);
});
document.getElementById("splitBtn").addEventListener("click",()=>{
  const task=data.tasks.find(t=>t.id===document.getElementById("splitTask").value);
  const steps=document.getElementById("splitSteps").value.split("\n").map(s=>s.trim()).filter(Boolean);
  if(!task||steps.length<2){showToast("Pick a task and enter at least two steps");return}
  data.tasks.splice(data.tasks.indexOf(task),1,...steps.map(step=>({...task,id:id(),title:`${task.title}: ${step}`})));
  document.getElementById("splitSteps").value="";save();showToast("Task split into steps");
});
const stage8Render=render;
render=function(){stage8Render();renderSmartPlan()};
render();

// STAGE 9: reminders (checked while the app is open)
const KINDS=["study","exam","task"];
const getReminders=()=>data.reminders||(data.reminders={study:{on:false,time:"18:00"},exam:{on:false,time:"09:00"},task:{on:false,time:"20:00"},ahead:7});
function reminderText(kind){
  const now=dateKey(new Date());
  if(kind==="study")return data.sessions.some(s=>s.date===now)?"":"You haven't logged any study time today.";
  if(kind==="task"){const n=data.tasks.filter(t=>!t.done&&t.date&&t.date<=now).length;return n?`${n} task${n===1?" is":"s are"} due or overdue.`:""}
  return data.exams.filter(x=>daysUntil(x.date)>=0&&daysUntil(x.date)<=getReminders().ahead).map(x=>`${x.title}: ${countdownText(daysUntil(x.date)).toLowerCase()}`).join(", ");
}
async function notify(body){
  showToast(body);
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  try{
    // Phones need notifications to go through the service worker
    const reg=await navigator.serviceWorker?.getRegistration();
    if(reg)await reg.showNotification("StudySpace",{body,icon:"icon.svg"});else new Notification("StudySpace",{body,icon:"icon.svg"});
  }catch{}
}
function checkReminders(){
  const now=new Date(), clock=now.toTimeString().slice(0,5), due=[];
  KINDS.forEach(kind=>{
    const r=getReminders()[kind], key=`studyspace-reminded-${kind}`, stamp=`${dateKey(now)} ${r.time}`;
    if(!r.on||!r.time||clock<r.time||localStorage.getItem(key)===stamp)return;
    const text=reminderText(kind);
    if(text){due.push(text);localStorage.setItem(key,stamp)}
  });
  if(due.length)notify(due.join(" "));
}
function renderReminders(){
  const r=getReminders();
  KINDS.forEach(k=>{document.getElementById(k+"On").checked=r[k].on;document.getElementById(k+"Time").value=r[k].time});
  document.getElementById("examAhead").value=r.ahead;
  document.getElementById("notifyStatus").textContent=!("Notification" in window)?"This browser can't show notifications. Reminders appear inside the app.":Notification.permission==="granted"?"Notifications are allowed.":Notification.permission==="denied"?"Notifications are blocked in your browser settings. Reminders appear inside the app.":"Without permission, reminders only appear inside the app.";
}
KINDS.forEach(k=>["On","Time"].forEach(part=>document.getElementById(k+part).addEventListener("change",e=>{
  if(part==="On")getReminders()[k].on=e.target.checked;else getReminders()[k].time=e.target.value;
  save();checkReminders();
})));
document.getElementById("examAhead").addEventListener("change",e=>{const n=Number(e.target.value);if(n>=1)getReminders().ahead=Math.min(60,Math.round(n));save()});
document.getElementById("allowNotify").addEventListener("click",async()=>{if("Notification" in window)await Notification.requestPermission();renderReminders()});
const stage9Render=render;
render=function(){stage9Render();renderReminders()};
render();
checkReminders();
setInterval(checkReminders,30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkReminders()});

// STAGE 11: revision system
const GAPS=[1,3,7,14,30]; // days until the next revision
const getRevision=()=>data.revision||(data.revision={topics:[],cards:[],tests:[]});
let cardIndex=0, cardFlipped=false;
const byId=x=>document.getElementById(x);
const del=(kind,x)=>`<button class="secondary-button" data-rev="delete" data-kind="${kind}" data-id="${x}">Delete</button>`;
const row=(title,meta,actions)=>`<div class="recent-session-row"><div class="file-name"><div class="recent-session-title">${title}</div><div class="recent-session-meta">${meta}</div></div><div class="file-actions">${actions}</div></div>`;
function renderRevision(){
  const r=getRevision();
  const course=byId("topicCourse"), chosen=course.value;
  course.innerHTML=courseOptions();course.value=data.courses.some(c=>c.id===chosen)?chosen:"";
  ["cardTopic","testTopic"].forEach(s=>{const el=byId(s), v=el.value;el.innerHTML=r.topics.map(t=>`<option value="${t.id}">${escapeHTML(t.name)}</option>`).join("");if(r.topics.some(t=>t.id===v))el.value=v});
  const name=x=>r.topics.find(t=>t.id===x)?.name||"";
  byId("topicRows").innerHTML=r.topics.slice().sort((a,b)=>a.due.localeCompare(b.due)).map(t=>{
    const scores=r.tests.filter(x=>x.topicId===t.id).slice(-2), avg=scores.length?scores.reduce((a,x)=>a+x.score/x.max,0)/scores.length:1;
    const due=daysUntil(t.due), weak=t.struggling||avg<0.6;
    return row(escapeHTML(t.name)+(weak?' <span class="priority-tag priority-high">Needs revision</span>':""),`${escapeHTML(courseName(t.courseId))}. ${due<=0?"Due now":"Next revision in "+due+" day"+(due===1?"":"s")}`,`<button class="secondary-button" data-rev="good" data-id="${t.id}">Went well</button><button class="secondary-button" data-rev="hard" data-id="${t.id}">Struggled</button>${del("topics",t.id)}`);
  }).join("")||'<div class="empty-small">Add a topic to start a revision schedule.</div>';
  const cards=r.cards.filter(c=>c.topicId===byId("cardTopic").value);
  cardIndex=cards.length?cardIndex%cards.length:0;
  const card=cards[cardIndex];
  byId("cardView").innerHTML=card?`<div class="flashcard"><p>${escapeHTML(card.front)}</p>${cardFlipped?`<strong>${escapeHTML(card.back)}</strong>`:""}</div><div class="filter-row"><button class="secondary-button" data-rev="flip">${cardFlipped?"Hide":"Show"} answer</button><button class="secondary-button" data-rev="next">Next (${cardIndex+1} of ${cards.length})</button>${del("cards",card.id)}</div>`:'<div class="empty-small">No cards for this topic yet.</div>';
  byId("testRows").innerHTML=r.tests.slice().reverse().slice(0,10).map(x=>row(`${escapeHTML(name(x.topicId))}: ${x.score}/${x.max} (${Math.round(x.score/x.max*100)}%)`,x.date,del("tests",x.id))).join("");
}
byId("page-revision").addEventListener("click",e=>{
  const b=e.target.closest("[data-rev]");if(!b)return;
  const r=getRevision(), {rev,kind,id:itemId}=b.dataset;
  if(rev==="flip"){cardFlipped=!cardFlipped;renderRevision();return}
  if(rev==="next"){cardIndex++;cardFlipped=false;renderRevision();return}
  if(rev==="delete"){
    if(!confirm(kind==="topics"?"Delete this topic with its cards and test scores?":"Delete this item?"))return;
    r[kind]=r[kind].filter(x=>x.id!==itemId);
    if(kind==="topics"){r.cards=r.cards.filter(x=>x.topicId!==itemId);r.tests=r.tests.filter(x=>x.topicId!==itemId)}
  }else{
    const t=r.topics.find(x=>x.id===itemId);if(!t)return;
    t.struggling=rev==="hard";
    t.step=t.struggling?0:Math.min(GAPS.length,t.step+1);
    const next=new Date();next.setDate(next.getDate()+GAPS[Math.max(0,t.step-1)]);
    t.due=dateKey(next);
  }
  save();
});
byId("cardTopic").addEventListener("change",()=>{cardIndex=0;cardFlipped=false;renderRevision()});
function onSubmit(formId,handler){byId(formId).addEventListener("submit",e=>{e.preventDefault();if(handler(getRevision())===false)return;e.target.querySelectorAll("input").forEach(i=>i.value="");save()})}
onSubmit("topicForm",r=>{const name=byId("topicName").value.trim();if(!name)return false;r.topics.push({id:id(),name,courseId:byId("topicCourse").value,step:0,due:dateKey(new Date())})});
onSubmit("cardForm",r=>{const topicId=byId("cardTopic").value;if(!topicId){showToast("Add a topic first");return false}r.cards.push({id:id(),topicId,front:byId("cardFront").value.trim(),back:byId("cardBack").value.trim()})});
onSubmit("testForm",r=>{
  const topicId=byId("testTopic").value, score=Number(byId("testScore").value), max=Number(byId("testMax").value);
  if(!topicId||score>max){showToast(topicId?"Score cannot be higher than the total":"Add a topic first");return false}
  r.tests.push({id:id(),topicId,score,max,date:dateKey(new Date())});
});
const stage11Render=render;
render=function(){stage11Render();renderRevision()};
render();

// STAGE 12: personalisation
function getPrefs(){return data.prefs||(data.prefs={name:"",accent:"",layout:"",focus:25,rest:5})}
function focusMin(){return getPrefs().focus}
function breakMin(){return getPrefs().rest}
function renderPrefs(){
  const p=getPrefs();
  document.body.dataset.accent=p.accent;document.body.dataset.layout=p.layout;
  [["prefName",p.name],["prefAccent",p.accent],["prefLayout",p.layout],["prefFocus",p.focus],["prefBreak",p.rest]].forEach(([field,value])=>document.getElementById(field).value=value);
  document.querySelector("#page-dashboard h1").textContent=p.name?`Good to see you, ${p.name}`:"Good to see you";
  document.querySelector(".profile strong").textContent=p.name||"My workspace";
  document.querySelector(".avatar").textContent=(p.name||"S").slice(0,1).toUpperCase();
}
document.getElementById("prefsForm").addEventListener("submit",e=>{
  e.preventDefault();
  const value=field=>document.getElementById(field).value;
  data.prefs={name:value("prefName").trim(),accent:value("prefAccent"),layout:value("prefLayout"),focus:Math.round(Number(value("prefFocus"))),rest:Math.round(Number(value("prefBreak")))};
  // Apply new lengths now unless a session is in progress
  if(!timerState.running&&!timerState.elapsed)timerState.phaseSeconds=(timerState.phase==="focus"?focusMin():breakMin())*60;
  save();showToast("Preferences saved");
});
const stage12Render=render;
render=function(){stage12Render();renderPrefs()};
render();

// STAGE 13: backup, restore points and reports
const POINTS="studyspace-restore-points";
const readPoints=()=>{try{return JSON.parse(localStorage.getItem(POINTS))||[]}catch{return []}};
function addRestorePoint(label){
  let points=[{label,at:new Date().toISOString(),data},...readPoints()].slice(0,3);
  while(points.length){try{localStorage.setItem(POINTS,JSON.stringify(points));return true}catch{points.pop()}}
  return false;
}
// Rejects anything that isn't shaped like StudySpace data
function isValidData(d){
  const list=(x,test)=>Array.isArray(x)&&x.every(i=>i&&typeof i==="object"&&test(i));
  const text=v=>typeof v==="string", optional=(x,test)=>x===undefined||list(x,test);
  const safe=(v,key)=>{
    if(Array.isArray(v))return v.every(x=>safe(x));
    if(v&&typeof v==="object")return Object.entries(v).every(([k,x])=>safe(x,k));
    if(["id","courseId","topicId"].includes(key))return text(v)&&/^[\w-]*$/.test(v);
    if(["date","due"].includes(key))return v===""||/^\d{4}-\d\d-\d\d$/.test(v);
    if(["minutes","progress","score","max","step","updated","focus","rest","ahead","goalHours"].includes(key))return Number.isFinite(v);
    return true;
  };
  return !!d&&list(d.courses,c=>text(c.name))&&list(d.tasks,t=>text(t.title))&&list(d.sessions,s=>text(s.date))
    &&optional(d.exams,x=>text(x.title)&&text(x.date)&&x.date!=="")&&optional(d.notes,n=>text(n.title)&&text(n.body))
    &&(!d.revision||(list(d.revision.topics,t=>text(t.name)&&text(t.due))&&list(d.revision.cards,c=>text(c.front))&&list(d.revision.tests,t=>t.max>0)))
    &&(!d.reminders||["study","exam","task"].every(k=>d.reminders[k]))&&safe(d);
}
function download(name,content,type){
  const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement("a");
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const asDataURL=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)});
function renderBackup(){
  const last=localStorage.getItem("studyspace-last-backup");
  document.getElementById("lastBackup").textContent=last?`Last backup exported: ${new Date(last).toLocaleString()}`:"You haven't exported a backup yet.";
  document.getElementById("restorePoint").innerHTML=readPoints().map((p,i)=>`<option value="${i}">${escapeHTML(p.label)}, ${new Date(p.at).toLocaleString()}</option>`).join("")||'<option value="">No restore points yet</option>';
}
document.getElementById("exportBtn").addEventListener("click",async()=>{
  try{
    const files=[];
    for(const f of await fileStore("readonly",s=>s.getAll()))files.push({id:f.id,name:f.name,size:f.size,added:f.added,content:await asDataURL(f.blob)});
    download(`studyspace-backup-${dateKey(new Date())}.json`,JSON.stringify({app:"StudySpace",version:2,exportedAt:new Date().toISOString(),data,files}),"application/json");
    localStorage.setItem("studyspace-last-backup",new Date().toISOString());renderBackup();showToast(`Backup exported with ${files.length} file${files.length===1?"":"s"}`);
  }catch{showToast("Backup failed. Your data has not changed.")}
});
function replaceData(next){
  if(!addRestorePoint("Before restore")&&!confirm("A restore point could not be saved. Continue without it?"))return false;
  localStorage.setItem(KEY,JSON.stringify(next));return true;
}
document.getElementById("importFile").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const parsed=JSON.parse(await file.text()), incoming=parsed.data||parsed, files=parsed.files||[];
    const goodFile=f=>/^[\w-]+$/.test(f.id)&&typeof f.name==="string"&&String(f.content).startsWith("data:");
    if(!isValidData(incoming)||!Array.isArray(files)||!files.every(goodFile))throw new Error("Invalid backup");
    if(confirm(`Restore this backup? It has ${incoming.courses.length} courses, ${incoming.tasks.length} tasks and ${files.length} files, and will replace your current data.`)){
      for(const f of files){
        const blob=await (await fetch(f.content)).blob();
        await fileStore("readwrite",s=>s.put({id:f.id,name:f.name,size:blob.size,added:Number(f.added)||Date.now(),blob}));
      }
      if(replaceData(incoming))location.reload();
    }
  }catch{showToast("That backup could not be restored")}
  e.target.value="";
});
document.getElementById("restoreBtn").addEventListener("click",()=>{
  const point=readPoints()[document.getElementById("restorePoint").value];
  if(point&&confirm("Replace your current data with this restore point?")&&replaceData(point.data))location.reload();
});
document.getElementById("reportBtn").addEventListener("click",()=>{
  // The leading apostrophe stops spreadsheets running text as a formula
  const cell=v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
  const rows=[["Date","Course","Minutes","Type"],...data.sessions.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(s=>[s.date,courseName(s.courseId),s.minutes,s.mode||"Study"])];
  download(`studyspace-report-${dateKey(new Date())}.csv`,rows.map(r=>r.map(cell).join(",")).join("\n"),"text/csv");
});
if(!readPoints().some(p=>dateKey(new Date(p.at))===dateKey(new Date())))addRestorePoint("Daily copy");
// Ask the browser not to clear this data when storage runs low
navigator.storage?.persist?.().catch(()=>{});
renderBackup();
