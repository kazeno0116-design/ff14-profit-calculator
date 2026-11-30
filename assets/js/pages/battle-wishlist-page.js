(()=>{
  const wishlist=FF14Wishlist, esc=FF14Tools.esc;
  const pending=document.getElementById('wishlistItems'), acquired=document.getElementById('wishlistAcquiredItems');
  const history=document.getElementById('wishlistAcquired'), status=document.getElementById('wishlistSaveStatus');
  function groups(obtained){
    const groups=new Map();
    for(const item of wishlist.items()){
      if(item.obtained!==obtained)continue;
      for(const name of item.sources){
        const kind=item.routes[name], key=kind+'\0'+name;
        if(!groups.has(key))groups.set(key,{name,kind,items:[]});
        groups.get(key).items.push(item);
      }
    }
    return [...groups.values()].map(group=>`<section class="wishlist-group">
      <div class="wishlist-group-head"><h3>${esc(group.name)}</h3><a class="wishlist-action" href="${esc(wishlist.routeFor(group.kind,group.name))}" aria-label="${esc(group.name)}の報酬を見る">報酬を見る</a></div>
      <ul>${group.items.map(item=>`<li class="wishlist-entry">${wishlist.itemLink(item)}<label class="wishlist-check"><input type="checkbox" data-hash="${item.hash}" aria-label="${esc(item.name)}：取得済み" ${obtained?'checked':''}><span>取得済み</span></label></li>`).join('')}</ul>
    </section>`).join('');
  }
  wishlist.observe(()=>{
    const items=wishlist.items(), done=items.filter(item=>item.obtained).length;
    document.getElementById('wishlistCount').textContent=`未取得 ${items.length-done}件`;
    document.getElementById('wishlistAcquiredCount').textContent=`${done}件`;
    pending.innerHTML=groups(false)||`<p class="wishlist-empty">${done?'未取得のアイテムはありません。':'まだ登録されていません。各コンテンツの報酬一覧から追加できます。'}</p>`;
    acquired.innerHTML=groups(true);
    history.hidden=done===0;
    status.textContent=wishlist.status();
  });
  document.getElementById('dungeonWishlist').addEventListener('change',event=>{
    const box=event.target.closest('.wishlist-check input');
    if(!box)return;
    const hash=box.dataset.hash, checked=box.checked;
    const item=wishlist.items().find(item=>item.hash===hash);
    if(!item)return;
    const panel=checked?pending:acquired;
    const controls=[...panel.querySelectorAll('input')];
    const i=controls.indexOf(box);
    const next=controls.slice(i+1).find(el=>el.dataset.hash!==hash)||controls.slice(0,i).reverse().find(el=>el.dataset.hash!==hash);
    const saved=wishlist.setObtained(hash,checked);
    const focus=(next&&panel.querySelector(`input[data-hash="${next.dataset.hash}"]`))||
      (checked&&!history.hidden?history.querySelector('summary'):document.getElementById('wishlistHeading'));
    focus.focus({preventScroll:true});
    document.getElementById('wishlistFeedback').textContent=`${item.name}：${checked?'取得済みにしました':'未取得に戻しました'}。${saved?'':' この変更は保存できませんでした。'}`;
  });
})();
