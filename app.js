(()=>{"use strict";
const DATA=window.SITE_DATA||{}, $=s=>document.querySelector(s);
const DAY=864e5, PAGE=60;
const store={
  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https?:\/\//i.test(u||"")?u:"#";
const DOTS={"免费游戏":"#2ee6a8","软件限免":"#7dd3fc","AI工具":"#c4b5fd","AI会员试用":"#c4b5fd",
  "开发者福利":"#fda4af","云厂商额度":"#fbbf24","购物优惠":"#fb923c","餐饮优惠":"#fb923c",
  "影音会员":"#f472b6","免费API层级":"#2ee6a8","新人额度":"#fbbf24","试用额度":"#7dd3fc"};
const dot=c=>DOTS[c]||"#9aa3ab";
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg>';
const star=f=>`<svg viewBox="0 0 24 24" fill="${f?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg>`;
const now=Date.now(), seen=new Set(), byId=new Map();
const alive=(Array.isArray(DATA.items)?DATA.items:[]).filter(i=>{
  if(!i||!i.id||seen.has(i.id))return false; seen.add(i.id);
  const t=i.deadline?Date.parse(i.deadline):NaN;
  i._ts=Number.isFinite(t)?t:Infinity;               // 无/非法 deadline = 长期有效，不误杀
  if(i._ts<=now)return false;                       // 过期自动隐藏
  i._hay=(i.name+" "+i.category+" "+i.benefit+" "+i.condition).toLowerCase();
  i._dl=i._ts===Infinity?"":new Date(i._ts).toLocaleString("zh-CN",
    {month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})+" 截止";
  byId.set(i.id,i); return true;
}).sort((a,b)=>a._ts-b._ts);
const validDate=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");
  if(!m)return null; const d=new Date(+m[1],+m[2]-1,+m[3]);
  return d.getFullYear()==+m[1]&&d.getMonth()==+m[2]-1&&d.getDate()==+m[3]?d:null};
let favs=new Set((Array.isArray(store.get("ym_favs",[]))?store.get("ym_favs",[]):[]).filter(id=>byId.has(id)));
let claimed={}; const rawClaimed=store.get("ym_claimed",{});
if(rawClaimed&&typeof rawClaimed==="object"&&!Array.isArray(rawClaimed))
  for(const[id,v]of Object.entries(rawClaimed))
    if(byId.has(id)&&v&&typeof v==="object")
      claimed[id]={at:validDate(v.at)?v.at:"",expires:validDate(v.expires)?v.expires:null};
store.set("ym_favs",[...favs]); store.set("ym_claimed",claimed);
let section="all", category="全部", query="", list=[], shown=0, chipKey="";
$("#verifiedAt").textContent=DATA.verifiedAt||"";
const soon=alive.filter(i=>i._ts-now<7*DAY).length;
$("#stats").innerHTML=
 `<div class="stat"><b>${alive.length}</b><small>在架福利</small></div>
  <div class="stat"><b><em>${alive.filter(i=>i.added===DATA.verifiedAt).length}</em></b><small>今日新增</small></div>
  <div class="stat"><b class="${soon?"warn":""}">${soon}</b><small>7 天内截止</small></div>
  <div class="stat"><b>${alive.filter(i=>i.section==="token").length}</b><small>Token 福利</small></div>`;
function countdown(ts){
  if(ts===Infinity)return["长期有效 · 以官方为准","long"];
  const ms=ts-Date.now();
  if(ms<=0)return["已截止","expired"];
  const d=ms/DAY|0,h=ms%DAY/36e5|0,m=ms%36e5/6e4|0;
  return["还剩 "+(d?d+" 天 ":"")+(h?h+" 小时 ":"")+m+" 分",ms<48*36e5?"urgent":""];
}
function card(i,idx,hot){
  const[txt,cls]=countdown(i._ts), fav=favs.has(i.id), cl=!!claimed[i.id];
  return `<article class="card${hot?" hot":""}" style="--i:${Math.min(idx,14)}">
    <div class="card-top"><span class="badge"><i style="--dot:${dot(i.category)}"></i>${i.section==="token"?"Token":"羊毛"} · ${esc(i.category)}</span>
    ${i.tag?`<span class="tag${/免费|大额|推荐/.test(i.tag)?" green":""}">${esc(i.tag)}</span>`:""}</div>
    <h3>${esc(i.name)}</h3><p class="benefit">${esc(i.benefit)}</p>
    <p class="meta"><b>领取条件</b> · ${esc(i.condition)}</p>
    <div class="deadline"><span class="cd ${cls}"${i._ts===Infinity?"":` data-ts="${i._ts}"`}>${CLOCK}<span>${txt}</span></span>
    <small>${i._dl?i._dl+" · ":""}核实于 ${esc(i.verified)}</small></div>
    <div class="actions"><a class="go" href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener noreferrer">官方入口</a>
    <button class="icon-btn${fav?" on":""}" data-fav="${esc(i.id)}" title="${fav?"取消收藏":"收藏"}" aria-label="收藏">${star(fav)}</button>
    <button class="icon-btn claim${cl?" on":""}" data-claim="${esc(i.id)}" title="${cl?"已领取，点击取消登记":"登记已领取"}" aria-label="登记领取">${CHECK}</button></div>
  </article>`;
}
const inSection=i=>section==="all"||(section==="fav"?favs.has(i.id)
  :section==="claimed"?!!claimed[i.id]:i.section===section);
function renderChips(){
  const cats=["全部",...new Set(alive.filter(inSection).map(i=>i.category))];
  if(!cats.includes(category))category="全部";
  const key=section+"|"+cats.join("|");
  if(key!==chipKey){chipKey=key;
    $("#chips").innerHTML=cats.map(c=>
      `<button class="chip" data-cat="${esc(c)}">${c==="全部"?"":`<i style="--dot:${dot(c)}"></i>`}${esc(c)}</button>`).join("");}
  for(const b of $("#chips").children)b.classList.toggle("active",b.dataset.cat===category);
}
const TITLES={all:"全部福利",yangmao:"羊毛福利",token:"Token 福利",fav:"我的收藏",claimed:"已领取"};
function renderList(){
  renderChips();
  const terms=query?query.split(/\s+/):null;
  list=alive.filter(i=>inSection(i)&&(category==="全部"||i.category===category)
    &&(!terms||terms.every(t=>i._hay.includes(t))));
  const showHot=section==="all"&&category==="全部"&&!query;
  const hot=showHot?alive.filter(i=>i.hot).slice(0,5):[];
  $("#hotBox").hidden=!hot.length;
  if(hot.length)$("#hot").innerHTML=hot.map((i,x)=>card(i,x,1)).join("");
  $("#listTitle").textContent=TITLES[section];
  $("#listCount").textContent=list.length?`共 ${list.length} 条 · 按截止时间排序`:"";
  $("#empty").hidden=list.length>0;
  shown=0; $("#grid").innerHTML=""; appendBatch();
}
function appendBatch(){                       // 分批渲染：首屏只建 PAGE 张
  if(shown>=list.length){$("#sentinel").hidden=true;return}
  const next=list.slice(shown,shown+PAGE);
  $("#grid").insertAdjacentHTML("beforeend",next.map((i,x)=>card(i,shown+x)).join(""));
  shown+=next.length; $("#sentinel").hidden=shown>=list.length;
}
new IntersectionObserver(es=>{if(es[0].isIntersecting)appendBatch()},
  {rootMargin:"800px"}).observe($("#sentinel"));
function renderReminders(){
  const rows=Object.entries(claimed).map(([id,v])=>({item:byId.get(id),...v}))
    .sort((a,b)=>(a.expires||"9999")<(b.expires||"9999")?-1:1);
  $("#reminderBox").hidden=!rows.length;
  $("#reminders").innerHTML=rows.map(r=>{
    let note=r.at?"登记于 "+r.at:"已登记";
    if(r.expires){
      const days=Math.round((validDate(r.expires)-new Date().setHours(0,0,0,0))/DAY);
      note+=` · 到期 ${r.expires}（${days<0?"已到期 "+-days+" 天":days===0?"今天到期":"还剩 "+days+" 天"}）`;
      if(days>=0&&days<=3)note+=' <span class="warn">记得取消自动续费</span>';
    }
    return `<div class="rem"><span><b>${esc(r.item.name)}</b><small>${note}</small></span>
      <button data-unclaim="${esc(r.item.id)}">移除</button></div>`;
  }).join("");
}
function syncButtons(id){
  const fav=favs.has(id), cl=!!claimed[id];
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b=>{
    b.classList.toggle("on",fav); b.innerHTML=star(fav); b.title=fav?"取消收藏":"收藏";});
  document.querySelectorAll(`[data-claim="${CSS.escape(id)}"]`).forEach(b=>{
    b.classList.toggle("on",cl); b.title=cl?"已领取，点击取消登记":"登记已领取";});
}
const localToday=()=>{const d=new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
document.addEventListener("click",e=>{
  const chip=e.target.closest("[data-cat]"), fav=e.target.closest("[data-fav]"),
        claim=e.target.closest("[data-claim]"), un=e.target.closest("[data-unclaim]"),
        tab=e.target.closest("#tabs button");
  if(tab){for(const b of $("#tabs").children)b.classList.toggle("active",b===tab);
    section=tab.dataset.section; category="全部"; renderList(); return}
  if(chip){category=chip.dataset.cat; renderList(); return}
  if(fav){const id=fav.dataset.fav;
    favs.has(id)?favs.delete(id):favs.add(id); store.set("ym_favs",[...favs]);
    section==="fav"?renderList():syncButtons(id); return}
  if(un){const id=un.dataset.unclaim; delete claimed[id]; store.set("ym_claimed",claimed);
    renderReminders(); section==="claimed"?renderList():syncButtons(id); return}
  if(claim){const id=claim.dataset.claim, item=byId.get(id); if(!item)return;
    if(claimed[id]){if(!confirm(`取消「${item.name}」的领取登记？`))return; delete claimed[id]}
    else{
      const exp=prompt(`登记已领取：「${item.name}」\n如有到期/自动续费日，填日期（YYYY-MM-DD），没有就留空：`,"");
      if(exp===null)return;
      const v=exp.trim();
      if(v&&!validDate(v)){alert("日期格式不对，请填 YYYY-MM-DD（如 2027-01-31），或留空。");return}
      claimed[id]={at:localToday(),expires:v||null};
    }
    store.set("ym_claimed",claimed); renderReminders();
    section==="claimed"?renderList():syncButtons(id);}
});
let debounce;
$("#search").addEventListener("input",e=>{
  clearTimeout(debounce);
  debounce=setTimeout(()=>{query=e.target.value.trim().toLowerCase();renderList()},120);
});
setInterval(()=>{
  if(document.hidden)return;
  document.querySelectorAll("[data-ts]").forEach(el=>{
    const[txt,cls]=countdown(+el.dataset.ts), span=el.lastElementChild;
    if(span.textContent!==txt)span.textContent=txt;
    const c="cd "+cls; if(el.className!==c)el.className=c;
  });
},30000);
renderList(); renderReminders();
})();
