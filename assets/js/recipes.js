window.PortalRecipes=(()=>{
 let ready;
 const jobs=['木工師','鍛冶師','甲冑師','彫金師','革細工師','裁縫師','錬金術師','調理師'];
 function conditions(r){
  return 'Lv'+r.level+'★'.repeat(r.stars)+(r.scaling?'（可変）':'')+'・工数'+r.difficulty+'・品質'+r.quality+'・耐久'+r.durability+'（ID '+r.id+'）';
 }
 function load(){
  return ready??=Promise.all([PortalDB.load('recipes'),PortalDB.items()]).then(([raw,items])=>{
   const byItem=new Map(),byRecipe=new Map(),uses=new Map();
   for(const [key,[item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,parts,cosmic=0]] of Object.entries(raw)){
    const id=Number(key),ingredients=[],amounts=[];
    for(let i=0;i<parts.length;i+=2){
     ingredients.push(parts[i]);amounts.push(parts[i+1]);
     if(parts[i]>19){
      if(!uses.has(parts[i]))uses.set(parts[i],new Set());
      uses.get(parts[i]).add(id);
     }
    }
    const record={id,item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,cosmic,
     fields:{CraftType:job,AmountResult:yieldQty,Ingredient:ingredients,AmountIngredient:amounts}};
    byRecipe.set(id,record);
    if(!byItem.has(item))byItem.set(item,[]);
    byItem.get(item).push(record);
   }
   for(const rows of byItem.values()){
    for(const r of rows)r.variant=rows.some(other=>other.job===r.job&&other.id!==r.id);
   }
   return {items,byItem,byRecipe,uses};
  }).catch(e=>{ready=null;throw e});
 }
 return {jobs,load,conditions};
})();
