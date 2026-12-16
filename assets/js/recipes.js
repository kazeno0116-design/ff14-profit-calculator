window.PortalRecipes=(()=>{
 let ready;
 const jobs=['木工師','鍛冶師','甲冑師','彫金師','革細工師','裁縫師','錬金術師','調理師'];
 function load(){
  return ready??=Promise.all([PortalDB.load('recipes'),PortalDB.items()]).then(([raw,items])=>{
   const byItem=new Map(),byRecipe=new Map(),uses=new Map();
   for(const [key,[item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,parts]] of Object.entries(raw)){
    const id=Number(key),ingredients=[],amounts=[];
    for(let i=0;i<parts.length;i+=2){
     ingredients.push(parts[i]);amounts.push(parts[i+1]);
     if(parts[i]>19){
      if(!uses.has(parts[i]))uses.set(parts[i],new Set());
      uses.get(parts[i]).add(item);
     }
    }
    const record={id,item,job,yieldQty,level,stars,difficulty,quality,durability,expert,scaling,
     fields:{CraftType:job,AmountResult:yieldQty,Ingredient:ingredients,AmountIngredient:amounts}};
    byRecipe.set(id,record);
    if(!byItem.has(item))byItem.set(item,[]);
    byItem.get(item).push(record);
   }
   return {items,byItem,byRecipe,uses};
  }).catch(e=>{ready=null;throw e});
 }
 return {jobs,load};
})();
