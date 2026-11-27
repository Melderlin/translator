/* Translator Dream Tool v2 — ES5, no frameworks, no runtime search. */
(function () {
  var catalog = null, terms = [], selectedDiscipline = "propedeutics", selectedTopic = "", selectedLetter = "", selectedTerm = "";
  var status = document.getElementById("status"), disciplineNav = document.getElementById("discipline-nav");
  var topicScreen = document.getElementById("topic-screen"), glossaryScreen = document.getElementById("glossary-screen");
  var topicGrid = document.getElementById("topic-grid"), termList = document.getElementById("term-list");
  var letterNav = document.getElementById("letter-nav"), empty = document.getElementById("empty");
  var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function esc(v) { return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function allTopics() { var out=[], i,j; for(i=0;i<catalog.disciplines.length;i++){for(j=0;j<catalog.disciplines[i].topics.length;j++){out.push(catalog.disciplines[i].topics[j]);}} return out; }
  function discipline(id) { var i; for(i=0;i<catalog.disciplines.length;i++){if(catalog.disciplines[i].id===id)return catalog.disciplines[i];} return catalog.disciplines[0]; }
  function topic(id) { var a=allTopics(),i; for(i=0;i<a.length;i++){if(a[i].id===id)return a[i];} return null; }
  function term(id) { var i; for(i=0;i<terms.length;i++){if(terms[i].id===id)return terms[i];} return null; }
  function letterOf(t) { var c=String(t.term_en||"").charAt(0).toUpperCase(); return LETTERS.indexOf(c)>=0?c:"#"; }
  function scopedTerms() { var out=[],i; for(i=0;i<terms.length;i++){if(terms[i].glossary===selectedTopic)out.push(terms[i]);} out.sort(function(a,b){return a.term_en.toLowerCase()<b.term_en.toLowerCase()?-1:1;}); return out; }
  function availableLetters(list) { var seen={},out=[],i,c; for(i=0;i<list.length;i++)seen[letterOf(list[i])]=1; for(i=0;i<LETTERS.length;i++){c=LETTERS.charAt(i);if(seen[c])out.push(c);} if(seen["#"])out.push("#"); return out; }
  function renderDisciplines() {
    var html="",i,d; for(i=0;i<catalog.disciplines.length;i++){d=catalog.disciplines[i]; html+='<button class="discipline-card '+(selectedDiscipline===d.id?'active':'')+'" data-action="discipline" data-id="'+esc(d.id)+'" style="--tile:'+esc(d.color)+'"><span class="discipline-icon">'+esc(d.icon)+'</span><span class="discipline-name">'+esc(d.name)+'</span><small>'+esc(d.subtitle)+'</small></button>';}
    disciplineNav.innerHTML=html;
  }
  function renderTopics() {
    var d=discipline(selectedDiscipline), html="",i,t,count;
    document.getElementById("discipline-title").innerHTML=esc(d.name);
    document.getElementById("discipline-description").innerHTML="Выбери нужный тематический глоссарий";
    for(i=0;i<d.topics.length;i++){t=d.topics[i];count=0;var j;for(j=0;j<terms.length;j++){if(terms[j].glossary===t.id)count++;}
      html+='<button class="topic-card" data-action="topic" data-id="'+esc(t.id)+'" style="--tile:'+esc(t.color||d.color)+'"><span class="topic-icon">'+esc(t.icon||"✚")+'</span><span class="topic-copy"><strong>'+esc(t.name)+'</strong><small>'+count+' терминов · '+esc(t.short||"ГЛОССАРИЙ")+'</small></span><span class="topic-arrow">›</span></button>';
    }
    topicGrid.innerHTML=html; topicScreen.hidden=false; glossaryScreen.hidden=true;
  }
  function renderLetters(list) {
    var chars=availableLetters(list),html='<button class="letter-button '+(!selectedLetter?'active':'')+'" data-action="letter" data-letter="">ВСЕ</button>',i,c,n;
    for(i=0;i<chars.length;i++){c=chars[i];n=0;for(var j=0;j<list.length;j++)if(letterOf(list[j])===c)n++;html+='<button class="letter-button '+(selectedLetter===c?'active':'')+'" data-action="letter" data-letter="'+c+'">'+c+'<small>'+n+'</small></button>';}
    letterNav.innerHTML=html;
  }
  function relatedMarkup(t) { var html="",i,r; for(i=0;i<(t.related||[]).length;i++){r=term(t.related[i]);if(r)html+='<button class="related-chip" data-action="open-term" data-id="'+esc(r.id)+'"><b>'+esc(r.term_en)+'</b><small>'+esc(r.term_ru)+'</small></button>';} return html; }
  function termMarkup(t) {
    var open=selectedTerm===t.id,html='<article class="term-card '+(open?'expanded':'')+'"><button class="term-trigger" data-action="open-term" data-id="'+esc(t.id)+'" aria-expanded="'+(open?'true':'false')+'"><span class="term-word"><b>'+esc(t.term_en)+'</b><strong>'+esc(t.term_ru)+'</strong>'+(t.pronunciation_ru?'<small>🔊 '+esc(t.pronunciation_ru)+'</small>':'')+'</span><span class="term-plus">'+(open?'−':'+')+'</span></button>';
    if(open){html+='<div class="term-expanded">'+(t.definition_ru?'<p>'+esc(t.definition_ru)+'</p>':'')+(t.tags&&t.tags.length?'<div class="tag-row">'+t.tags.slice(0,6).map(function(x){return '<span>'+esc(x)+'</span>';}).join("")+'</div>':'')+(relatedMarkup(t)?'<div class="related-title">СВЯЗАННЫЕ ТЕРМИНЫ</div><div class="related-row">'+relatedMarkup(t)+'</div>':'')+'</div>';}
    return html+'</article>';
  }
  function renderGlossary() {
    var t=topic(selectedTopic),d=discipline(selectedDiscipline),list=scopedTerms(),shown=[],i;
    if(!t){renderTopics();return;}
    document.getElementById("topic-title").innerHTML=esc(t.name);
    document.getElementById("topic-summary").innerHTML=list.length+" терминов · нажми на карточку, чтобы увидеть перевод и пояснение";
    document.getElementById("current-discipline").innerHTML=esc(d.name);
    renderLetters(list);
    for(i=0;i<list.length;i++)if(!selectedLetter||letterOf(list[i])===selectedLetter)shown.push(list[i]);
    var html="";for(i=0;i<shown.length;i++)html+=termMarkup(shown[i]);termList.innerHTML=html;empty.hidden=shown.length>0;
    topicScreen.hidden=true;glossaryScreen.hidden=false;
  }
  function navigateTopic(id) { selectedTopic=id;selectedLetter="";selectedTerm="";renderGlossary();window.location.hash="topic="+encodeURIComponent(id);window.scrollTo(0,0); }
  function onClick(e) {
    var n=e.target;while(n&&n!==document&&!n.getAttribute("data-action"))n=n.parentNode;if(!n||n===document)return;
    var action=n.getAttribute("data-action"),id=n.getAttribute("data-id");
    if(action==="discipline"){selectedDiscipline=id;selectedTopic="";selectedTerm="";document.body.className="topics-mode";renderDisciplines();renderTopics();window.location.hash="discipline="+encodeURIComponent(id);window.scrollTo(0,0);}
    if(action==="topic"){document.body.className="glossary-mode";navigateTopic(id);}
    if(action==="letter"){selectedLetter=n.getAttribute("data-letter")||"";selectedTerm="";renderGlossary();}
    if(action==="open-term"){selectedTerm=selectedTerm===id?"":id;renderGlossary();}
  }
  document.addEventListener("click",onClick,false);
  document.getElementById("back-topics").addEventListener("click",function(){selectedTopic="";selectedTerm="";document.body.className="topics-mode";renderTopics();window.location.hash="discipline="+encodeURIComponent(selectedDiscipline);window.scrollTo(0,0);});
  document.getElementById("back-disciplines").addEventListener("click",function(){selectedTopic="";selectedTerm="";document.body.className="home-mode";topicScreen.hidden=true;glossaryScreen.hidden=true;renderDisciplines();window.location.hash="";window.scrollTo(0,0);});
  function load() {
    var jobs=[],legacy=catalog.legacy_files||[],topics=allTopics(),i;
    for(i=0;i<legacy.length;i++)jobs.push({file:legacy[i].file,legacy:legacy[i].legacy});
    for(i=0;i<topics.length;i++)if(topics[i].file)jobs.push({file:topics[i].file,topic:topics[i].id});
    jobs.push({file:"starter-terms.json",starter:true});
    var pending=jobs.length,parts=new Array(jobs.length),failed=false;
    for(i=0;i<jobs.length;i++)(function(index){var x=new XMLHttpRequest();x.open("GET","data/"+jobs[index].file,true);x.onreadystatechange=function(){if(x.readyState!==4||failed)return;if(x.status>=200&&x.status<300){try{parts[index]=JSON.parse(x.responseText);pending--;if(!pending)finish(jobs);}catch(err){failed=true;status.innerHTML="Ошибка данных "+esc(jobs[index].file)+": "+esc(err.message);}}else{failed=true;status.innerHTML="Не удалось загрузить "+esc(jobs[index].file)+" (HTTP "+x.status+").";}};x.onerror=function(){failed=true;status.innerHTML="Ошибка сети при загрузке "+esc(jobs[index].file);};x.send(null);}(i));
    function finish(meta){var j,k,item,legacyMap={};for(j=0;j<topics.length;j++)if(topics[j].legacy)for(k=0;k<topics[j].legacy.length;k++)legacyMap[topics[j].legacy[k]]=topics[j].id;
      terms=[];for(j=0;j<parts.length;j++){for(k=0;k<parts[j].length;k++){item=parts[j][k];if(meta[j].legacy)item.glossary=legacyMap[meta[j].legacy];terms.push(item);}}
      status.hidden=true;document.body.className="home-mode";renderDisciplines();topicScreen.hidden=true;glossaryScreen.hidden=true;
    }
  }
  var request=new XMLHttpRequest();request.open("GET","data/glossaries.json",true);request.onreadystatechange=function(){if(request.readyState!==4)return;if(request.status>=200&&request.status<300){try{catalog=JSON.parse(request.responseText);load();}catch(e){status.innerHTML="Ошибка каталога: "+esc(e.message);}}else status.innerHTML="Не удалось загрузить каталог (HTTP "+request.status+").";};request.onerror=function(){status.innerHTML="Нет соединения с каталогом.";};request.send(null);
}());