// Shared rules for saved fields and for discarding work after an edit.
window.PortalState=(()=>{
 const limits={craftsmanship:1,control:1,cp:0};
 function integer(value,min=0){
  if(typeof value==='string'&&!/^\d+$/.test(value))return false;
  return (typeof value==='string'||typeof value==='number')&&Number.isSafeInteger(Number(value))&&Number(value)>=min;
 }
 const statusField=(key,value)=>value===''||integer(value,limits[key]);
 const validStatus=data=>data&&Object.keys(limits).every(key=>statusField(key,data[key]));
 const validMaterial=row=>row&&typeof row.name==='string'&&integer(row.qty)&&(row.price===''||integer(row.price));
 function validProfit(data){
  return data&&integer(data.sell)&&integer(data.yield,1)&&Array.isArray(data.materials)&&data.materials.every(validMaterial)
   &&(data.tax==null||(Number.isFinite(data.tax)&&data.tax>=0&&data.tax<=100&&Number.isInteger(data.tax*10)))
   &&(data.craftTimeSeconds==null||integer(data.craftTimeSeconds))&&(data.target==null||integer(data.target));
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
 return {integer,statusField,validStatus,validProfit,skills,watch,lookup,fishRows};
})();
