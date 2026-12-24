(function(){
"use strict";
const DATA=window.SITE_DATA, items=DATA.items;
const $=s=>document.querySelector(s);
const store={
  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
let favs=new Set(store.get("ym_favs",[]));
let claimed=store.get("ym_claimed",{});
let section="all", category="全部", query="";

const DOTS={"免费游戏":"#2ee6a8","软件限免":"#7dd3fc","AI工具":"#c4b5fd","AI会员试用":"#c4b5fd",
  "开发者福利":"#fda4af","云厂商额度":"#fbbf24","购物优惠":"#fb923c","餐饮优惠":"#fb923c",
  "影音会员":"#f472b6","免费API层级":"#2ee6a8","新人额度":"#fbbf24","试用额度":"#7dd3fc"};
const dot=c=>DOTS[c]||"#9aa3ab";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clockSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
const starSvg=f=>'<svg viewBox="0 0 24 24" fill="'+(f?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg>';
const checkSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg>';

$("#verifiedAt").textContent=DATA.verifiedAt;
const now=Date.now();
const alive=items.filter(i=>!i.deadline||new Date(i.deadline)>now);
const soon=alive.filter(i=>i.deadline&&new Date(i.deadline)-now<7*864e5).length;
const fresh=alive.filter(i=>i.added===DATA.verifiedAt).length;
$("#stats").innerHTML=
 `<div class="stat"><b>${alive.length}</b><small>在架福利</small></div>
  <div class="stat"><b><em>${fresh}</em></b><small>今日新增</small></div>
  <div class="stat"><b class="${soon?"warn":""}">${soon}</b><small>7 天内截止</small></div>
  <div class="stat"><b>${alive.filter(i=>i.section==="token").length}</b><small>Token 福利</small></div>`;

function countdown(d){
  if(!d)return{text:"长期有效 · 以官方为准",cls:"long"};
  const ms=new Date(d)-Date.now();
  if(ms<=0)return{text:"已截止",cls:"expired"};
  const days=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);
  const text="还剩 "+(days?days+" 天 ":"")+(h?h+" 小时 ":"")+m+" 分";
  return{text,cls:ms<48*36e5?"urgent":""};
}
function card(i,idx,hot){
  const cd=countdown(i.deadline);
  const dl=i.deadline?new Date(i.deadline).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})+" 截止":"";
  return `<article class="card${hot?" hot":""}" style="--i:${Math.min(idx,14)}">
    <div class="card-top">
      <span class="badge"><i style="--dot:${dot(i.category)}"></i>${i.section==="token"?"Token":"羊毛"} · ${esc(i.category)}</span>
      ${i.tag?`<span class="tag${/免费|大额|推荐/.test(i.tag)?" green":""}">${esc(i.tag)}</span>`:""}
    </div>
    <h3>${esc(i.name)}</h3>
    <p class="benefit">${esc(i.benefit)}</p>
    <p class="meta"><b>领取条件</b> · ${esc(i.condition)}</p>
    <div class="deadline">
      <span class="cd ${cd.cls}" data-deadline="${i.deadline||""}">${clockSvg}<span>${cd.text}</span></span>
      ${dl?`<small>${dl} · 核实于 ${i.verified}</small>`:`<small>核实于 ${i.verified}</small>`}
    </div>
    <div class="actions">
      <a class="go" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">官方入口</a>
      <button class="icon-btn${favs.has(i.id)?" on":""}" data-fav="${i.id}" title="${favs.has(i.id)?"取消收藏":"收藏"}" aria-label="收藏">${starSvg(favs.has(i.id))}</button>
      <button class="icon-btn claim${claimed[i.id]?" on":""}" data-claim="${i.id}" title="${claimed[i.id]?"已领取，点击取消登记":"登记已领取"}" aria-label="登记领取">${checkSvg}</button>
    </div>
  </article>`;
}
function renderChips(){
  const pool=items.filter(i=>section==="all"||section==="fav"||section==="claimed"||i.section===section);
  const cats=["全部",...new Set(pool.map(i=>i.category))];
  if(!cats.includes(category))category="全部";
  $("#chips").innerHTML=cats.map(c=>
    `<button class="chip${c===category?" active":""}" data-cat="${esc(c)}">${c==="全部"?"":`<i style="--dot:${dot(c)}"></i>`}${esc(c)}</button>`).join("");
  document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{category=b.dataset.cat;render();});
}
function visible(){
  return alive.filter(i=>{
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
const TITLES={all:"全部福利",yangmao:"羊毛福利",token:"Token 福利",fav:"我的收藏",claimed:"已领取"};
function bindActions(root){
  root.querySelectorAll("[data-fav]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.fav; favs.has(id)?favs.delete(id):favs.add(id);
    store.set("ym_favs",[...favs]); render();
  });
  root.querySelectorAll("[data-claim]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.claim, item=items.find(x=>x.id===id);
    if(claimed[id]){ if(confirm("取消「"+item.name+"」的领取登记？"))delete claimed[id]; }
    else{
      const exp=prompt("登记已领取：「"+item.name+"」\n如有到期/自动续费日，填日期（YYYY-MM-DD），没有就留空：","");
      if(exp===null)return;
      claimed[id]={at:new Date().toISOString().slice(0,10),expires:exp.trim()||null};
    }
    store.set("ym_claimed",claimed); render();
  });
}
function render(){
  renderChips();
  const showHot=section==="all"&&category==="全部"&&!query;
  const hot=alive.filter(i=>i.hot).slice(0,5);
  $("#hotBox").hidden=!(showHot&&hot.length);
  if(showHot&&hot.length){$("#hot").innerHTML=hot.map((i,idx)=>card(i,idx,true)).join("");bindActions($("#hot"));}
  const list=visible();
  $("#listTitle").textContent=TITLES[section];
  $("#listCount").textContent=list.length?("共 "+list.length+" 条 · 按截止时间排序"):"";
  $("#empty").hidden=list.length>0;
  $("#grid").innerHTML=list.map((i,idx)=>card(i,idx,false)).join("");
  bindActions($("#grid"));
  renderReminders();
}
function renderReminders(){
  const rows=Object.entries(claimed).map(([id,v])=>({item:items.find(i=>i.id===id),...v})).filter(r=>r.item);
  $("#reminderBox").hidden=rows.length===0;
  $("#reminders").innerHTML=rows.sort((a,b)=>(a.expires||"9999")<(b.expires||"9999")?-1:1).map(r=>{
    let note="登记于 "+r.at;
    if(r.expires){
      const days=Math.ceil((new Date(r.expires)-Date.now())/864e5);
      note+=" · 到期 "+r.expires+"（"+(days<0?"已到期 "+(-days)+" 天":days===0?"今天到期":"还剩 "+days+" 天")+"）";
      if(days<=3&&days>=0)note+=' <span class="warn">记得取消自动续费</span>';
    }
    return `<div class="rem"><span><b>${esc(r.item.name)}</b><small>${note}</small></span><button data-unclaim="${r.item.id}">移除</button></div>`;
  }).join("");
  document.querySelectorAll("[data-unclaim]").forEach(b=>b.onclick=()=>{
    delete claimed[b.dataset.unclaim];store.set("ym_claimed",claimed);render();
  });
}
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("#tabs button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active"); section=b.dataset.section; category="全部"; render();
});
$("#search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
setInterval(()=>{
  document.querySelectorAll("[data-deadline]").forEach(el=>{
    if(!el.dataset.deadline)return;
    const cd=countdown(el.dataset.deadline);
    el.className="cd "+cd.cls;
    el.querySelector("span").textContent=cd.text;
  });
},30000);

/* brief skeleton, then content */
$("#skeleton").innerHTML='<div class="skel"></div>'.repeat(6);
setTimeout(()=>{$("#skeleton").remove();render();},380);
})();
