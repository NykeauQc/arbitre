const $=id=>document.getElementById(id);
const KEY="arbitre_pwa_v1";
let state=load(), pace=[], timerSeconds=0, timerInterval=null, running=false;
function blank(){return {info:{teamA:"Équipe A",teamB:"Équipe B",date:new Date().toISOString().slice(0,10),venue:"",playersA:"",playersB:""},scoreA:0,scoreB:0,impros:[],penalties:[],stars:{A:"",B:"",match:""},notes:"",categories:$("categoryBank")?.value||"",created:new Date().toISOString()}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{current:null,archives:[]}}catch{return {current:null,archives:[]}}}
function ensure(){if(!state.current)state.current=blank();return state.current}
function persist(){localStorage.setItem(KEY,JSON.stringify(state))}
function download(name,content,type="application/json"){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function safeName(s){return (s||"match").replace(/[^a-z0-9-_]/gi,"_")}
function fill(){let m=ensure();$("teamA").value=m.info.teamA;$("teamB").value=m.info.teamB;$("matchDate").value=m.info.date;$("venue").value=m.info.venue;$("playersA").value=m.info.playersA;$("playersB").value=m.info.playersB;$("scoreA").textContent=m.scoreA;$("scoreB").textContent=m.scoreB;$("labelA").textContent=m.info.teamA;$("labelB").textContent=m.info.teamB;$("starA").value=m.stars.A;$("starB").value=m.stars.B;$("starMatch").value=m.stars.match;$("matchNotes").value=m.notes;$("categoryBank").value=m.categories||defaultCategories();renderImpros();renderPenalties();renderArchives()}
function defaultCategories(){return "Personnage imposé\nAmbiance musicale\nRetour de personnage\nÀ la manière sitcom\nGoofy contre dramatique\nVidéo-clip\nGladiateur\nSpotted\nRéplique de l'équipe\nParodie de film\nQuick-change\nAccessoire imposé\nAu pied de la lettre\nConférence de presse\nDébat\nFin alternative\nHuis clos\nFusillade groupée\nCaméléon\nDéjà vu"}
function collect(){let m=ensure();m.info={teamA:$("teamA").value||"Équipe A",teamB:$("teamB").value||"Équipe B",date:$("matchDate").value,venue:$("venue").value,playersA:$("playersA").value,playersB:$("playersB").value};m.stars={A:$("starA").value,B:$("starB").value,match:$("starMatch").value};m.notes=$("matchNotes").value;m.categories=$("categoryBank").value;persist();$("labelA").textContent=m.info.teamA;$("labelB").textContent=m.info.teamB}
function changeScore(t,d){let m=ensure();m["score"+t]=Math.max(0,m["score"+t]+d);$("score"+t).textContent=m["score"+t];persist()}
function renderImpros(){let m=ensure();$("improList").innerHTML=m.impros.length?m.impros.map((x,i)=>`<div class="impro"><strong>${i+1}. ${esc(x.nature)} — ${esc(x.type)}</strong><div class="meta">${esc(x.theme||"Sans thème")} · ${esc(x.duration||"Durée non précisée")} · Gagnant : ${esc(x.winner||"À déterminer")}</div><div class="actions"><button class="small secondary" onclick="editImpro(${i})">Modifier</button><button class="small danger" onclick="deleteImpro(${i})">Supprimer</button></div></div>`).join(""):'<div class="empty">Aucune improvisation enregistrée.</div>'}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function addImpro(){let m=ensure();m.impros.push({nature:$("improNature").value,type:$("improType").value,theme:$("improTheme").value,duration:$("improDuration").value,winner:$("improWinner").value});$("improNum").value=m.impros.length+1;$("improTheme").value="";$("improWinner").value="";persist();renderImpros()}
function editImpro(i){let m=ensure(),x=m.impros[i];let w=prompt("Gagnant : A, B, Nul ou vide",x.winner||"");if(w===null)return;x.winner=["A","B","Nul"].includes(w)?w:"";let t=prompt("Thème / catégorie",x.theme||"");if(t!==null)x.theme=t;persist();renderImpros()}
function deleteImpro(i){if(confirm("Supprimer cette improvisation ?")){ensure().impros.splice(i,1);persist();renderImpros()}}
function addPenalty(){let m=ensure(),name=$("penName").value.trim();if(!name){alert("Entre le nom de la pénalité.");return}m.penalties.push({team:$("penTeam").value,player:$("penPlayer").value,name,severity:$("penSeverity").value,impro:$("penImpro").value,note:$("penNote").value});["penPlayer","penName","penImpro","penNote"].forEach(id=>$(id).value="");persist();renderPenalties()}
function renderPenalties(){let p=ensure().penalties;$("penaltyList").innerHTML=p.length?p.map((x,i)=>`<div class="rowitem"><div><b>${esc(x.name)}</b><div class="muted">${x.team==="A"?esc(ensure().info.teamA):esc(ensure().info.teamB)} · ${esc(x.player||"Joueur non précisé")} · ${esc(x.severity)} ${x.impro?"· Impro "+esc(x.impro):""}<br>${esc(x.note||"")}</div></div><button class="small danger" onclick="deletePenalty(${i})">Retirer</button></div>`).join(""):'Aucune pénalité.'}
function deletePenalty(i){ensure().penalties.splice(i,1);persist();renderPenalties()}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function generate(){
 let n=Math.max(2,Math.min(40,parseInt($("paceCount").value)||11)),first=$("firstType").value,start=$("startNature").value,seq=null;
 let firstNature=first==="square"?"Comparée":start;
 for(let attempt=0;attempt<20000;attempt++){
  let natures=Array.from({length:n},(_,i)=>i%2===0?firstNature:(firstNature==="Mixte"?"Comparée":"Mixte"));
  let pools={Mixte:[],Comparée:[]};
  for(let nat of ["Mixte","Comparée"]){
   let positions=natures.map((v,i)=>v===nat?i:-1).filter(i=>i>=0);
   let specialFirst=positions.includes(0)&&first==="fusillade";
   let squareFirst=positions.includes(0)&&first==="square";
   let total=positions.length-(specialFirst?1:0);
   let catTarget=Math.round(positions.length*(nat==="Mixte"?.6:.4));
   if(specialFirst)catTarget=Math.round(total*(nat==="Mixte"?.6:.4));
   if(squareFirst)catTarget=Math.max(1,catTarget);
   catTarget=Math.min(total,catTarget);
   let remainingCat=catTarget-(squareFirst?1:0);
   let remainingFree=total-(squareFirst?1:0)-remainingCat;
   pools[nat]=shuffle([...Array(remainingCat).fill("Catégorie"),...Array(remainingFree).fill("Libre")]);
  }
  let used={Mixte:0,Comparée:0},candidate=[];
  for(let i=0;i<n;i++){
   let nat=natures[i],type;
   if(i===0&&first==="square")type="Comparée au carré";
   else if(i===0&&first==="fusillade")type="Fusillade";
   else type=pools[nat][used[nat]++];
   candidate.push({nature:nat,type});
  }
  let valid=true;
  for(let i=2;i<n;i++){
   let a=candidate[i].type,b=candidate[i-1].type,c=candidate[i-2].type;
   if(["Libre","Catégorie"].includes(a)&&a===b&&b===c){valid=false;break}
  }
  if(valid){seq=candidate;break}
 }
 if(!seq){alert("Je n'arrive pas à combiner les ratios et les contraintes pour ce nombre d'improvisations. Essaie un nombre différent.");return}
 let cats=$("categoryBank").value.split("\n").map(s=>s.trim()).filter(Boolean);
 pace=seq.map(x=>({...x,theme:x.type==="Catégorie"?(cats[Math.floor(Math.random()*cats.length)]||"Catégorie à choisir"):x.type==="Fusillade"?"Fusillade":x.type==="Comparée au carré"?"Comparée au carré":"Libre",duration:$("paceDuration").value||"3 min"}));
 let count={Mixte:{c:0,l:0},Comparée:{c:0,l:0}};
 pace.forEach(x=>{if(x.type==="Catégorie")count[x.nature].c++;if(x.type==="Libre")count[x.nature].l++});
 $("paceStats").innerHTML=`<span>Mixte : ${count.Mixte.c} catégories / ${count.Mixte.l} libres</span><span>Comparée : ${count.Comparée.c} catégories / ${count.Comparée.l} libres</span>`;
 $("paceList").innerHTML=pace.map((x,i)=>`<div class="rowitem"><div><b>${i+1}. ${x.nature} — ${x.type}</b><div class="muted">${esc(x.theme)} · ${esc(x.duration)}</div></div><span class="pill">${x.type==="Libre"?"L":x.type==="Catégorie"?"À":x.type==="Fusillade"?"F":"CA"}</span></div>`).join("");
}
function archiveCurrent(){collect();let m=ensure();m.archivedAt=new Date().toISOString();state.archives.unshift(JSON.parse(JSON.stringify(m)));state.current=blank();persist();fill();alert("Match archivé.");}
function renderArchives(){$("archiveList").innerHTML=state.archives.length?state.archives.map((m,i)=>`<div class="rowitem"><div><b>${esc(m.info.teamA)} ${m.scoreA} — ${m.scoreB} ${esc(m.info.teamB)}</b><div class="muted">${esc(m.info.date||"Date inconnue")} · ${m.impros.length} impro(s)</div></div><div class="actions"><button class="small secondary" onclick="exportArchive(${i})">JSON</button><button class="small danger" onclick="removeArchive(${i})">X</button></div></div>`).join(""):'<div class="empty">Aucun match archivé.</div>'}
function exportArchive(i){let m=state.archives[i];download(`ARBITRE_${safeName(m.info.teamA)}_${safeName(m.info.teamB)}.json`,JSON.stringify(m,null,2))}
function removeArchive(i){if(confirm("Supprimer définitivement cette archive ?")){state.archives.splice(i,1);persist();renderArchives()}}
function exportCurrent(){collect();let m=ensure();download(`ARBITRE_${safeName(m.info.teamA)}_${safeName(m.info.teamB)}.json`,JSON.stringify(m,null,2))}
function exportAll(){download("ARBITRE_archives.json",JSON.stringify(state.archives,null,2))}
function timerDisplay(){let s=timerSeconds;$("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function startTimer(){if(running)return;let total=Math.max(1,parseInt($("minutes").value)||3)*60;if(timerSeconds===0)timerSeconds=total;running=true;$("timerStatus").textContent="En cours";timerInterval=setInterval(()=>{timerSeconds=Math.max(0,timerSeconds-1);timerDisplay();if(timerSeconds===0){pauseTimer();$("timerStatus").textContent="Temps écoulé";if(navigator.vibrate)navigator.vibrate([250,100,250]);}},1000)}
function pauseTimer(){running=false;clearInterval(timerInterval);$("timerStatus").textContent="En pause"}
function resetTimer(){pauseTimer();timerSeconds=Math.max(1,parseInt($("minutes").value)||3)*60;timerDisplay();$("timerStatus").textContent="Prêt"}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll("section").forEach(x=>x.classList.toggle("active",x.id===b.dataset.tab))}));
$("newMatch").onclick=()=>{if(confirm("Créer un nouveau match ? Pense à archiver le match actuel avant.")){state.current=blank();persist();fill()}};
$("saveMatch").onclick=$("saveMatch2").onclick=()=>{collect();alert("Match enregistré sur cet appareil.")};
$("addImpro").onclick=addImpro;$("addPenalty").onclick=addPenalty;$("generatePace").onclick=generate;
$("sendPace").onclick=()=>{if(!pace.length){alert("Génère d'abord un pacing.");return}let m=ensure();pace.forEach(x=>m.impros.push({...x,winner:""}));persist();renderImpros();alert("Pacing ajouté au match.")};
$("saveCategories").onclick=()=>{collect();alert("Banque enregistrée.")};
$("archiveCurrent").onclick=archiveCurrent;$("exportCurrent").onclick=exportCurrent;$("exportAll").onclick=$("backupAll").onclick=exportAll;
$("startTimer").onclick=startTimer;$("pauseTimer").onclick=pauseTimer;$("resetTimer").onclick=resetTimer;
$("importFile").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(Array.isArray(data))state.archives=data;else if(data.archives){state=data}else throw Error();persist();fill();alert("Sauvegarde importée.")}catch{alert("Fichier JSON invalide.")}};
fill();resetTimer();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
