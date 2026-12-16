const DUNGEON_DATA=window.FF14Catalog.dungeons;
const XIV='https://v2.xivapi.com/api',GAME8='https://game8.jp/ff14/';
const GUIDE_IDS={arr:[296083,296289,296324,296719,297066,297194,297349,306944,307005,326545,297089,296535,306685,327253,326712,326861,327609,328081,328096,328131,328230,328306,328581,328636,328673,318514,322831,288468,318534,306681,328322],hw:[318573,319382,319410,319765,319782,319909,314734,328232,328191,328132,320125,328087,306481,327624,320637,327235,320676,327596],sb:[327244,327652,328092,328133,328302,328344,328586,328665,306899,314803,288471,328701,288541,328919,328716],shb:[278478,277552,277536,277940,277645,277546,277729,277836,297253,308036,332335,355034,357214],ew:[414562,417013,417026,417041,417054,417228,417265,417348,449322,477938,493924,520810,543314],dt:[621847,621917,621934,621980,622005,622162,622224,622242,641319,668342,699861,750311,782225]};
const list=document.getElementById('expansionList'),detail=document.getElementById('dungeonDetail');let dungeonDrops=null,detailRequest=0;function esc(s){return FF14Tools.esc(s)}
function renderExpansions(){list.innerHTML=Object.entries(DUNGEON_DATA).map(([key,x])=>`<div class="expansion-panel" data-key="${key}"><button class="expansion-toggle"><span><strong>${esc(x.label)}</strong><span>${x.items.length} ID</span></span></button><div class="dungeon-list">${x.items.map((d,i)=>`<div class="dungeon-row dungeon-row-name-only"><button class="dungeon-name-btn" data-exp="${key}" data-i="${i}"><strong>${esc(d[1])}</strong></button></div>`).join('')}</div></div>`).join('');list.querySelectorAll('.expansion-toggle').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('is-open'));list.querySelectorAll('.dungeon-name-btn').forEach(b=>b.onclick=()=>openDungeon(b.dataset.exp,+b.dataset.i))}
async function xivInfo(name){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);try{const q=encodeURIComponent(`Name@ja="${name.replaceAll('"','')}"`),u=`${XIV}/search?sheets=ContentFinderCondition&language=ja&limit=5&fields=Name,ClassJobLevelRequired&query=${q}`,r=await fetch(u,{signal:controller.signal});if(!r.ok)return null;const d=await r.json();return d.results?.find(x=>x?.fields?.Name===name)?.fields||null}catch{return null}finally{clearTimeout(timer)}}
async function dungeonRewards(name){if(!dungeonDrops){const r=await fetch('../../assets/data/dungeon-drops.json');if(!r.ok)throw new Error('ドロップデータを取得できませんでした');dungeonDrops=await r.json()}const rewards=dungeonDrops[name];if(!Array.isArray(rewards)||!rewards.length||rewards.some(x=>!x.name||!x.hash))throw new Error('完全なドロップ一覧と公式DBリンクを確認できませんでした');return rewards}
function closeDungeonDetail(trigger){const request=++detailRequest;detail.innerHTML='';if(trigger){trigger.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>{if(request===detailRequest)trigger.focus({preventScroll:true})},250)}}
async function openDungeon(exp,i,fromWishlist=false){
 const request=++detailRequest,d=DUNGEON_DATA[exp].items[i],guideId=GUIDE_IDS[exp]?.[i],trigger=list.querySelector(`.dungeon-name-btn[data-exp="${exp}"][data-i="${i}"]`);
 detail.innerHTML=`<div class="detail-head-row"><div><div class="article-kicker">${esc(DUNGEON_DATA[exp].label)} / Lv <span class="dungeon-detail-level">${esc(d[2])}</span></div><h2>${esc(d[1])}</h2></div><div class="dungeon-detail-actions">${guideId?`<a class="dungeon-guide-link" target="_blank" rel="noopener" href="${GAME8}${guideId}">攻略はこちら</a>`:''}<button class="detail-close-btn" type="button">閉じる</button></div></div><div class="feature-box dungeon-reward-box"><small>REWARD</small><h3>報酬</h3><div class="dungeon-reward-body" aria-busy="true"><p>報酬を取得しています…</p></div></div>`;
 detail.querySelector('.detail-close-btn').addEventListener('click',()=>closeDungeonDetail(trigger));
 const body=detail.querySelector('.dungeon-reward-body'),level=detail.querySelector('.dungeon-detail-level');
 if(fromWishlist){const heading=detail.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});detail.scrollIntoView({block:'start'})}
 else detail.scrollIntoView({behavior:'smooth',block:'start'});
 void xivInfo(d[1]).then(xiv=>{
  const value=xiv?.ClassJobLevelRequired;
  if(request===detailRequest&&Number.isInteger(value)&&value>0)level.textContent=value;
 });
 try{
  const rewards=await dungeonRewards(d[1]);
  if(request!==detailRequest)return;
  if(!FF14Wishlist.mountRewards(body,rewards,'dungeons',d[1]))throw new Error('報酬データを取得できませんでした');
 }catch(e){
  if(request!==detailRequest)return;
  body.innerHTML=`<p class="dungeon-reward-error">${esc(e.message||'報酬データを取得できませんでした')}</p>`;
 }finally{
  if(request===detailRequest)body.removeAttribute('aria-busy');
 }
}

renderExpansions();
const requested=FF14Wishlist.requestedDuty();
if(requested){
  const target=Object.entries(DUNGEON_DATA).map(([exp,group])=>[exp,group.items.findIndex(d=>d[1]===requested)]).find(([,i])=>i>=0);
  if(target){
    list.querySelector(`.expansion-panel[data-key="${target[0]}"]`)?.classList.add('is-open');
    openDungeon(...target,true);
  }
}
const count=document.getElementById('wishlistCount');
FF14Wishlist.observe(()=>{count.textContent=`未取得 ${FF14Wishlist.items().filter(x=>!x.obtained).length}件`});
