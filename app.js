(function(){
"use strict";
const DATA=window.SITE_DATA, items=DATA.items;
const $=s=>document.querySelector(s);
const store={
  get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},
  set(k,v){localStorage.setItem(k,JSON.stringify(v))}
};
let favs=new Set(store.get("ym_favs",[]));
let claimed=store.get("ym_claimed",{}); // id -> {at, expires}
let section="all", category="全部", query="";

$("#verifiedAt").textContent=DATA.verifiedAt;
const soon=items.filter(i=>i.deadline&&new Date(i.deadline)-Date.now()<7*864e5&&new Date(i.deadline)>Date.now()).length;
$("#stats").innerHTML=
 `<div class="stat"><b>${items.length}</b><small>在架福利</small></div>
  <div class="stat"><b>${items.filter(i=>i.section==="yangmao").length}</b><small>羊毛福利</small></div>
  <div class="stat"><b>${items.filter(i=>i.section==="token").length}</b><small>Token 福利</small></div>
  <div class="stat"><b>${soon}</b><small>7 天内截止</small></div>`;

function renderChips(){
  const cats=["全部",...new Set(items.filter(i=>section==="all"||i.section===section).map(i=>i.category))];
  if(!cats.includes(category))category="全部";
  $("#chips").innerHTML=cats.map(c=>`<button class="chip${c===category?" active":""}" data-cat="${c}">${c}</button>`).join("");
  document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{category=b.dataset.cat;render();});
}
function countdown(d){
  if(!d)return "长期 / 以官方为准";
  const ms=new Date(d)-Date.now();
  if(ms<=0)return "已截止";
  const days=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);
  return "剩 "+(days?days+"天 ":"")+h+"时 "+m+"分";
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function visible(){
  return items.filter(i=>{
    if(section==="yangmao"||section==="token"){if(i.section!==section)return false;}
    else if(section==="fav"){if(!favs.has(i.id))return false;}
    else if(section==="claimed"){if(!claimed[i.id])return false;}
    if(category!=="全部"&&i.category!==category)return false;
    if(query&&!(i.name+i.category+i.benefit+i.condition).toLowerCase().includes(query))return false;
    return true;
  }).sort((a,b)=>{
    const da=a.deadline?new Date(a.deadline):Infinity,db=b.deadline?new Date(b.deadline):Infinity;
    return da-db;
  });
}
function render(){
  renderChips();
  const list=visible();
  $("#empty").hidden=list.length>0;
  $("#grid").innerHTML=list.map(i=>{
    const expired=i.deadline&&new Date(i.deadline)<=Date.now();
    return `<article class="card">
      <div class="top"><span class="badge">${i.section==="token"?"🪙 Token":"🐑 羊毛"} · ${esc(i.category)}</span>${i.tag?`<span class="tag">${esc(i.tag)}</span>`:""}</div>
      <h3>${esc(i.name)}</h3>
      <p class="benefit">${esc(i.benefit)}</p>
      <p class="meta">领取条件：${esc(i.condition)}</p>
      <p class="count${expired?" expired":""}" data-deadline="${i.deadline||""}">${i.deadline?"⏳ 截止 "+new Date(i.deadline).toLocaleString("zh-CN",{hour12:false})+" · "+countdown(i.deadline):"⏳ "+countdown(null)}</p>
      <p class="meta">核实日期：${i.verified}</p>
      <div class="actions">
        <a class="go" href="${i.url}" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
        <button data-fav="${i.id}" class="${favs.has(i.id)?"on":""}">${favs.has(i.id)?"★ 已收藏":"☆ 收藏"}</button>
        <button data-claim="${i.id}" class="${claimed[i.id]?"on":""}">${claimed[i.id]?"✓ 已领取":"登记领取"}</button>
      </div></article>`;
  }).join("");
  document.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.fav; favs.has(id)?favs.delete(id):favs.add(id);
    store.set("ym_favs",[...favs]); render();
  });
  document.querySelectorAll("[data-claim]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.claim, item=items.find(x=>x.id===id);
    if(claimed[id]){ if(confirm("取消「"+item.name+"」的领取登记？")){delete claimed[id];} }
    else{
      const exp=prompt("登记已领取：「"+item.name+"」\n如有到期/自动续费日，填日期（YYYY-MM-DD），没有就留空：","");
      if(exp===null)return;
      claimed[id]={at:new Date().toISOString().slice(0,10),expires:exp.trim()||null};
    }
    store.set("ym_claimed",claimed); render();
  });
  renderReminders();
}
function renderReminders(){
  const rows=Object.entries(claimed).map(([id,v])=>({item:items.find(i=>i.id===id),...v})).filter(r=>r.item);
  $("#reminderBox").hidden=rows.length===0;
  $("#reminders").innerHTML=rows.sort((a,b)=>(a.expires||"9999")<(b.expires||"9999")?-1:1).map(r=>{
    let note="登记于 "+r.at;
    if(r.expires){
      const days=Math.ceil((new Date(r.expires)-Date.now())/864e5);
      note+=` · 到期 ${r.expires}（${days<0?"已到期 "+(-days)+" 天":days===0?"今天到期":"还剩 "+days+" 天"}）${days<=3&&days>=0?" ⚠️ 记得取消自动续费":""}`;
    }
    return `<div class="rem"><span><b>${esc(r.item.name)}</b><br><small>${note}</small></span><button data-unclaim="${r.item.id}">移除</button></div>`;
  }).join("")||"";
  document.querySelectorAll("[data-unclaim]").forEach(b=>b.onclick=()=>{delete claimed[b.dataset.unclaim];store.set("ym_claimed",claimed);render();});
}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".tabs button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active"); section=b.dataset.section; category="全部"; render();
});
$("#search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
setInterval(()=>{document.querySelectorAll("[data-deadline]").forEach(el=>{
  if(!el.dataset.deadline)return;
  el.textContent="⏳ 截止 "+new Date(el.dataset.deadline).toLocaleString("zh-CN",{hour12:false})+" · "+countdown(el.dataset.deadline);
});},60000);
render();
})();
