(()=>{
 const input=document.getElementById('portalQuery'),out=document.getElementById('portalMatches');
 const {load,href,normalize}=PortalDB;
 let timer,rev=0;
 function node(tag,text,cls){
  const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;
 }
 function action(parent,text,path,query,hash=''){
  const a=node('a',text,'portal-action');a.href=href(path,query)+hash;parent.append(a);
 }
 async function search(token){
  const q=normalize(input.value);
  if(!q){out.replaceChildren();return}
  out.textContent='検索しています…';
  const results=await Promise.allSettled([load('pages'),load('reward-index'),PortalRecipes.load(),load('fishing-index')]);
  if(token!==rev)return;
  const [pages,rewards,craft,fish]=results.map(r=>r.value);
  const found=document.createDocumentFragment();
  const match=text=>normalize(text).includes(q);
  function group(title,rows,render){
   if(!rows.length)return;
   const section=node('section','');
   section.append(node('h3',title+'　'+rows.length+'件'));
   let pos=0;
   const more=node('button','続きを表示','portal-action');more.type='button';
   function next(){
    more.remove();
    for(const r of rows.slice(pos,pos+6))render(section,r);
    pos+=6;
    if(pos<rows.length)section.append(more);
   }
   more.onclick=next;next();found.append(section);
  }
  group('ページ・ガイド',(pages||[]).filter(([,t,k])=>match(t+' '+k)),(s,[path,t])=>action(s,t,path));
  group('コンテンツ',(rewards?.duties||[]).filter(([,n])=>match(n)),(s,[k,n])=>action(s,n,'battle/'+k+'/',{wishlistDuty:n},'#wishlist-source'));
  function variant(r){return r.variant?' '+PortalRecipes.conditions(r):''}
  if(craft){
   const {items,byItem,byRecipe,uses}=craft;
   const hits=[],fishGroups=new Map();
   const fishIds=new Set((fish||[]).map(row=>row.id));
   for(const [id,name] of items.values()){
    const key=normalize(name);
    if(fishIds.has(id)&&!byItem.has(id)&&!uses.has(id)){
     if(fishGroups.has(name)){fishGroups.get(name).push(id);continue}
     fishGroups.set(name,[id]);
    }
    if(key.includes(q))hits.push([id,name,key===q?0:key.startsWith(q)?1:2]);
   }
   hits.sort((a,b)=>a[2]-b[2]||a[1].length-b[1].length);
   group('アイテム・製作',hits,(section,[id,name])=>{
    const row=node('div','','portal-hit');
    row.append(node('strong',name));
    if(craft.duplicateNames.has(name))row.append(node('small','アイテムID '+id));
    action(row,'入手先','battle/reverse/',{q:name});
    const group=fishGroups.get(name);
    if(group?.length>1&&group.includes(id)){
     const variants=node('details','');
     variants.append(node('summary','アイテム詳細（'+group.length+'種類）'));
     for(const itemId of group)action(variants,'ID '+itemId,'battle/item/',{id:itemId,name});
     row.append(variants);
    }else action(row,'詳細','battle/item/',{id,name});
    for(const r of byItem.get(id)||[])action(row,PortalRecipes.jobs[r.job]+'で製作'+variant(r),'crafter/materials/',{recipe:r.id});
    const nodes=FF14Catalog.nodes.filter(n=>n.itemId===id);
    if(nodes.length)action(row,'採集場所・時間','gatherer/timed-nodes/',{item:id});
    if(uses.has(id)){
     const details=node('details','');
     details.append(node('summary','この素材を使う製作物（'+uses.get(id).size+'件）'));
     details.ontoggle=()=>{
      if(!details.open||details.children.length>1)return;
      for(const recipeId of uses.get(id)){
       const r=byRecipe.get(recipeId);
       action(details,items.get(r.item)[1]+'（'+PortalRecipes.jobs[r.job]+'）'+variant(r),'crafter/materials/',{recipe:r.id});
      }
     };
     row.append(details);
    }
    section.append(row);
   });
  }
  group('魚・釣り場',PortalState.fishRows(fish||[]).filter(x=>match([x.name,x.area,x.spot].join(' '))),(s,x)=>action(s,x.name,'gatherer/fishing/',{q:x.name}));
  if(results.some(r=>r.status==='rejected'))found.append(node('p','一部のデータを読み込めませんでした。再検索してください。'));
  if(!found.childNodes.length)found.append(node('p','該当するものがありません。短い言葉で試してください。'));
  out.replaceChildren(found);
 }
 function queue(delay){
  clearTimeout(timer);out.replaceChildren();const token=++rev;
  timer=setTimeout(()=>search(token).catch(()=>{if(token===rev)out.textContent='検索できませんでした。もう一度お試しください。'}),delay);
 }
 input.form.onsubmit=e=>{e.preventDefault();queue(0)};
 input.oninput=e=>{if(!e.isComposing)queue(260)};
 input.oncompositionend=()=>queue(260);
 input.form.onreset=()=>{clearTimeout(timer);rev++;out.replaceChildren()};
})();
