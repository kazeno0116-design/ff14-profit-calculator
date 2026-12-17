// Shared rules for saved fields and for discarding work after an edit.
window.PortalState=(()=>{
 const limits={craftsmanship:1,control:1,cp:0};
 function integer(value,min=0){
  if(typeof value==='string'&&!/^\d+$/.test(value))return false;
  return (typeof value==='string'||typeof value==='number')&&Number.isSafeInteger(Number(value))&&Number(value)>=min;
 }
 const statusField=(key,value)=>value===''||integer(value,limits[key]);
 const validStatus=data=>data&&Object.keys(limits).every(key=>statusField(key,data[key]));
 const validMaterial=row=>row&&(row.reviewZero==null||typeof row.reviewZero==='boolean')&&typeof row.name==='string'&&integer(row.qty)&&(row.price===''||integer(row.price));
 function validProfit(data){
  return data&&(data.explicitPrices==null||typeof data.explicitPrices==='boolean')&&integer(data.sell)&&integer(data.yield,1)&&Array.isArray(data.materials)&&data.materials.every(validMaterial)
   &&(data.tax==null||(Number.isFinite(data.tax)&&data.tax>=0&&data.tax<=100&&Number.isInteger(data.tax*10)))
   &&(data.craftTimeSeconds==null||integer(data.craftTimeSeconds))&&(data.target==null||integer(data.target));
 }
 function calcResult(materials,sell,yld,tax,craftSec,target){
  const netMilli=sell*yld*(1000-Math.round(tax*10));
  const netRevenue=netMilli/1000,materialCost=materials.reduce((a,x)=>a+x.qty*x.price,0);
  const profitMilli=netMilli-materialCost*1000,profit=profitMilli/1000;
  const crafts=profit>0?Math.ceil(target*1000/profitMilli):null;
  const totalCraftSec=crafts==null?null:crafts*craftSec;
  const hourly=craftSec>0?profitMilli*18/(craftSec*5):null;
  const totalCost=crafts==null?null:crafts*materialCost;
  return {netRevenue,materialCost,profit,crafts,totalCraftSec,hourly,totalCost,itemCount:crafts==null?null:crafts*yld};
 }
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 function validComparison(r){
  if(!r||!count(r.sell)||!count(r.target))return false;
  const seconds=r.craftSec??(r.craftTime??1)*60;
  if(!count(seconds)||(r.craftTime!=null&&(!Number.isFinite(r.craftTime)||r.craftTime<0)))return false;
  const result=r.result??r.buy;
  if(!Number.isFinite(result?.profit))return false;
  if(r.result&&r.craftSec==null)return false;
  const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=Math.max(1e-7,Math.abs(b)*Number.EPSILON*4);
  if(result.hourly!=null&&(!seconds||!close(result.hourly,result.profit*3600/seconds)))return false;
  // Early comparison records contain only a summary.
  if(!r.result||(!('materials' in r)&&!('yld' in r)&&!('tax' in r)))return true;
  if(!validProfit({...r,yield:r.yld})||r.tax==null||!r.materials.length||
     r.materials.some(m=>!count(m.price)||!count(m.qty)||!m.qty))return false;
  const actual=calcResult(r.materials,r.sell,r.yld,r.tax,seconds,r.target);
  return actual.profit>0&&Object.entries(actual).every(([key,n])=>n===null?result[key]===null:close(result[key],n));
 }
 function validShopping(x){
  if(!x||!count(x.recipe)||!x.recipe||!count(x.qty)||!x.qty||
     (x.depth!=null&&!['2','4','8'].includes(String(x.depth)))||
     !Array.isArray(x.checked)||typeof x.sig!=='string')return false;
  if(x.choices!=null&&(!Array.isArray(x.choices)||!x.choices.every(p=>Array.isArray(p)&&p.length===2&&p[0]>0&&p.every(count))))return false;
  try{
   const pair=JSON.parse(x.sig);
   if(!Array.isArray(pair)||pair.length!==2||pair[0]!==x.recipe||!Array.isArray(pair[1])||!pair[1].length)return false;
   const ids=new Set();
   for(const row of pair[1]){
    if(!Array.isArray(row)||row.length!==3)return false;
    const [id,name,qty]=row;
    if(typeof name!=='string'||!name||(!(count(id)&&id>0)&&id!==name)||!count(qty)||!qty||ids.has(id))return false;
    ids.add(id);
   }
   return new Set(x.checked).size===x.checked.length&&x.checked.every(id=>ids.has(id));
  }catch{return false}
 }
 function skills(data){
  const steady=data.cosmicSteady??(data.cosmic==='steady');
  const miracle=data.cosmicMiracle??(data.cosmic==='miracle');
  return {...data,cosmicSteady:!!steady,cosmicMiracle:!steady&&!!miracle};
 }
 function watch(elements,reset){
  for(const element of elements){
   element.addEventListener('input',reset);
   element.addEventListener('change',reset);
  }
 }
 function lookup(input,button,out,search,failure){
  let revision=0,query=input.value;
  const label=button.textContent;
  function unlock(){button.disabled=false;button.textContent=label}
  watch([input],()=>{
   if(query===input.value)return;
   query=input.value;
   revision++;unlock();
   out.replaceChildren();
  });
  button.onclick=async()=>{
   const token=++revision;
   query=input.value;
   const q=query.trim();
   out.classList.remove('is-empty');
   if(!q){unlock();out.textContent='検索する名前を入力してください。';return}
   button.disabled=true;button.textContent='検索中…';out.textContent='検索中…';
   const current=()=>token===revision&&input.value===query;
   try{await search(q,current)}
   catch(error){if(current())failure(q,error)}
   finally{if(token===revision)unlock()}
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)button.click()});
  const initial=new URLSearchParams(location.search).get('q');
  if(initial){input.value=initial;button.click()}
 }
 // Keep all item IDs in the catalogue. Collapse only identical fishing information.
 function fishRows(rows){
  const seen=new Set();
  return rows.filter(row=>{
   const key=JSON.stringify([row.name,row.area,row.spot,row.level,row.text]);
   if(seen.has(key))return false;
   seen.add(key);return true;
  });
 }
 return {calcResult,validComparison,validShopping,integer,statusField,validStatus,validProfit,skills,watch,lookup,fishRows};
})();
