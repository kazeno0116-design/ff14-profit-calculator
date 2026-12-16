function revealResult(el){if(el)el.classList.remove('is-empty')}
const DEFAULT_ROWS=3;let currentResult=null;
function esc(s){return FF14Tools.esc(s)}
function fmt(n,d=0){return Number(n).toLocaleString('ja-JP',{maximumFractionDigits:d})}
function num(id){return Math.max(0,Number(document.getElementById(id).value)||0)}
function fmtDuration(sec){sec=Math.max(0,Math.round(sec||0));const m=Math.floor(sec/60),s=sec%60;return m?`${m}分${s?`${s}秒`:''}`:`${s}秒`}
function rowTemplate(v={}){return `<div class="profit-material-row"><input class="pm-name" type="text" placeholder="素材名" value="${esc(v.name||'')}"><input class="pm-qty" type="number" min="0" step="1" value="${esc(v.qty??1)}"><input class="pm-price" type="number" min="0" step="1" value="${esc(v.price??0)}"><button class="icon-remove" type="button" aria-label="削除">×</button></div>`}
function bindRows(){document.querySelectorAll('.profit-material-row .icon-remove').forEach(b=>b.onclick=()=>{b.closest('.profit-material-row').remove();invalidateProfit();saveProfitInputs()});document.querySelectorAll('#materialRows input').forEach(i=>i.addEventListener('change',saveProfitInputs))}
function addRow(v={}){materialRows.insertAdjacentHTML('beforeend',rowTemplate(v));bindRows()}
function materialInputs(){return [...document.querySelectorAll('.profit-material-row')].map(r=>({name:r.querySelector('.pm-name').value.trim(),qty:Math.max(0,+r.querySelector('.pm-qty').value||0),price:Math.max(0,+r.querySelector('.pm-price').value||0)}))}
function getMaterials(){return materialInputs().filter(x=>x.qty>0).map(x=>({...x,name:x.name||'素材'}))}
function saveProfitInputs(){
 if([...profitForm.querySelectorAll('input[type=number]')].some(f=>!f.validity.valid))return;
 const data={sell:num('sellPrice'),yield:num('craftYield')||1,tax:num('marketTax'),craftTimeSeconds:num('craftSeconds'),target:num('targetProfit'),materials:materialInputs()};
 if(PortalState.validProfit(data))FF14Tools.save('profitCalculatorInputs',data);
}
function restoreProfitInputs(){const s=FF14Tools.load('profitCalculatorInputs',null);if(!PortalState.validProfit(s)){for(let i=0;i<DEFAULT_ROWS;i++)addRow();return}sellPrice.value=s.sell??0;craftYield.value=s.yield??1;marketTax.value=s.tax??5;craftSeconds.value=s.craftTimeSeconds??((s.craftTime??1)*60);targetProfit.value=s.target??100000;(Array.isArray(s.materials)?s.materials:Array(DEFAULT_ROWS).fill({})).forEach(addRow)}
function calcResult(materials,sell,yld,tax,craftSec,target){const netMilli=sell*yld*(1000-Math.round(tax*10));const netRevenue=netMilli/1000;const materialCost=materials.reduce((a,x)=>a+x.qty*x.price,0);const profitMilli=netMilli-materialCost*1000;const profit=profitMilli/1000;const crafts=profit>0?Math.ceil(target*1000/profitMilli):null;const totalCraftSec=crafts==null?null:crafts*craftSec;const hourly=craftSec>0?profit/(craftSec/3600):null;const totalCost=crafts==null?null:crafts*materialCost;return{netRevenue,materialCost,profit,crafts,totalCraftSec,hourly,totalCost,itemCount:crafts==null?null:crafts*yld}}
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
 for(const field of profitForm.querySelectorAll('input[type=number]')){
   if(!field.validity.valid || (field.id!=='marketTax' && !Number.isSafeInteger(Number(field.value))) ||
      (field.value==='' && !field.classList.contains('pm-price'))){
     revealResult(profitResult);
     profitResult.textContent=field.id==='marketTax'?'販売手数料は0～100％の範囲で小数第1位まで入力してください。':
      field.id==='craftYield'?'完成品の個数は1以上の整数で入力してください。':'個数・金額・秒数は0以上の整数で入力してください。';
     field.focus();return;
   }
 }
 const sell=num('sellPrice'),yld=Math.max(1,num('craftYield')),tax=Math.min(100,num('marketTax')),craftSec=num('craftSeconds'),target=num('targetProfit'),materials=getMaterials();if(!sell||!materials.length){revealResult(profitResult);profitResult.innerHTML='<h3>入力が不足しています</h3><p>完成品の売価と、1つ以上の必要素材を入力してください。</p>';return}const r=calcResult(materials,sell,yld,tax,craftSec,target);currentResult={timestamp:Date.now(),sell,yld,tax,craftSec,target,materials,result:r};revealResult(profitResult);if(r.profit<=0){profitResult.innerHTML='<h3>1回の製作で利益が出ません</h3><p>売価または素材価格を見直してください。</p>';return}profitResult.innerHTML=`<div class="profit-kpis"><div><small>1回の純利益</small><strong>${fmt(r.profit,3)} ギル</strong></div><div><small>目標まで</small><strong>${fmt(r.crafts)} 回</strong></div><div><small>時間効率</small><strong>${r.hourly==null?'—':fmt(r.hourly)+' ギル/時'}</strong></div><div><small>製作時間</small><strong>${fmtDuration(r.totalCraftSec)}</strong></div></div><div class="profit-detail"><span>完成品：${fmt(r.itemCount)}個</span><span>必要資金：${fmt(r.totalCost)}ギル</span></div><details><summary>目標までに必要な素材</summary><div class="result-list">${materialsHtml(materials,r.crafts)}</div></details><div class="tool-actions"><button class="tool-btn secondary" id="addComparison">この結果を比較に追加</button></div>`;document.getElementById('addComparison').onclick=()=>{if(currentResult)addComparison(currentResult)};saveProfitInputs()}
function normalized(r){if(r.result)return r;/* old saved comparison migration */const b=r.buy||{};return{...r,craftSec:(r.craftTime??1)*60,result:{profit:b.profit||0,hourly:r.craftTime===0?null:(b.hourly??null),totalCraftSec:(b.totalTime||0)*60,crafts:b.crafts||null}}}
function addComparison(r){const arr=FF14Tools.load('profitComparisons',[]).map(normalized);arr.push(r);FF14Tools.save('profitComparisons',arr);renderComparisons()}
function comparisonHourly(r){const h=r?.result?.hourly;return r?.craftSec===0||!Number.isFinite(h)?null:h}
function renderComparisons(){const arr=FF14Tools.load('profitComparisons',[]).map(normalized);if(!arr.length){profitComparisons.innerHTML='<p class="muted-copy">まだ比較結果はありません。</p>';return}const vals=arr.map(comparisonHourly),bestIndex=vals.reduce((best,h,i)=>h!=null&&(best<0||h>vals[best])?i:best,-1);profitComparisons.innerHTML=arr.map((r,i)=>{const x=r.result||{},best=i===bestIndex;return `<div class="saved-profit ${best?'is-best':''}"><div><small>${best?'時間効率 1位':'保存結果'}</small><h3>比較 ${i+1}</h3><p>売価 ${fmt(r.sell)} / 目標 ${fmt(r.target)}ギル</p></div><div class="saved-profit-metrics"><span>純利益 <strong>${fmt(x.profit||0,3)}G/回</strong></span><span>時間効率 <strong>${vals[i]==null?'—':fmt(vals[i])+'G/時'}</strong></span></div><button class="icon-remove" data-remove="${i}" type="button">×</button></div>`}).join('')+(bestIndex<0?'':bestReason(vals,bestIndex));profitComparisons.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const a=FF14Tools.load('profitComparisons',[]);a.splice(+b.dataset.remove,1);FF14Tools.save('profitComparisons',a);renderComparisons()})}
function bestReason(vals,bestIndex){const bh=vals[bestIndex],others=vals.filter((x,i)=>i!==bestIndex&&x!=null);let reason='この中で1時間あたりの利益が最も高く、時間効率が最良です。';if(others.length){const second=Math.max(...others);if(bh===second)reason='この中で1時間あたりの利益が同率で最も高い候補です。';else reason+=` 次点より約${fmt(bh-second)}ギル/時高くなっています。`}return `<div class="profit-best-reason"><strong>最も有利：比較 ${bestIndex+1}</strong><p>${reason}</p></div>`}
addMaterial.onclick=()=>{invalidateProfit();addRow();saveProfitInputs()};calcProfit.onclick=calc;clearComparisons.onclick=()=>{FF14Tools.save('profitComparisons',[]);renderComparisons()};['sellPrice','craftYield','marketTax','craftSeconds','targetProfit'].forEach(id=>document.getElementById(id).addEventListener('change',saveProfitInputs));restoreProfitInputs();renderComparisons();