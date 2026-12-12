"use strict";
const LEVELS={easy:{max:50,attempts:10,label:"Easy"},
              medium:{max:100,attempts:8,label:"Medium"},
              hard:{max:500,attempts:10,label:"Hard"}};
const KEY="tousi-number-guessing-v1";
let records={best:{},won:0};
try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.best)records=r;}catch(e){}
let game=null;
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem(KEY,JSON.stringify(records));}catch(e){}}
function scoreFor(level,guessesUsed){
  // Base by range size, minus a penalty per extra guess; never below 10.
  return Math.max(10,Math.round(Math.log2(LEVELS[level].max)*20)-(guessesUsed-1)*15);
}
function start(level){
  const cfg=LEVELS[level];
  game={level,secret:1+Math.floor(Math.random()*cfg.max),left:cfg.attempts,used:0,
        lo:1,hi:cfg.max,over:false,history:[]};
  document.querySelectorAll("#levels button").forEach(b=>b.classList.toggle("active",b.dataset.level===level));
  $("feedback").textContent="I am thinking of a number between 1 and "+cfg.max;
  $("hint").textContent="You have "+cfg.attempts+" attempts. The green zone shows where the number can still be.";
  $("err").textContent="";$("guess").value="";$("guess").disabled=false;$("guessBtn").disabled=false;
  $("again").hidden=true;$("minLabel").textContent="1";$("maxLabel").textContent=cfg.max;
  render();$("guess").focus();
}
function render(){
  if(!game)return;
  const cfg=LEVELS[game.level];
  $("left").textContent=game.left;
  $("used").textContent=game.used;
  $("scoreNow").textContent=game.over?"—":scoreFor(game.level,game.used+1);
  $("best").textContent=records.best[game.level]||"—";
  $("won").textContent=records.won;
  const zone=$("zone");
  zone.style.left=((game.lo-1)/cfg.max*100)+"%";
  zone.style.width=((game.hi-game.lo+1)/cfg.max*100)+"%";
  document.querySelectorAll("#track i").forEach(n=>n.remove());
  game.history.forEach(h=>{
    const mark=document.createElement("i");
    mark.style.left=(h.value/cfg.max*100)+"%";
    mark.title=String(h.value);
    $("track").appendChild(mark);
  });
  $("history").innerHTML=game.history.map(h=>
    '<span class="chip '+(h.result==="low"?"low":h.result==="high"?"high":"")+'">'+h.value+
    (h.result==="low"?" — too low":h.result==="high"?" — too high":" — correct")+"</span>").join("");
}
function endGame(wonGame){
  game.over=true;$("guess").disabled=true;$("guessBtn").disabled=true;$("again").hidden=false;
  if(wonGame){
    const score=scoreFor(game.level,game.used);
    records.won++;
    const isBest=!records.best[game.level]||score>records.best[game.level];
    if(isBest)records.best[game.level]=score;
    save();
    $("feedback").textContent="Correct! The number was "+game.secret;
    $("hint").textContent="You used "+game.used+" guess(es) and scored "+score+" points"+(isBest?" — new best for "+LEVELS[game.level].label+"!":".");
  }else{
    $("feedback").textContent="Out of attempts. The number was "+game.secret;
    $("hint").textContent="Tip: always guess the middle of the green zone — that halves the search every time.";
  }
  render();
}
$("guessForm").addEventListener("submit",e=>{
  e.preventDefault();
  $("err").textContent="";
  if(!game){$("err").textContent="Pick a level first.";return;}
  if(game.over){$("err").textContent="Game over — press Play again.";return;}
  const raw=$("guess").value.trim(),value=Number(raw),cfg=LEVELS[game.level];
  if(raw===""||!Number.isInteger(value)){$("err").textContent="Enter a whole number.";return;}
  if(value<1||value>cfg.max){$("err").textContent="Guess must be between 1 and "+cfg.max+".";return;}
  if(game.history.some(h=>h.value===value)){$("err").textContent="You already guessed "+value+" — try a different number.";return;}
  game.used++;game.left--;
  const diff=Math.abs(value-game.secret);
  if(value===game.secret){
    game.history.push({value,result:"hit"});game.lo=game.hi=value;
    endGame(true);return;
  }
  if(value<game.secret){game.history.push({value,result:"low"});game.lo=Math.max(game.lo,value+1);
    $("feedback").textContent=value+" is too low — go higher";}
  else{game.history.push({value,result:"high"});game.hi=Math.min(game.hi,value-1);
    $("feedback").textContent=value+" is too high — go lower";}
  const range=cfg.max;
  $("hint").textContent=diff<=Math.max(2,range*0.03)?"Burning hot — very close now.":
    diff<=range*0.1?"Warm — getting closer.":
    diff<=range*0.25?"Cool — still some distance away.":"Cold — far from the number.";
  $("guess").value="";$("guess").focus();
  if(game.left<=0){endGame(false);return;}
  render();
});
document.querySelectorAll("#levels button").forEach(b=>b.onclick=()=>start(b.dataset.level));
$("again").onclick=()=>start(game?game.level:"medium");
start("medium");
