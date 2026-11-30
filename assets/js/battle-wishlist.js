/* Shared battle wishlist. Keep the original ID-list storage key and item format. */
window.FF14Wishlist=(()=>{
  const KEY='ff14-portal:dungeon-wishlist:v1';
  const kinds=['dungeons','high-end','normal-raid','alliance-raid'];
  const itemBase='https://jp.finalfantasyxiv.com/lodestone/playguide/db/item/';
  const root=new URL('../../',document.currentScript.src);
  const url=new URL('battle/wishlist/',root).href;
  const esc=FF14Tools.esc;
  const validHash=hash=>typeof hash==='string'&&/^[0-9a-f]{11}$/.test(hash);
  let readError=false, writeError=false;
  const listeners=new Set();
  const defer=()=>listeners.forEach(fn=>fn());
  function routeFor(kind,name){
    if(!kinds.includes(kind))return null;
    const url=new URL('battle/'+kind+'/',root);
    url.searchParams.set('wishlistDuty',name);
    url.hash='wishlist-source';
    return url.href;
  }
  function read(){
    try{
      const raw=JSON.parse(localStorage.getItem(KEY)||'[]');
      if(!Array.isArray(raw))throw new Error();
      const map=new Map();
      for(const item of raw){
        if(!validHash(item?.hash)||typeof item.name!=='string'||!item.name||!Array.isArray(item.sources))continue;
        const prior=map.get(item.hash);
        const sources=[...new Set([...(prior?.sources||[]),...item.sources.filter(s=>typeof s==='string'&&s.length>0&&s.length<=200)])];
        if(!sources.length)continue;
        const routes=Object.fromEntries(sources.map(source=>[
          source,kinds.includes(item.routes?.[source])?item.routes[source]:(prior?.routes[source]||'dungeons')
        ]));
        map.set(item.hash,{hash:item.hash,name:item.name,sources,routes,obtained:item.obtained===true||prior?.obtained===true});
      }
      readError=false;
      return [...map.values()];
    }catch{
      readError=true;
      return [];
    }
  }
  let items=read();
  function save(){
    // Keep malformed stored data intact rather than wiping it with a new list.
    try{
      if(readError)throw new Error();
      localStorage.setItem(KEY,JSON.stringify(items));
      writeError=false;
    }catch{writeError=true}
    defer();
    return !writeError;
  }
  function itemLink(item){
    return `<a class="dungeon-reward-link" target="_blank" rel="noopener" href="${itemBase}${encodeURIComponent(item.hash)}/">${esc(item.name)}</a>`;
  }
  function has(hash,source){return items.some(item=>item.hash===hash&&item.sources.includes(source))}
  function starState(button,selected){
    button.textContent=selected?'★':'☆';
    button.setAttribute('aria-pressed',String(selected));
  }
  function mountRewards(out,rewards,kind,source){
    const rows=rewards.filter(item=>validHash(item?.hash)&&typeof item.name==='string'&&item.name.trim());
    if(!rows.length)return false;
    out.innerHTML=`<div class="wishlist-reward-header"><a class="wishlist-action" href="${url}">ほしいアイテムリストを見る</a></div><p class="wishlist-reward-status" role="status"></p><div class="dungeon-reward-list">${rows.map(item=>`<div class="wishlist-reward-row">${itemLink(item)}<button type="button" class="wishlist-star" data-hash="${item.hash}" aria-label="${esc(item.name)}をほしいアイテムリストに登録" aria-pressed="false">☆</button></div>`).join('')}</div>`;
    const update=()=>out.querySelectorAll('.wishlist-star').forEach(button=>starState(button,has(button.dataset.hash,source)));
    update();
    // Storage changes are rare. Delegate this temporary panel's listener to its
    // DOM instead of retaining detached reward panels in a global subscription.
    out.classList.add('wishlist-mounted');
    out.addEventListener('wishlist:refresh',update);
    out.onclick=event=>{
      const button=event.target.closest('.wishlist-star');
      if(!button||!out.contains(button))return;
      const reward=rows.find(x=>x.hash===button.dataset.hash);
      if(!reward)return;
      const selected=has(reward.hash,source);
      const item=items.find(x=>x.hash===reward.hash);
      if(selected){
        item.sources=item.sources.filter(s=>s!==source);
        delete item.routes[source];
        if(!item.sources.length)items=items.filter(x=>x!==item);
      }else if(item){
        item.sources.push(source);
        Object.defineProperty(item.routes,source,{value:kind,enumerable:true,configurable:true,writable:true});
      }else{
        items.push({hash:reward.hash,name:reward.name,sources:[source],routes:{[source]:kind},obtained:false});
      }
      const saved=save();
      out.querySelector('.wishlist-reward-status').textContent=`${reward.name}を${selected?'この入手先のリストから外しました':'追加しました'}。${saved?'':' この変更は保存できませんでした。'}`;
    };
    return true;
  }
  function setObtained(hash,obtained){
    const item=items.find(x=>x.hash===hash);
    if(!item)return false;
    item.obtained=obtained;
    return save();
  }
  listeners.add(()=>document.querySelectorAll('.wishlist-mounted').forEach(out=>out.dispatchEvent(new Event('wishlist:refresh'))));
  window.addEventListener('storage',e=>{
    if(e.key!==KEY&&e.key!==null)return;
    items=read();
    writeError=false;
    defer();
  });
  const status=()=>writeError?'このブラウザに保存できませんでした。変更は画面を開いている間だけ残ります。':readError?'保存したリストを読み込めませんでした。ブラウザの保存設定をご確認ください。':'';
  return {url,routeFor,itemLink,mountRewards,setObtained,status,items:()=>items,observe:fn=>{listeners.add(fn);fn()},requestedDuty:()=>new URLSearchParams(location.search).get('wishlistDuty')};
})();
