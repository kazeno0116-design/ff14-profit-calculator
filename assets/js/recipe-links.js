(()=>{
 const db=PortalDB;
 const {jobs,load}=PortalRecipes;
 const params=new URLSearchParams(location.search);
 const el=(tag,text,cls)=>{
  const node=document.createElement(tag);node.textContent=text;
  if(cls)node.className=cls;
  return node;
 };
 const link=(text,path,query)=>{
  const a=el('a',text,'portal-action');a.href=db.href(path,query);return a;
 };
 const box=()=>el('section','','portal-box');
 const button=text=>{const b=el('button',text,'portal-action');b.type='button';return b};
 function mode(r){
  if(r.scaling||!r.level||!r.difficulty||!r.quality||!r.durability)return '';
  if(r.cosmic){
   if(r.level!==100)return '';
   if(r.expert)return r.stars===1?([702,703].includes(r.profile?.[0])?'cosmicExpertAlt':'cosmicExpert'):'';
   return 'cosmic';
  }
  if(r.expert)return r.level===100?'100expert':'';
  if(r.level===100&&r.stars)return '100s'+r.stars;
  if([50,60,70,80,90].includes(r.level)&&r.stars>=2&&r.stars<=4)return r.level+'s2to4';
  return String(Math.max(50,r.level));
 }
 const key='ff14:shopping:v1';
 let resume;
 function syncResume(){
  let previous;
  try{previous=JSON.parse(localStorage.getItem(key))}catch{}
  if(!previous?.recipe){resume?.remove();resume=null;return}
  if(!resume){
   resume=link('前回の買い物リストを開く','crafter/materials/',{});
   recipeItemSearch.after(resume);
  }
  resume.href=db.href('crafter/materials/',{recipe:previous.recipe,qty:previous.qty,depth:previous.depth,resume:1});
 }
 function shopping(container,id,entries,opening){

  const panel=box(),head=el('h3','買い物リスト'),status=el('p','');
  const sig=JSON.stringify([id,entries]);
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const known=new Set(entries.map(row=>row[0]));
  const checked=new Set(saved?.sig===sig&&Array.isArray(saved.checked)?saved.checked.filter(k=>known.has(k)):[]);
  // Capture the successful request. Reopening the URL must reproduce this list.
  const qty=Number(recipeItemQty.value),depth=recipeDepth.value,choices=[...recipeChoice];
  const url=new URL(location.href);
  url.searchParams.set('recipe',id);
  url.searchParams.set('qty',qty);
  url.searchParams.set('depth',depth);
  url.searchParams.delete('resume');
  url.searchParams.delete('choices');
  if(choices.length)url.searchParams.set('choices',JSON.stringify(choices));
  history.replaceState(history.state,'',url);
  const snapshot={sig,url:location.pathname,name:recipeItemQuery.value,recipe:id,qty,depth,choices};
  function save(){
   status.textContent=checked.size+' / '+entries.length+' 種類を用意しました';
   try{localStorage.setItem(key,JSON.stringify({...snapshot,checked:[...checked]}));syncResume()}
   catch{status.textContent+='（保存できませんでした）'}
  }
  panel.append(head,status);
  for(const [iid,name,qty] of entries){
   const line=el('div','','shopping-line'),label=el('label',''),input=el('input','');
   input.type='checkbox';input.checked=checked.has(iid);
   input.onchange=()=>{if(input.checked)checked.add(iid);else checked.delete(iid);save()};
   label.append(input,el('span',name+' × '+qty));
   line.append(label,link('入手先','battle/reverse/',{q:name}));panel.append(line);
  }
  const reset=button('チェックをすべて外す');
  reset.onclick=()=>{checked.clear();panel.querySelectorAll('input').forEach(x=>x.checked=false);save()};
  panel.append(reset);container.append(panel);
  // Update the current shopping list without replacing an unrelated saved recipe.
  if(!opening&&saved?.recipe===id)save();
  status.textContent=checked.size+' / '+entries.length+' 種類を用意しました';
 }
 window.showRecipeLinks=function(container,r,base,totals,opening){
  const panel=box();
  panel.append(el('h3',jobs[r.job]+'・1回で'+r.yieldQty+'個'));
  if(r.variant)panel.append(el('p',PortalRecipes.conditions(r)));
  panel.append(link('製作利益を計算','crafter/gil/',{recipe:r.id}));
  if(mode(r))panel.append(link('マクロを生成','crafter/macro/',{recipe:r.id}));
  else if(r.cosmic)panel.append(el('p','このコスモレシピはレベル可変または未対応のため、マクロの自動設定はできません。'));
  else panel.append(el('p','レベル可変または未対応のレシピです。マクロの条件はゲーム内でご確認ください。'));
  container.prepend(panel);
  shopping(container,r.id,PortalRecipes.entries(base,totals),opening);
 };
 async function start(){
  if(document.getElementById('recipeItemQuery')){
   syncResume();
   window.addEventListener('pageshow',syncResume);
   window.addEventListener('storage',e=>{if(!e.key||e.key===key)syncResume()});
  }
  const id=Number(params.get('recipe'));
  if(!id)return;
  const target=document.querySelector('#generatorPanel,#recipeSearchResult,#profitResult');
  if(!target)return;
  const note=box();target.before(note);
  note.textContent='製作条件を読み込んでいます…';
  let changed=false;
  const mark=e=>{if(e.isTrusted)changed=true};
  document.addEventListener('input',mark);
  try{
   const {items,byRecipe,byItem}=await load(),r=byRecipe.get(id);
   if(!r)throw Error();
   const name=items.get(r.item)[1];
   note.textContent=name+'　'+jobs[r.job]+'　Lv'+r.level+'★'.repeat(r.stars);
   if(changed){note.append(el('p','入力を開始したため、自動入力を中止しました。'));return}
   if(target.id==='recipeSearchResult'){
    recipeItemQuery.value=name;recipeCraft.value=r.job;
    if(Number.isSafeInteger(Number(params.get('qty')))&&Number(params.get('qty'))>0)recipeItemQty.value=params.get('qty');
    if(['2','4','8'].includes(params.get('depth')))recipeDepth.value=params.get('depth');
    if(params.has('choices')){
     try{
      const pairs=JSON.parse(params.get('choices'));
      if(Array.isArray(pairs))for(const pair of pairs){
       if(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&byItem.get(pair[0])?.[pair[1]])recipeChoice.set(...pair);
      }
     }catch{}
    }else if(params.get('resume')==='1'){
     try{
      const previous=JSON.parse(localStorage.getItem(key));
      if(previous?.recipe===id&&Array.isArray(previous.choices)){
       for(const pair of previous.choices)if(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger))recipeChoice.set(...pair);
      }
     }catch{}
    }
    recipeChoice.set(r.item,byItem.get(r.item).filter(x=>x.job===r.job).indexOf(r));
    await calculate({row_id:r.item,fields:{Name:name}},true);note.remove();
   }else if(target.id==='profitResult'){
    const apply=button('このレシピの素材を入力');
    note.append(el('p','1回分の直接素材と完成個数を反映し、売価を0に戻し、素材単価を空欄にします。'),apply);
    apply.onclick=()=>{
     invalidateProfit();materialRows.replaceChildren();refreshLegacyNotice();craftYield.value=r.yieldQty;sellPrice.value=0;
     r.fields.Ingredient.forEach((iid,i)=>addRow({name:items.get(iid)[1],qty:r.fields.AmountIngredient[i]}));
     saveProfitInputs();apply.remove();note.textContent=name+'　売価と各素材の単価を入力してください。';
     sellPrice.focus();
    };
    document.querySelector('#sellPrice').closest('.article-card').prepend(note);
   }else{
    const level=mode(r);
    if(!level||![...recipeLevel.options].some(x=>x.value===level)){
     note.append(el('p','このレシピは自動設定の対象外です。ゲーム内の数値を確認してください。'));return;
    }
    if(!Array.isArray(r.profile)||r.profile.length!==5||!r.profile.every(n=>Number.isSafeInteger(n)&&n>0))throw Error();
    recipeLevel.linkedRecipe={mode:level,profile:r.profile,level:r.level,stars:r.stars,id:r.id};
    recipeLevel.addEventListener('input',()=>{
     if(recipeLevel.value!==level&&recipeLevel.linkedRecipe){
      delete recipeLevel.linkedRecipe;
      note.textContent='レシピの種類を変更したため、手動設定の補正を使用しています。';
     }
    });
    note.append(el('p','レシピID '+r.id+' の補正を適用（テーブル '+r.profile[0]+'）。'));
    for(const [key,value] of Object.entries({recipeLevel:level,difficulty:r.difficulty,maxQuality:r.quality,durability:r.durability,initialQuality:0})){
     const field=document.getElementById(key);field.value=value;
     field.dispatchEvent(new Event('input'));field.dispatchEvent(new Event('change'));
    }
    if(r.cosmic)note.append(el('p','コスモエクスプローラーの製作条件です。専用アクションはミッションに合わせて選んでください。'));
    note.append(el('p','初期品質は0です。HQ素材を使う場合は調整してください。'));
   }
  }catch{note.textContent='レシピを読み込めませんでした。条件を手動で入力してください。'}
  finally{document.removeEventListener('input',mark)}
 }
 start();
})();
