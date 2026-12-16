const OFFICIAL_DB='https://jp.finalfantasyxiv.com/lodestone/playguide/db/search/?q=';let itemIndex=null,lookupRows=[],lookupPage=1,lookupQuery='';const PAGE_SIZE=12;
async function loadItemIndex(){if(itemIndex)return itemIndex;const r=await fetch('../../assets/data/item-index.json');if(!r.ok)throw new Error('アイテム検索データを読み込めませんでした');itemIndex=await r.json();return itemIndex}
function normalize(s){return String(s||'').normalize('NFKC').toLocaleLowerCase('ja')}
function pageButtons(current,total){if(total<=1)return '';const wanted=new Set([1,total,current,current-1,current+1,current-2,current+2]),nums=[...wanted].filter(n=>n>=1&&n<=total).sort((a,b)=>a-b);let out=`<button class="lookup-page-btn" data-page="${current-1}" ${current===1?'disabled':''}>‹</button>`,prev=0;for(const n of nums){if(prev&&n-prev>1)out+='<span class="lookup-page-ellipsis">…</span>';out+=`<button class="lookup-page-btn ${n===current?'is-active':''}" data-page="${n}">${n}</button>`;prev=n}return out+`<button class="lookup-page-btn" data-page="${current+1}" ${current===total?'disabled':''}>›</button>`}
function itemAvailability(x){const name=String(x[1]||''),category=String(x[2]||'');if(name.startsWith('†'))return {tag:'旧FF14引継ぎ',title:'レガシーアイテム',text:'旧FF14から引き継がれたアイテムです。現行FF14では通常の新規入手対象ではありません。'};if(category==='排出停止アイテム')return {tag:'排出停止',title:'排出停止アイテム',text:'公式データベースで排出停止に分類されているアイテムです。現在の通常入手先としては案内しません。'};if(Number(x[0])===47)return {tag:'旧トークン',title:'アラガントームストーン：天道',text:'過去のトークンです。最新の交換情報は公式サイトでご確認ください。'};return null}
let rewardIndex=null;
async function loadRewards(){
 if(rewardIndex)return;
 try{
  const response=await fetch('../../assets/data/reward-index.json',{signal:AbortSignal.timeout?.(5000)});
  if(response.ok)rewardIndex=await response.json();
 }catch{ /* Keep item and external searches available. */ }
}
function sourceList(id){
 if(!rewardIndex)return '<p>入手先一覧を読み込めませんでした。公式データベースをご確認ください。</p>';
 const indices=rewardIndex.drops[id]||[];
 if(!indices.length)return '';
 const links=indices.map(i=>{
  const [kind,name]=rewardIndex.duties[i];
  return `<li><a href="../${kind}/?wishlistDuty=${encodeURIComponent(name)}#wishlist-source">${FF14Tools.esc(name)} ↗</a></li>`;
 }).join('');
 const heading=`ポータル掲載の入手先（${indices.length}件）`;
 return indices.length>3?`<details><summary>${heading}</summary><ul>${links}</ul></details>`:`<strong>${heading}</strong><ul>${links}</ul>`;
}
function itemHtml(x){
 const [id,name,category,level,equip]=x;
 const official=OFFICIAL_DB+encodeURIComponent(name);
 const detail=`../item/?id=${id}&amp;name=${encodeURIComponent(name)}`;
 const meta=[category||'その他',level?`ITEM Lv ${level}`:'',equip>1?`装備Lv ${equip}`:'',`ID ${id}`]
  .filter(Boolean).map(v=>`<span class="item-result-meta-chip">${FF14Tools.esc(v)}</span>`).join('');
 const notice=itemAvailability(x);
 return `<article class="acquisition-item">
  <div class="acquisition-item-head"><div><small>ITEM</small>
  <h3><a class="item-detail-link" href="${detail}">${FF14Tools.esc(name)}</a></h3>
  <div class="item-result-meta">${meta}</div></div></div>
  ${notice?`<p><strong>${notice.tag}</strong>　${notice.text}</p>`:sourceList(id)}
  <div class="tool-actions">
   <a class="tool-btn secondary" href="${detail}">アイテム詳細</a>
   <a class="tool-btn secondary" href="${official}" target="_blank" rel="noopener">公式データベース</a>
   <a class="tool-btn secondary" href="https://ffxivteamcraft.com/db/ja/item/${id}" target="_blank" rel="noopener">詳細な入手経路を確認</a>
  </div></article>`;
}
function renderLookupPage(page=1){const pages=Math.max(1,Math.ceil(lookupRows.length/PAGE_SIZE));lookupPage=Math.min(Math.max(1,page),pages);const begin=(lookupPage-1)*PAGE_SIZE,rows=lookupRows.slice(begin,begin+PAGE_SIZE);dropResult.innerHTML=`<div class="lookup-summary"><strong>「${FF14Tools.esc(lookupQuery)}」：${lookupRows.length}件</strong><span>${lookupPage} / ${pages} ページ</span></div><div class="acquisition-items">${rows.map(itemHtml).join('')}</div><div class="lookup-pagination">${pageButtons(lookupPage,pages)}</div>`;dropResult.querySelectorAll('[data-page]').forEach(b=>{if(!b.disabled)b.onclick=()=>renderLookupPage(+b.dataset.page)})}
dropSearch.onclick=async()=>{const q=dropItemName.value.trim();if(!q){dropResult.textContent='アイテム名または名前の一部を入力してください。';return}dropSearch.disabled=true;dropSearch.textContent='検索中…';dropResult.textContent='日本語ゲームデータから検索しています…';try{const [idx]=await Promise.all([loadItemIndex(),loadRewards()]),nq=normalize(q);lookupRows=idx.filter(x=>normalize(x[1]).includes(nq)).sort((a,b)=>{const an=normalize(a[1]),bn=normalize(b[1]),ae=an===nq?0:an.startsWith(nq)?1:2,be=bn===nq?0:bn.startsWith(nq)?1:2;return ae-be||an.length-bn.length||an.localeCompare(bn,'ja')});if(!lookupRows.length)throw new Error('一致するアイテムが見つかりませんでした');lookupQuery=q;lookupPage=1;renderLookupPage(1)}catch(e){lookupRows=[];dropResult.innerHTML=`<h3>検索できませんでした</h3><p>${FF14Tools.esc(e.message)}</p><div class="tool-actions"><a class="tool-btn secondary" target="_blank" rel="noopener" href="${OFFICIAL_DB+encodeURIComponent(q)}">日本語公式DBで検索</a></div>`}finally{dropSearch.disabled=false;dropSearch.textContent='入手方法を検索'}};
dropItemName.addEventListener('keydown',e=>{if(e.key==='Enter')dropSearch.click()});
