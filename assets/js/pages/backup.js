(()=>{
 const get=id=>document.getElementById(id);
 const status=get('backupStatus'),apply=get('restoreBackup');
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const list=(x,check)=>Array.isArray(x)&&x.every(check);
 const validators=new Map([
  ['ff14-portal:dungeon-wishlist:v1',['ほしいアイテム',x=>list(x,r=>object(r)&&/^[a-f0-9]{11}$/.test(r.hash)&&typeof r.name==='string'&&list(r.sources,k=>typeof k==='string'))]],
  ['ff14CrafterMacroGenerator.playerStatus.v2',['製作ステータス',PortalState.validStatus]],
  ['ff14CrafterMacroGenerator.skills.v1',['スキル設定',x=>object(x)&&list(x.enabled,k=>typeof k==='string')]],
  ['profitCalculatorInputs',['利益計算の入力',PortalState.validProfit]],
  ['profitComparisons',['利益の比較',x=>list(x,r=>Array.isArray(r?.materials)&&r.result&&PortalState.validComparison(r))]],
  ['ff14:shopping:v1',['買い物リスト',PortalState.validShopping]]
 ]);
 async function validate(doc){
  if(doc?.format!=='ff14-portal/1'||!object(doc.data))throw Error();
  const entries=Object.entries(doc.data);
  if(!entries.length||!entries.every(([k,v])=>validators.has(k)&&validators.get(k)[1](v)))throw Error();
  const shopping=doc.data['ff14:shopping:v1'];
  if(shopping&&!await PortalRecipes.matchesShopping(shopping))throw Error('買い物の条件が一致しません。');
  return entries.map(([key,value])=>[key,key==='ff14CrafterMacroGenerator.skills.v1'?PortalState.skills(value):value]);
 }
 function current(){
  const data={},warnings=[];
  for(const [key,[name,valid]] of validators){
   const raw=localStorage.getItem(key);
   if(raw===null)continue;
   try{
    let value=JSON.parse(raw);
    if(key==='ff14CrafterMacroGenerator.playerStatus.v2'&&object(value)&&!valid(value)){
     const fields=['craftsmanship','control','cp'];
     const bad=fields.filter(k=>!PortalState.statusField(k,value[k]));
     if(bad.length===fields.length)throw Error();
     for(const k of bad)value[k]='';
     warnings.push('製作ステータスの不正な値は空欄にしました。');
    }
   if(key==='profitComparisons'&&Array.isArray(value)){
    const complete=value.filter(row=>valid([row]));
    if(complete.length!==value.length)warnings.push('計算根拠のない旧形式や不正な比較結果は除外しました。');
    if(!complete.length&&value.length)continue;
    value=complete;
   }
   if(!valid(value))throw Error();
    data[key]=key==='ff14CrafterMacroGenerator.skills.v1'?PortalState.skills(value):value;
   }catch{warnings.push(name+'は読み取れないため除外しました。')}
  }
  return {doc:{format:'ff14-portal/1',data},warning:warnings.join(' ')};
 }
 function download(doc){
  const url=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='FF14-portal-'+Date.now()+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 get('saveBackup').onclick=async()=>{
  try{
   let {doc,warning}=current();
   const key='ff14:shopping:v1';
   if(doc.data[key]){
    try{
     if(!await PortalRecipes.matchesShopping(doc.data[key]))throw Error();
    }catch{
     delete doc.data[key];
     warning+='買い物リストはレシピと照合できず除外しました。通信と数量を確認してください。';
    }
   }
   if(!Object.keys(doc.data).length){status.textContent=warning||'保存済みデータがありません。';return}
   await validate(doc);download(doc);status.textContent='バックアップのダウンロードを開始しました。'+warning;
  }catch{status.textContent='保存データを読み取れません。ブラウザの設定と各ツールの保存内容を確認してください。'}
 };
 let pending=null,rev=0;
 get('readBackup').onchange=async event=>{
  const token=++rev,file=event.target.files[0];
  pending=null;apply.disabled=true;status.textContent='';
  if(!file)return;
  try{
   if(file.size>8000000)throw Error();
   const fileData=JSON.parse(await file.text());
   const entries=await validate(fileData);
   if(token!==rev)return;
   pending=entries;apply.disabled=false;
   status.textContent='次の項目を置き換えます。'+entries.map(([key])=>validators.get(key)[0]).join('、');
  }catch{if(token===rev)status.textContent='このファイルは復元できません。保存内容は変更していません。'}
 };
 apply.onclick=()=>{
  if(!pending||!confirm('表示された項目をバックアップの内容で置き換えますか？'))return;
  const rollback=[];
  try{
   for(const [key,value] of pending){
    const before=localStorage.getItem(key);
    localStorage.setItem(key,JSON.stringify(value));rollback.push([key,before]);
   }
   apply.disabled=true;pending=null;get('readBackup').value='';
   status.textContent='復元しました。開いているツールは再読み込みしてください。';
  }catch{
   try{
    for(const [key,value] of rollback.reverse())value===null?localStorage.removeItem(key):localStorage.setItem(key,value);
    status.textContent='復元に失敗したため、変更を取り消しました。';
   }catch{status.textContent='一部を元に戻せませんでした。保存内容をご確認ください。'}
  }
 };
})();
