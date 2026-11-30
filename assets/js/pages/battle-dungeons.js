const XIV='https://v2.xivapi.com/api',LODESTONE='https://jp.finalfantasyxiv.com/lodestone/playguide/db/item/',GAME8='https://game8.jp/ff14/';
const GUIDE_IDS={arr:[296083,296289,296324,296719,297066,297194,297349,306944,307005,326545,297089,296535,306685,327253,326712,326861,327609,328081,328096,328131,328230,328306,328581,328636,328673,318514,322831,288468,318534,306681,328322],hw:[318573,319382,319410,319765,319782,319909,314734,328232,328191,328132,320125,328087,306481,327624,320637,327235,320676,327596],sb:[327244,327652,328092,328133,328302,328344,328586,328665,306899,314803,288471,328701,288541,328919,328716],shb:[278478,277552,277536,277940,277645,277546,277729,277836,297253,308036,332335,355034,357214],ew:[414562,417013,417026,417041,417054,417228,417265,417348,449322,477938,493924,520810,543314],dt:[621847,621917,621934,621980,622005,622162,622224,622242,641319,668342,699861,750311,782225]};
const list=document.getElementById('expansionList'),detail=document.getElementById('dungeonDetail');let dungeonDrops=null,detailRequest=0,activeDungeon=null;function esc(s){return FF14Tools.esc(s)}
function renderExpansions(){list.innerHTML=Object.entries(DUNGEON_DATA).map(([key,x])=>`<div class="expansion-panel" data-key="${key}"><button class="expansion-toggle"><span><strong>${esc(x.label)}</strong><span>${x.items.length} ID</span></span></button><div class="dungeon-list">${x.items.map((d,i)=>`<div class="dungeon-row dungeon-row-name-only"><button class="dungeon-name-btn" data-exp="${key}" data-i="${i}"><strong>${esc(d[1])}</strong></button></div>`).join('')}</div></div>`).join('');list.querySelectorAll('.expansion-toggle').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('is-open'));list.querySelectorAll('.dungeon-name-btn').forEach(b=>b.onclick=()=>openDungeon(b.dataset.exp,+b.dataset.i))}
async function xivInfo(name){try{const q=encodeURIComponent(`Name@ja="${name.replaceAll('"','')}"`),u=`${XIV}/search?sheets=ContentFinderCondition&language=ja&limit=5&fields=Name,ClassJobLevelRequired&query=${q}`,r=await fetch(u);if(!r.ok)return null;const d=await r.json();return d.results?.find(x=>x?.fields?.Name===name)?.fields||null}catch{return null}}
async function dungeonRewards(name){if(!dungeonDrops){const r=await fetch('../../assets/data/dungeon-drops.json');if(!r.ok)throw new Error('ドロップデータを取得できませんでした');dungeonDrops=await r.json()}const rewards=dungeonDrops[name];if(!Array.isArray(rewards)||!rewards.length||rewards.some(x=>!x.name||!x.hash))throw new Error('完全なドロップ一覧と公式DBリンクを確認できませんでした');return rewards}
const WISHLIST_KEY='ff14-portal:dungeon-wishlist:v1';
const wishPanel=document.getElementById('dungeonWishlist');
const wishCount=document.getElementById('wishlistCount');
const wishFeedback=document.getElementById('wishlistFeedback');
const wishSaveStatus=document.getElementById('wishlistSaveStatus');
const wishItems=document.getElementById('wishlistItems');
const wishAcquired=document.getElementById('wishlistAcquired');
const wishAcquiredCount=document.getElementById('wishlistAcquiredCount');
const wishAcquiredItems=document.getElementById('wishlistAcquiredItems');
const dungeonLocations=new Map(Object.entries(DUNGEON_DATA).flatMap(([exp,group])=>
  group.items.map((d,i)=>[d[1],{exp,i}])
));
const validHash=hash=>typeof hash==='string'&&/^[0-9a-f]{11}$/.test(hash);
let wishlist=[];
function readWishlist(){
  try{
    const raw=JSON.parse(localStorage.getItem(WISHLIST_KEY)||'[]');
    if(!Array.isArray(raw))throw new Error();
    const byHash=new Map();
    for(const item of raw){
      if(!validHash(item?.hash)||typeof item.name!=='string'||!item.name||!Array.isArray(item.sources))continue;
      const sources=item.sources.filter(src=>typeof src==='string'&&src.length>0&&src.length<=200);
      if(!sources.length)continue;
      const prior=byHash.get(item.hash);
      byHash.set(item.hash,{hash:item.hash,name:item.name,sources:[...new Set([...(prior?.sources||[]),...sources])],obtained:item.obtained===true||prior?.obtained===true});
    }
    return [...byHash.values()];
  }catch{
    wishSaveStatus.textContent='保存したリストを読み込めませんでした。ブラウザの保存設定をご確認ください。';
    return [];
  }
}
function saveWishlist(){
  try{
    localStorage.setItem(WISHLIST_KEY,JSON.stringify(wishlist));
    wishSaveStatus.textContent='';
    return true;
  }catch{
    wishSaveStatus.textContent='このブラウザに保存できませんでした。操作内容はこの画面を開いている間だけ残ります。';
    return false;
  }
}
function rewardLink(x){
  return `<a class="dungeon-reward-link" target="_blank" rel="noopener" href="${LODESTONE}${encodeURIComponent(x.hash)}/">${esc(x.name)}</a>`;
}
function isWished(hash,dungeon){
  return wishlist.some(item=>item.hash===hash&&item.sources.includes(dungeon));
}
function updateStar(button,selected){
  button.textContent=selected?'★':'☆';
  button.setAttribute('aria-pressed',String(selected));
}
function rewardsHtml(rewards,dungeon){
  return `<div class="dungeon-reward-list">${rewards.map(x=>{
    const checked=isWished(x.hash,dungeon);
    return `<div class="wishlist-reward-row">${rewardLink(x)}${validHash(x.hash)?`<button type="button" class="wishlist-star" data-hash="${x.hash}" aria-label="${esc(x.name)}をほしいアイテムリストに登録" aria-pressed="${checked}">${checked?'★':'☆'}</button>`:''}</div>`;
  }).join('')}</div>`;
}
function groupedWishHtml(obtained){
  const groups=new Map();
  for(const item of wishlist){
    if(item.obtained!==obtained)continue;
    for(const src of item.sources){
      if(!groups.has(src))groups.set(src,[]);
      groups.get(src).push(item);
    }
  }
  return [...groups].map(([source,items])=>{
    const location=dungeonLocations.get(source);
    return `<section class="wishlist-group">
      <div class="wishlist-group-head"><h3>${esc(source)}</h3>${location?`<button type="button" class="wishlist-action" data-exp="${location.exp}" data-index="${location.i}" aria-label="${esc(source)}の報酬を見る">報酬を見る</button>`:''}</div>
      <ul>${items.map(item=>`<li class="wishlist-entry">${rewardLink(item)}<label class="wishlist-check"><input type="checkbox" data-hash="${item.hash}" aria-label="${esc(item.name)}を取得済みにする" ${obtained?'checked':''}><span>取得済み</span></label></li>`).join('')}</ul>
    </section>`;
  }).join('');
}
function renderWishlist(){
  const pending=wishlist.filter(item=>!item.obtained).length,obtained=wishlist.length-pending;
  wishCount.textContent=`未取得 ${pending}件`;
  wishAcquiredCount.textContent=`${obtained}件`;
  wishAcquired.hidden=!obtained;
  wishItems.innerHTML=groupedWishHtml(false)||`<p class="wishlist-empty">${obtained?'未取得のアイテムはありません。':'まだ登録されていません。'}</p>`;
  wishAcquiredItems.innerHTML=groupedWishHtml(true);
}
function focusWishlist(){
  wishPanel.open=true;
  wishPanel.querySelector('summary').focus({preventScroll:true});
  wishPanel.scrollIntoView({block:'start'});
}
wishPanel.addEventListener('change',event=>{
  const checkbox=event.target.closest('.wishlist-check input');
  if(!checkbox)return;
  const item=wishlist.find(x=>x.hash===checkbox.dataset.hash);
  if(!item)return;
  const peers=[...checkbox.closest('.wishlist-group').querySelectorAll('input')];
  const next=peers[peers.indexOf(checkbox)+1]||peers[peers.indexOf(checkbox)-1];
  const nextHash=next?.dataset.hash;
  const source=checkbox.closest('.wishlist-group').querySelector('h3').textContent;
  item.obtained=checkbox.checked;
  const saved=saveWishlist();
  renderWishlist();
  const section=item.obtained?wishItems:wishAcquiredItems;
  const group=[...section.querySelectorAll('.wishlist-group')].find(el=>el.querySelector('h3').textContent===source);
  const focus=group?.querySelector(`input[data-hash="${nextHash}"]`)||
    (item.obtained&&!wishAcquired.hidden?wishAcquired.querySelector('summary'):wishPanel.querySelector('summary'));
  focus.focus({preventScroll:true});
  wishFeedback.textContent=`${item.name}：${item.obtained?'取得済みにしました':'未取得に戻しました'}。${saved?'':' この変更は保存されていません。'}`;
});
wishPanel.addEventListener('click',event=>{
  const button=event.target.closest('button[data-exp][data-index]');
  if(!button)return;
  const exp=button.dataset.exp,i=Number(button.dataset.index);
  list.querySelector(`.expansion-panel[data-key="${exp}"]`)?.classList.add('is-open');
  openDungeon(exp,i,true);
});
detail.addEventListener('click',event=>{
  if(event.target.closest('.wishlist-open')){
    focusWishlist();
    return;
  }
  const button=event.target.closest('.wishlist-star');
  if(!button||!activeDungeon)return;
  const reward=activeDungeon.rewards.find(x=>x.hash===button.dataset.hash);
  if(!reward)return;
  const {name}=activeDungeon;
  const item=wishlist.find(x=>x.hash===reward.hash);
  const selected=isWished(reward.hash,name);
  if(selected){
    item.sources=item.sources.filter(src=>src!==name);
    if(!item.sources.length)wishlist=wishlist.filter(x=>x!==item);
  }else if(item){
    item.sources.push(name);
  }else{
    wishlist.push({hash:reward.hash,name:reward.name,sources:[name],obtained:false});
  }
  const saved=saveWishlist();
  detail.querySelectorAll(`.wishlist-star[data-hash="${reward.hash}"]`).forEach(star=>updateStar(star,!selected));
  renderWishlist();
  const feedback=detail.querySelector('.wishlist-reward-status');
  if(feedback)feedback.textContent=`${reward.name}を${selected?'このIDのリストから外しました':'追加しました'}。${saved?'':' この変更は保存されていません。'}`;
});
window.addEventListener('storage',event=>{
  if(event.key!==WISHLIST_KEY&&event.key!==null)return;
  wishlist=readWishlist();
  renderWishlist();
  if(activeDungeon)detail.querySelectorAll('.wishlist-star').forEach(star=>updateStar(star,isWished(star.dataset.hash,activeDungeon.name)));
});
wishlist=readWishlist();
renderWishlist();
function closeDungeonDetail(trigger){detailRequest++;activeDungeon=null;detail.innerHTML='';if(trigger){trigger.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>trigger.focus({preventScroll:true}),250)}}
async function openDungeon(exp,i,fromWishlist=false){const request=++detailRequest;activeDungeon=null;const d=DUNGEON_DATA[exp].items[i],guideId=GUIDE_IDS[exp]?.[i],trigger=list.querySelector(`.dungeon-name-btn[data-exp="${exp}"][data-i="${i}"]`);detail.innerHTML=`<h2>${esc(d[1])}</h2><p>情報を取得しています…</p>`;detail.scrollIntoView({behavior:'smooth',block:'start'});const [xiv,rewardResult]=await Promise.all([xivInfo(d[1]),dungeonRewards(d[1]).then(value=>({value}),error=>({error}))]),level=xiv?.ClassJobLevelRequired||d[2];if(request!==detailRequest)return;activeDungeon=rewardResult.value?{name:d[1],rewards:rewardResult.value}:null;detail.innerHTML=`<div class="detail-head-row"><div><div class="article-kicker">${esc(DUNGEON_DATA[exp].label)} / Lv ${level}</div><h2>${esc(d[1])}</h2></div><div class="dungeon-detail-actions">${guideId?`<a class="dungeon-guide-link" target="_blank" rel="noopener" href="${GAME8}${guideId}">攻略はこちら</a>`:''}<button class="detail-close-btn" type="button">閉じる</button></div></div><div class="feature-box dungeon-reward-box"><small>REWARD</small><div class="wishlist-group-head"><h3>報酬</h3>${rewardResult.value?'<button type="button" class="wishlist-action wishlist-open">ほしいアイテムリストを見る</button>':''}</div><p class="wishlist-reward-status" role="status"></p>${rewardResult.value?rewardsHtml(rewardResult.value,d[1]):`<p class="dungeon-reward-error">${esc(rewardResult.error?.message||'ドロップデータを取得できませんでした')}</p>`}</div>`;detail.querySelector('.detail-close-btn')?.addEventListener('click',()=>closeDungeonDetail(trigger));if(fromWishlist){const heading=detail.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});detail.scrollIntoView({block:'start'})}}
renderExpansions();
