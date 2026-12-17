window.PortalRecipes=(()=>{
 let ready;
 const jobs=['木工師','鍛冶師','甲冑師','彫金師','革細工師','裁縫師','錬金術師','調理師'];
 function conditions(r){
  return 'Lv'+r.level+'★'.repeat(r.stars)+(r.scaling?'（可変）':'')+'・工数'+r.difficulty+'・品質'+r.quality+'・耐久'+r.durability+'（ID '+r.id+'）';
 }
 function load(){
  return ready??=Promise.all([PortalDB.load('recipes'),PortalDB.items()]).then(([raw,items])=>{
   const byItem=new Map(),byRecipe=new Map(),uses=new Map();
   for(const [key,[item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,parts,cosmic=0,profile]] of Object.entries(raw)){
    const id=Number(key),ingredients=[],amounts=[];
    for(let i=0;i<parts.length;i+=2){
     ingredients.push(parts[i]);amounts.push(parts[i+1]);
     if(parts[i]>19){
      if(!uses.has(parts[i]))uses.set(parts[i],new Set());
      uses.get(parts[i]).add(id);
     }
    }
    const record={profile,id,item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,cosmic,
     fields:{CraftType:job,AmountResult:yieldQty,Ingredient:ingredients,AmountIngredient:amounts}};
    byRecipe.set(id,record);
    if(!byItem.has(item))byItem.set(item,[]);
    byItem.get(item).push(record);
   }
   const duplicateNames=new Set(),names=new Set();
   for(const item of byItem.keys()){
    const name=items.get(item)[1];
    if(names.has(name))duplicateNames.add(name);
    names.add(name);
   }
   for(const rows of byItem.values()){
    for(const r of rows)r.variant=duplicateNames.has(items.get(r.item)[1])||rows.some(other=>other.job===r.job&&other.id!==r.id);
   }
   return {items,byItem,byRecipe,uses,duplicateNames};
  }).catch(e=>{ready=null;throw e});
 }
async function expandStructured(itemId,label,qty,maxDepth,base,steps,crystalTotals,recipeByItem){
 const {items,byItem}=await load();
 // Combine demands at each depth before rounding. Reuse spare output at later depths.
 const surplus=new Map();
 let pending=new Map([[itemId,{name:label,qty}]]);
 for(let depth=0;pending.size;depth++){
  const next=new Map();
  for(const [id,{name,qty:needed}] of pending){
   const stock=surplus.get(id)||0,used=Math.min(needed,stock),qty=needed-used;
   surplus.set(id,stock-used);
   if(!qty)continue;
   const rec=depth<maxDepth?await recipeByItem(id,name,depth===0):null;
   if(!rec){
    const prior=base.get(id);
    base.set(id,{name,qty:(prior?.qty||0)+qty});
    continue;
   }
   const f=rec.fields||{},yieldQty=Math.max(1,+f.AmountResult||1),crafts=Math.ceil(qty/yieldQty),produced=crafts*yieldQty;
   surplus.set(id,(surplus.get(id)||0)+produced-qty);
   const step={name,qty:produced,depth,crystals:[],ingredients:[]};
   const ings=f.Ingredient||[],amounts=f.AmountIngredient||[];
   for(let i=0;i<ings.length;i++){
    const childId=ings[i],amount=+(amounts[i]||0);
    if(!childId||!amount)continue;
    const need=crafts*amount,n=items.get(childId)[1];
    if(childId>=2&&childId<=19){
     step.crystals.push({name:n,qty:need});
     crystalTotals[n]=(crystalTotals[n]||0)+need;
    }else{
     const prior=next.get(childId);
     next.set(childId,{name:n,qty:(prior?.qty||0)+need});
     const crafted=depth+1<maxDepth?byItem.has(childId):(surplus.get(childId)||0)>=next.get(childId).qty;
     step.ingredients.push({name:n,qty:need,crafted});
    }
   }
   steps.push(step);
  }
  pending=next;
 }
}

 function intermediate(rows,index,job){
  if(index!=null)return rows[index];
  if(rows.length===1)return rows[0];
  const signature=r=>JSON.stringify([r.yieldQty,r.fields.Ingredient.map((id,i)=>[id,r.fields.AmountIngredient[i]]).filter(([id])=>id>19).sort()]);
  if(new Set(rows.map(signature)).size!==1)return null;
  return rows.find(r=>r.job===job)||rows[0];
 }
 function entries(base,totals){
  return [...base].map(([id,x])=>[id,x.name,x.qty]).concat(Object.entries(totals).map(([name,n])=>[name,name,n]));
 }
 async function matchesShopping(saved){
  const {items,byRecipe,byItem}=await load();
  const root=byRecipe.get(saved.recipe);
  if(!root)return false;
  const choices=new Map(saved.choices||[]);
  if(choices.size!==(saved.choices||[]).length)return false;
  for(const [id,index] of choices){
   const rows=byItem.get(id);
   if(!rows?.[index])return false;
   if(id===root.item&&rows.filter(r=>r.job===root.job)[index]!==root)return false;
  }
  const base=new Map(),totals={};
  function resolve(id,name,first){
   if(first)return root;
   const rows=byItem.get(id);
   if(!rows)return null;
   const r=intermediate(rows,choices.get(id),root.job);
   if(!r)throw Error('中間素材のレシピが特定できません。');
   return r;
  }
  await expandStructured(root.item,items.get(root.item)[1],saved.qty,Number(saved.depth??4),base,[],totals,resolve);
  return JSON.stringify([root.id,entries(base,totals)])===saved.sig;
 }
 return {jobs,load,conditions,expandStructured,intermediate,entries,matchesShopping};
})();
