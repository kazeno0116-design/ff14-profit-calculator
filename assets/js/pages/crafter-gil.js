function revealResult(el){if(el)el.classList.remove('is-empty')}
const DEFAULT_ROWS=3;let currentResult=null;
function esc(s){return FF14Tools.esc(s)}
function fmt(n,d=0){return Number(n).toLocaleString('ja-JP',{maximumFractionDigits:d})}
function num(id){return Math.max(0,Number(document.getElementById(id).value)||0)}
function fmtDuration(sec){sec=Math.max(0,Math.round(sec||0));const m=Math.floor(sec/60),s=sec%60;return m?`${m}分${s?`${s}秒`:''}`:`${s}秒`}
function rowTemplate(v={}){return `<div class="profit-material-row"><input class="pm-name" type="text" placeholder="素材名" value="${esc(v.name||'')}"><input class="pm-qty" type="number" min="0" step="1" value="${esc(v.qty??1)}"><input class="pm-price" type="number" min="0" step="1" placeholder="未入力" value="${esc(v.price??'')}"><button class="icon-remove" type="button" aria-label="削除">×</button></div>`}
const legacyNotice=document.createElement('div');
legacyNotice.className='portal-box';
legacyNotice.hidden=true;
materialRows.before(legacyNotice);
function refreshLegacyNotice(){
 const pending=[...materialRows.querySelectorAll('[data-review-zero]')];
 legacyNotice.hidden=!pending.length;
 legacyNotice.replaceChildren();
 if(!pending.length)return;
 const note=document.createElement('p'),accept=document.createElement('button');
 note.textContent='旧版で単価が0ギルの素材があります。購入する素材は単価を入力してください。対象：'+pending.map(row=>row.querySelector('.pm-name').value||'名称未入力').join('、');
 accept.type='button';accept.className='tool-btn secondary';accept.textContent='残りは自力調達（0ギル）で確定';
 accept.onclick=()=>{
  for(const row of pending)delete row.dataset.reviewZero;
  refreshLegacyNotice();saveProfitInputs();invalidateProfit();
 };
 legacyNotice.append(note,accept);
}
function bindRows(){
 materialRows.addEventListener('input',e=>{
  if(e.target.matches('.pm-price')&&e.target.closest('[data-review-zero]')){
   delete e.target.closest('[data-review-zero]').dataset.reviewZero;
   refreshLegacyNotice();
  }
 });
 materialRows.addEventListener('click',e=>{
  const button=e.target.closest('.icon-remove');
  if(button){button.closest('.profit-material-row').remove();refreshLegacyNotice();invalidateProfit();saveProfitInputs()}
 });
 materialRows.addEventListener('change',saveProfitInputs);
}
function addRow(v={}){materialRows.insertAdjacentHTML('beforeend',rowTemplate(v))}
function materialInputs(){
 return [...materialRows.querySelectorAll('.profit-material-row')].map(row=>{
  const price=row.querySelector('.pm-price').value;
  return {...(row.dataset.reviewZero?{reviewZero:true}:{}),name:row.querySelector('.pm-name').value.trim(),qty:Number(row.querySelector('.pm-qty').value),price:price===''?'':Number(price)};
 });
}
function getMaterials(){return materialInputs().filter(x=>x.qty>0&&x.price!=='').map(x=>({...x,name:x.name||'素材'}))}
function invalidField(){
 return [...profitForm.querySelectorAll('input[type=number]')].find(f=>
  !f.validity.valid || (f.value===''&&!f.classList.contains('pm-price')) ||
  (f.id!=='marketTax'&&!Number.isSafeInteger(Number(f.value))));
}
function saveProfitInputs(){
 if(invalidField())return;
 const data={explicitPrices:true,sell:num('sellPrice'),yield:num('craftYield')||1,tax:num('marketTax'),craftTimeSeconds:num('craftSeconds'),target:num('targetProfit'),materials:materialInputs()};
 if(PortalState.validProfit(data))FF14Tools.save('profitCalculatorInputs',data);
}
function restoreProfitInputs(){const s=FF14Tools.load('profitCalculatorInputs',null);if(!PortalState.validProfit(s)){for(let i=0;i<DEFAULT_ROWS;i++)addRow();return}sellPrice.value=s.sell??0;craftYield.value=s.yield??1;marketTax.value=s.tax??5;craftSeconds.value=s.craftTimeSeconds??((s.craftTime??1)*60);targetProfit.value=s.target??100000;// Old untouched rows were stored as an unnamed unit at price zero.
 s.materials.forEach(m=>{
  const oldZero=!s.explicitPrices&&m.price!==''&&+m.price===0;
  const unused=oldZero&&!m.name&&+m.qty===1;
  addRow(unused?{...m,price:''}:m);
  if(!unused&&(oldZero||m.reviewZero)&&+m.qty>0&&+m.price===0)materialRows.lastElementChild.dataset.reviewZero='1';
 });
 refreshLegacyNotice();
}
const calcResult=PortalState.calcResult;
function materialsHtml(materials,crafts){if(crafts==null)return '';return materials.map(x=>`<div class="result-item"><strong>${esc(x.name)} × ${fmt(x.qty*crafts)}</strong><span>購入額 ${fmt(x.qty*crafts*x.price)}ギル</span></div>`).join('')}
function invalidateProfit(){
 if(currentResult||profitResult.querySelector('h3')||profitResult.textContent.includes('入力してください')){
   currentResult=null;
   profitResult.textContent='条件が変更されました。もう一度計算してください。';
 }
}
const profitForm=calcProfit.closest('.article-card');
PortalState.watch([profitForm],invalidateProfit);
function calc(){
 invalidateProfit();
 const field=invalidField();
 if(field){

     revealResult(profitResult);
     profitResult.textContent=field.id==='marketTax'?'販売手数料は0～100％の範囲で小数第1位まで入力してください。':
      field.id==='craftYield'?'完成品の個数は1以上の整数で入力してください。':'個数・金額・秒数は0以上の整数で入力してください。';
     field.focus();return;
   }
 if([...materialRows.querySelectorAll('[data-review-zero]')].some(row=>+row.querySelector('.pm-qty').value>0)){
  revealResult(profitResult);
  profitResult.textContent='旧版の素材単価を確認してください。';
  legacyNotice.querySelector('button').focus();return;
 }
 for(const row of materialRows.children){
   const price=row.querySelector('.pm-price'),qty=Number(row.querySelector('.pm-qty').value);
   if(qty>0&&price.value===''&&(row.querySelector('.pm-name').value.trim()||qty!==1)){
     revealResult(profitResult);
     profitResult.textContent='素材の購入単価を入力してください。自力で調達する場合は0を入力します。';
     price.focus();return;
   }
 }
 const sell=num('sellPrice'),yld=Math.max(1,num('craftYield')),tax=Math.min(100,num('marketTax')),craftSec=num('craftSeconds'),target=num('targetProfit'),materials=getMaterials();if(!sell||!materials.length){revealResult(profitResult);profitResult.innerHTML='<h3>入力が不足しています</h3><p>完成品の売価と、1つ以上の素材の購入単価を入力してください。</p>';return}const r=calcResult(materials,sell,yld,tax,craftSec,target);currentResult={timestamp:Date.now(),sell,yld,tax,craftSec,target,materials,result:r};revealResult(profitResult);if(r.profit<=0){profitResult.innerHTML='<h3>1回の製作で利益が出ません</h3><p>売価または素材価格を見直してください。</p>';return}profitResult.innerHTML=`<div class="profit-kpis"><div><small>1回の純利益</small><strong>${fmt(r.profit,3)} ギル</strong></div><div><small>目標まで</small><strong>${fmt(r.crafts)} 回</strong></div><div><small>時間効率</small><strong>${r.hourly==null?'—':fmt(r.hourly)+' ギル/時'}</strong></div><div><small>製作時間</small><strong>${fmtDuration(r.totalCraftSec)}</strong></div></div><div class="profit-detail"><span>完成品：${fmt(r.itemCount)}個</span><span>必要資金：${fmt(r.totalCost)}ギル</span></div><details><summary>目標までに必要な素材</summary><div class="result-list">${materialsHtml(materials,r.crafts)}</div></details><div class="tool-actions"><button class="tool-btn secondary" id="addComparison">この結果を比較に追加</button></div>`;document.getElementById('addComparison').onclick=()=>{if(currentResult)addComparison(currentResult)};saveProfitInputs()}
function savedComparisons(){
 const rows=FF14Tools.load('profitComparisons',[]);
 return Array.isArray(rows)?rows.filter(PortalState.validComparison).map(normalized):[];
}
function normalized(r){if(r.result)return r;/* old saved comparison migration */const b=r.buy||{};return{...r,craftSec:(r.craftTime??1)*60,result:{profit:b.profit||0,hourly:r.craftTime===0?null:(b.hourly??null),totalCraftSec:(b.totalTime||0)*60,crafts:b.crafts||null}}}
function addComparison(r){const arr=savedComparisons();arr.push(r);FF14Tools.save('profitComparisons',arr);renderComparisons()}
function comparisonHourly(r){
 if(r.craftSec===0)return null;
 // Recompute saved rates too, including records with floating point drift.
 if(r.craftSec>0&&Number.isFinite(r.result?.profit))return Math.round(r.result.profit*1000)*18/(r.craftSec*5);
 return Number.isFinite(r.result?.hourly)?r.result.hourly:null;
}
function renderComparisons(){const arr=savedComparisons();if(!arr.length){profitComparisons.innerHTML='<p class="muted-copy">まだ比較結果はありません。</p>';return}const vals=arr.map(comparisonHourly),bestIndex=vals.reduce((best,h,i)=>h!=null&&(best<0||h>vals[best])?i:best,-1);profitComparisons.innerHTML=arr.map((r,i)=>{const x=r.result||{},best=bestIndex>=0&&vals[i]===vals[bestIndex];return `<div class="saved-profit ${best?'is-best':''}"><div><small>${best?'時間効率 1位':'保存結果'}</small><h3>比較 ${i+1}</h3><p>売価 ${fmt(r.sell)} / 目標 ${fmt(r.target)}ギル</p></div><div class="saved-profit-metrics"><span>純利益 <strong>${fmt(x.profit||0,3)}G/回</strong></span><span>時間効率 <strong>${vals[i]==null?'—':fmt(vals[i])+'G/時'}</strong></span></div><button class="icon-remove" data-remove="${i}" type="button">×</button></div>`}).join('')+(bestIndex<0?'':bestReason(vals,bestIndex));profitComparisons.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const a=savedComparisons();a.splice(+b.dataset.remove,1);FF14Tools.save('profitComparisons',a);renderComparisons()})}
function bestReason(vals,bestIndex){
 const best=vals[bestIndex],leaders=vals.flatMap((v,i)=>v===best?['比較 '+(i+1)]:[]);
 const others=vals.filter(v=>v!=null&&v<best);
 let reason=leaders.length>1?'時間効率が同率で1位です。':'1時間あたりの利益が最も高い候補です。';
 if(others.length){
  const diff=best-Math.max(...others);
  reason+=diff<1?' 次点との差は1ギル/時未満です。':' 次点より約'+fmt(diff)+'ギル/時高くなっています。';
 }
 return '<div class="profit-best-reason"><strong>最も有利：'+leaders.join('、')+'</strong><p>'+reason+'</p></div>';
}
bindRows();addMaterial.onclick=()=>{invalidateProfit();addRow();saveProfitInputs()};calcProfit.onclick=calc;clearComparisons.onclick=()=>{FF14Tools.save('profitComparisons',[]);renderComparisons()};['sellPrice','craftYield','marketTax','craftSeconds','targetProfit'].forEach(id=>document.getElementById(id).addEventListener('change',saveProfitInputs));restoreProfitInputs();renderComparisons();
