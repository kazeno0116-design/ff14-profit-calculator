(()=>{
'use strict';
function revealResult(el){if(el)el.classList.remove('is-empty')}


(()=>{'use strict';
const {A,PLAYER_LEVEL_TABLE,resolveRecipeProfile,fresh,bases,act,isGoal,macroWait,compareMacroRouteCore,format}=MacroCore;
const $=id=>document.getElementById(id),num=id=>{const v=Number($(id).value);return Number.isFinite(v)?Math.max(0,v):0},clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function getStats(){
 const lv=num('crafterLevel'),playerEffective=PLAYER_LEVEL_TABLE[lv]||lv;
 const profile=resolveRecipeProfile($('recipeLevel').value,{diff:num('difficulty'),target:num('maxQuality'),dur:num('durability'),playerEffective});
 const includeInitial=$('initialQualityToggle').getAttribute('aria-pressed')==='true';
 const cosmicAction=profile.cosmic?getSelectedCosmicAction():'none';
 const cosmicSteadyUses=cosmicAction==='steady'?Math.max(1,Math.min(3,num('cosmicSteadyUses')||1)):1;
 return{...profile,effectiveLevel:playerEffective,lv,craft:num('craftsmanship'),control:num('control'),cp:num('cp'),dur:num('durability'),diff:num('difficulty'),target:num('maxQuality'),initial:includeInitial?num('initialQuality'):0,eye:$('useTrainedEye').checked&&!profile.expert&&lv>=profile.recipeLv+10&&enabledSkills.has('trainedEye'),safeOnly:$('safeOnly').checked,cosmicAction,cosmicSteadyUses,enabledSkills:new Set(enabledSkills)}
}
let parts=[];function validate(s){
 if(s.resolutionError)return s.resolutionError;
 if(!Number.isInteger(s.lv)||s.lv<1||s.lv>100)return'クラフターレベルは1～100で入力してください。';
 if(!PortalState.statusField('cp',$('cp').value)||$('cp').value.trim()===''||!$('cp').validity.valid||!Number.isSafeInteger(s.cp))return 'CPは0以上の整数で入力してください。';
 for(const id of ['craftsmanship','control','durability','difficulty','maxQuality','initialQuality']){
  const field=$(id);
  if(id==='initialQuality'&&$('initialQualityToggle').getAttribute('aria-pressed')!=='true')continue;
  if(field.validity.badInput||field.value!==''&&!PortalState.integer(field.value,Number(field.min)||0)){
   return field.labels[0].textContent+'は'+(field.min||0)+'以上の整数で入力してください。';
  }
 }
 if(!s.craft||!s.control||!s.dur||!s.diff||!s.target)return'全ステータス、耐久、工数、目標品質を入力してください。';
 if(!s.rlvl||!s.pd||!s.pm||!s.qd||!s.qm)return'レシピ計算係数を特定できません。';
 if(s.initial>s.target)return'初期品質は目標品質以下にしてください。';
 return''
}
function renderBestEffort(s,best){
 const x=best.x,seconds=x.log.reduce((n,id)=>n+(A[id]?.w||0),0),base=bases(s);
 parts=format(x.log);
 const pct=s.target>0?Math.floor((x.q/s.target)*1000)/10:100;
 const actionLabel=s.cosmicAction==='steady'?`専用ステディハンド（最大${s.cosmicSteadyUses||1}回）`:s.cosmicAction==='miracle'?'ミラクルマテリアル':'なし';
 const miracle=s.cosmicAction==='miracle'?'<br><span class="error">ミラクルマテリアルのランダムな有利状態は保証値へ加算していません。</span>':'';
 const warning=s.expert?'<br><span class="error">高難度レシピは状態変化を再現しない通常状態での参考計算です。</span>':'';
 $('summary').innerHTML=`<div class="summary"><strong>最大品質には届きませんでした。</strong><br>${s.label}<br>専用アクション: ${actionLabel}<br>${x.log.length}アクション / ${parts.length}マクロ / 約${seconds}秒　到達: 工数 ${x.p}/${s.diff}・品質 <strong>${x.q}/${s.target}（${pct}%）</strong>・残CP ${x.cp}・残耐久 ${x.d}<br>最適化確認: 広域探索＋候補比較済み<br>検算値: 基礎工数 ${base.p}・基礎品質 ${base.q}<br><span class="skill-note">現在の広域探索で、完成できた候補の中から確認できた最高品質です。理論上の絶対最大値を保証する表示ではありません。</span>${miracle}${warning}</div>`;
 $('result').textContent=parts.map((p,i)=>`--- BEST EFFORT MACRO ${i+1} ---\n${p}`).join('\n\n');
 $('copies').innerHTML=parts.map((_,i)=>`<button class="copy" data-i="${i}">COPY MACRO ${i+1}</button>`).join('');
}
function resetRun(b){b.disabled=inspectionSearchRunning;b.classList.remove('loading','success');b.textContent='マクロ生成'}
function setGenerationStatus(r,message,detail='少し時間がかかる場合があります。このままお待ちください。'){
 r.innerHTML=`<div class="generation-status"><div class="generation-status__spinner" aria-hidden="true"></div><div><strong>${message}</strong><span>${detail}</span></div></div>`;
}
async function paintGenerationStatus(r,message,detail){setGenerationStatus(r,message,detail);await new Promise(q=>setTimeout(q,0))}
function optimalityStatusHtml(verification){
 const shorter=!!verification?.shorterCertified,wait=!!verification?.waitCertified;
 if(shorter&&wait)return '<span class="optimality-badge is-certified">厳密確認済み</span><span class="optimality-detail">最短手数・同手数最短waitを証明済み</span>';
 if(shorter)return '<span class="optimality-badge is-partial">手数のみ証明済み</span><span class="optimality-detail">最短手数は証明済み／同手数最短waitは未証明</span>';
 return '<span class="optimality-badge is-unproven">最適性未証明</span><span class="optimality-detail">成立候補。より短い手数が存在しないことは未証明</span>';
}

// Compare the same normalized settings the solver receives, regardless of input spelling
// or the order in which skills were selected.
function settingsKey(s){
 return JSON.stringify({...s,enabledSkills:[...s.enabledSkills].sort()});
}
let displayedSettings=null;
function clearMacroOutput(){
 displayedSettings=null;parts=[];
 $('summary').innerHTML='';$('result').textContent='';$('copies').innerHTML='';
}
function showSettingsChanged(){
 clearMacroOutput();
 $('result').textContent='設定が変更されました。マクロを再生成してください。';
 const b=$('run');b.removeAttribute('aria-label');resetRun(b);
}
function checkSettings(key){
 if(key===settingsKey(getStats()))return true;
 showSettingsChanged();return false;
}
function invalidateChangedResult(){
 if(activeTask)activeTask.cancel();
 if(displayedSettings)checkSettings(displayedSettings.key);
 else if($('result').querySelector('.error'))clearMacroOutput();
 invalidateInspection();
}
// Paste inspection shares the existing simulator, not the generator's output state.
const inspectedActionIds=new Map(Object.entries(A).map(([id,a])=>[a.n,id]));
function parseInspectedMacro(value){
 const chunks=[],actions=[],issues=[];
 let chunk=[],seconds=0;
 const issue=(line,msg)=>issues.push(`${line}行目：${msg}`);
 const endChunk=()=>{if(chunk.length){chunks.push(chunk);if(chunk.length>15)issue(chunk[15],`マクロ${chunks.length}が15行を超えています（${chunk.length}行）。空行で分割してください。`);chunk=[]}};
 const wait=(raw,line)=>{
   const n=Number(raw);
   if(!/^\d+$/.test(raw)||n<1||n>60){issue(line,'waitは1～60の整数を半角で書いてください。');return 0}
   return n;
 };
 for(const [i,raw] of value.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()){
   const line=i+1,text=raw.replace(/^[ \t]+|[ \t]+$/g,'');
   if(!text.trim()||/^--- (?:BEST EFFORT )?MACRO \d+ ---$/.test(text)){endChunk();continue}
   chunk.push(line);
   const isEcho=/^\/echo(?:[ \t]|$)/i.test(text);
   const syntax=text.replace(/"[^"]*"/g,'""');
   if(isEcho?/[＜＞]/.test(text):/[\u3000\uff01-\uff5e“”‘’]/.test(syntax)){
     issue(line,'コマンド、引用符、空白、waitには半角を使ってください。');continue;
   }
   const action=text.match(/^\/(?:ac|action)[ \t]+(?:"([^"]+)"|([^ \t<>"“”]+))(?:[ \t]+<wait\.([^<>]+)>)?$/i);
   if(action){
     const id=inspectedActionIds.get(action[1]??action[2]);
     if(!id){issue(line,'対応していないアクション名です。日本語の対応アクションを使ってください。');continue}
     actions.push({id,line,start:seconds});
     if(action[3]!==undefined)seconds+=wait(action[3],line);
     continue;
   }
   const standalone=text.match(/^\/wait[ \t]+([^ \t]+)$/i);
   if(standalone){seconds+=wait(standalone[1],line);continue}
   if(isEcho){
     const waits=[...text.matchAll(/<wait\.([^<>]+)>/gi)];
     const other=text.replace(/<wait\.[^<>]+>/gi,'').replace(/<se\.(?:[1-9]|1[0-6])>/gi,'');
     if(waits.length>1||/[<>＜＞]/.test(other)){issue(line,'この /echo の代名詞やwaitの書き方には対応していません。');continue}
     if(waits.length)seconds+=wait(waits[0][1],line);
     continue;
   }
   if(/^\/(?:merror|macroerror)(?:[ \t]+(?:on|off))?$/i.test(text))continue;
   if(/^\/(?:micon|macroicon)[ \t]+(?:"[^"]+"|[^ \t<>"“”]+)[ \t]+action$/i.test(text))continue;
   if(/^\/(?:ac|action|wait)\b/i.test(text)){issue(line,'アクション行またはwaitの書き方を確認してください（例：/ac "作業" <wait.3>）。');continue}
   issue(line,'対応していないコマンドです。結果を推測せず、点検を止めます。');
 }
 endChunk();
 for(let i=0;i<actions.length-1;i++){
   const a=actions[i],actual=actions[i+1].start-a.start,min=A[a.id].w;
   if(actual<min)issue(a.line,`${A[a.id].n}から次のアクションまでのwaitが不足しています（${actual}秒。このツールの基準は${min}秒）。`);
 }
 if(!actions.length&&!issues.length)issues.push('点検するアクションを貼り付けてください。');
 if(actions.length>30)issues.push('点検は30アクションまでです。');
 return{chunks,actions,seconds,issues};
}
function simulateInspectedMacro(actions,s){
 let x=fresh(s);
 for(const a of actions){
   if(x.done||x.failed)return{x,unusedAt:a.line};
   const {id,line}=a;
   if(id!=='contentAction2'&&!s.enabledSkills.has(id))return{x,error:`${line}行目：${A[id].n}は使用スキル設定で無効です。`};
   if(id==='trainedEye'&&!s.eye)return{x,error:`${line}行目：匠の早業はこのレシピ・レベル・設定では点検できません。`};
   if(id==='rapidSynthesis'&&x.b.steady<=0)return{x,error:`${line}行目：成功率が100%でない突貫作業の結果は判定できません。`};
   const next=act(x,id,s,false,true);
   if(!next)return{x,error:`${line}行目：${A[id].n}をこの順番で実行できません。レベル・CP・耐久・発動条件を確認してください。`};
   x=next;
 }
 return{x};
}
const inspectorFields=['macroInspectionInput','macroInspectionCheck','macroInspectionStatus','macroInspectionIssues','macroInspectionImprovement','macroInspectionDelta','macroInspectionCandidate','macroInspectionCopies'];
let inspection=null,inspectionSearchRunning=false;
function invalidateInspection(){
 if(!$('macroInspectionInput'))return;
 if(!inspection){
  if(!$('macroInspectionIssues').hidden){
   inspectionIssues([]);
   $('macroInspectionStatus').textContent='入力または設定が変更されました。もう一度点検してください。';
  }
  return;
 }
 if(inspection.key===settingsKey(getStats())&&inspection.text===$('macroInspectionInput').value)return;
 inspectionIssues([]);
 if(activeTask?.inspect){activeTask.cancel();return}
 inspection=null;
 $('macroInspectionImprovement').hidden=true;$('macroInspectionIssues').hidden=true;
 $('macroInspectionStatus').textContent='入力または設定が変更されました。もう一度点検してください。';
}
function inspectionIssues(issues){
 const list=$('macroInspectionIssues');
 list.replaceChildren(...issues.map(message=>{const li=document.createElement('li');li.textContent=message;return li}));
 list.hidden=!issues.length;
}
async function copyInspectionPart(part,button,base){
 invalidateInspection();
 if(inspection!==base||$('macroInspectionImprovement').hidden)return;
 try{
   try{await navigator.clipboard.writeText(part)}catch(_){
     invalidateInspection();
     if(inspection!==base||$('macroInspectionImprovement').hidden)return;
     const input=document.createElement('textarea');
     input.value=part;input.style.position='fixed';input.style.opacity='0';
     document.body.appendChild(input);
     try{input.select();if(!document.execCommand('copy'))throw Error('copy')}finally{input.remove();button.focus()}
   }
   button.textContent='コピーしました';
 }catch(_){button.textContent='コピーできませんでした'}
}
function inspectPaste(){
 if(inspectionSearchRunning)return;
 const text=$('macroInspectionInput').value,s=getStats(),parsed=parseInspectedMacro(text),err=validate(s);
 const status=$('macroInspectionStatus');
 inspection=null;$('macroInspectionImprovement').hidden=true;
 const issues=parsed.issues.slice();
 if(err)issues.push(err);
 if(s.expert||s.cosmicAction==='miracle')issues.push('高難度レシピやミラクルマテリアルの状態変化は再現できないため、完成・品質は判定できません。');
 if(issues.length){inspectionIssues(issues);status.textContent='完成・品質は判定していません。以下を確認してください。';return}
 const actual=simulateInspectedMacro(parsed.actions,s),x=actual.x;
 if(actual.error){inspectionIssues([actual.error]);status.textContent='完成・品質は判定していません。';return}
 inspectionIssues(actual.unusedAt?[`${actual.unusedAt}行目以降のアクションは製作終了後のため、工数・品質には反映していません。`]:[]);
 const result=x.done?(isGoal(x,s)?'完成見込み・目標品質に到達':'完成見込み・目標品質には未到達'):x.failed?'未完成：耐久切れ':'未完成：工数が足りません';
 const lineCounts=parsed.chunks.map(c=>c.length).join(' / ');
 status.textContent=`${result}。工数 ${x.p}/${s.diff}、品質 ${x.q}/${s.target}、残CP ${x.cp}、残耐久 ${x.d}。アクション ${parsed.actions.length}、マクロ ${parsed.chunks.length}個（${lineCounts}行）、wait合計 ${parsed.seconds}秒。`;
 inspection={s,key:settingsKey(s),text,parsed,x,status:status.textContent};
 return inspection;
}
function compareInspectionRank(a,b){
 // Match the existing generator: completion and quality, then fewest actions, then wait.
 return compareMacroRouteCore(a.x,b.x,a.actions,b.actions)||a.seconds-b.seconds;
}
function improvesInspectedMacro(candidate,base){
 return candidate.x.done&&compareInspectionRank(candidate,{x:base.x,actions:base.parsed.actions.length,seconds:base.parsed.seconds})<0;
}
function signedInspectionDelta(n){return n>0?`+${n}`:String(n)}
async function checkAndCompareInspection(){
 if(inspectionSearchRunning)return;
 const base=inspectPaste();
 if(!base)return;
 const b=$('macroInspectionCheck'),runButton=$('run'),status=$('macroInspectionStatus');
 if(runButton.disabled){status.textContent=base.status+' マクロ生成が終わってから、もう一度お試しください。';return}
 const isCurrent=()=>{invalidateInspection();return inspection===base};
 const onProgress=message=>{if(isCurrent())status.textContent=base.status+' '+message+'（比較用）'};
 const paintProgress=async message=>{onProgress(message);await new Promise(r=>setTimeout(r,0))};
 inspectionSearchRunning=true;b.disabled=true;runButton.disabled=true;
 b.textContent='点検・比較中…';
 try{
   // Preserve user settings; exclude only outcomes this checker cannot verify.
   const s={...base.s,safeOnly:true};
   const result=await solveMacroRoute(s,{onProgress,paintProgress,isCurrent});
   if(!isCurrent())return;
   // Normalizing a completed prefix can remove surplus waits or unused actions.
   const onlyUnique=[base.x.done?base.x:null,result.x].filter((x,i,a)=>x&&a.indexOf(x)===i);
   const options=onlyUnique.map(x=>simulateInspectedMacro(x.log.map((id,i)=>({id,line:i+1})),s))
     .filter(r=>!r.error&&!r.unusedAt&&r.x.done)
     .map(({x})=>({x,actions:x.log.length,seconds:macroWait(x)}))
     .filter(c=>improvesInspectedMacro(c,base))
     .sort(compareInspectionRank);
   const best=options[0];
   if(!best){status.textContent=base.status+' この探索範囲では、よりよい完成候補は見つかりませんでした。';return}
   const {x,actions,seconds}=best;
   status.textContent=base.status+' 改善候補が見つかりました。';
   const delta=x=>signedInspectionDelta(x);
   $('macroInspectionDelta').textContent=`完成見込み（${!base.x.done?'貼り付け版は未完成':'貼り付け版も完成見込み'}）。工数 ${x.p}/${s.diff}（${delta(x.p-base.x.p)}）、品質 ${x.q}/${s.target}（${delta(x.q-base.x.q)}）、wait合計 ${seconds}秒（${delta(seconds-base.parsed.seconds)}秒）、${actions}アクション（${delta(actions-base.parsed.actions.length)}）。`;
   const improvementParts=format(x.log);
   $('macroInspectionCandidate').textContent=improvementParts.map((p,i)=>`--- MACRO ${i+1} ---\n${p}`).join('\n\n');
   $('macroInspectionCopies').replaceChildren(...improvementParts.map((part,i)=>{
     const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=`候補マクロ${i+1}をコピー`;
     button.addEventListener('click',()=>void copyInspectionPart(part,button,base));
     return button;
   }));
   $('macroInspectionImprovement').hidden=false;
 }catch(_){
   if(inspection===base)status.textContent=base.status+' 候補の探索を完了できませんでした。';
 }finally{
   inspectionSearchRunning=false;runButton.disabled=false;b.disabled=false;b.textContent='点検して比較する';
 }
}
if(inspectorFields.every(id=>$(id))){
 $('macroInspectionInput').addEventListener('input',invalidateInspection);
 $('macroInspectionCheck').addEventListener('click',checkAndCompareInspection);
}

function finishRun(b,label){
 b.disabled=false;b.removeAttribute('aria-label');b.classList.remove('loading');b.classList.add('success');b.textContent=label;
}
function failRun(b){
 b.removeAttribute('aria-label');resetRun(b);
}
// Both entry points use the same candidate search, fallback, and verification.
const workerURL=new URL('../macro/worker.js?v=calc2',document.currentScript.src);
let lastHybridVerificationReport=null,activeTask=null;
function solveMacroRoute(s,callbacks){
 const inspect=inspectionSearchRunning;
 const button=$(inspect?'cancelInspection':'cancelMacro');
 button.hidden=false;
 return new Promise(resolve=>{
  let worker,finished=false;
  function finish(result){
   if(finished)return;
   finished=true;
   worker?.terminate();button.hidden=true;button.onclick=null;activeTask=null;
   resolve(result);
  }
  const cancel=()=>{
   if(inspect){
    inspection=null;
    $('macroInspectionStatus').textContent='比較を中止しました。';
   }else{
    clearMacroOutput();$('result').textContent='探索を中止しました。';failRun($('run'));
   }
   finish({kind:'stale'});
  };
  activeTask={cancel,inspect};
  button.onclick=cancel;
  function failed(){
   if(inspect){inspection=null;$('macroInspectionStatus').textContent='比較できませんでした。もう一度お試しください。'}
   else{$('result').textContent='探索を完了できませんでした。もう一度お試しください。';failRun($('run'))}
   finish({kind:'stale'});
  }
  function receive(data){
   if(finished)return;
   if(!callbacks.isCurrent()){finish({kind:'stale'});return}
   if(data.error){failed();return}
   if(data.progress){callbacks.onProgress(data.progress);return}
   lastHybridVerificationReport=data.verification;
   finish(data.result);
  }
  async function fallback(){
   worker?.terminate();
   try{
    const payload=await MacroSolver.solve(s,{...callbacks,isCurrent:()=>!finished&&callbacks.isCurrent(),
     onProgress:msg=>{if(!finished)callbacks.onProgress(msg)},paintProgress:async msg=>{if(!finished)await callbacks.paintProgress(msg)}},inspect);
    receive(payload);
   }catch{if(!finished)failed()}
  }
  try{
   worker=new Worker(workerURL);
   worker.onmessage=e=>receive(e.data);
   worker.onerror=e=>{e.preventDefault();if(!finished)fallback()};
   worker.postMessage({s,inspect});
  }catch{fallback()}
 });
}
async function run(){
 const b=$('run'),r=$('result'),sum=$('summary');
 if(b.disabled||inspectionSearchRunning)return;
 lastHybridVerificationReport=null;
 const s=getStats(),key=settingsKey(s),err=validate(s);
 clearMacroOutput();
 r.classList.remove('is-empty');b.disabled=true;b.classList.remove('success');b.classList.add('loading');
 b.setAttribute('aria-label','マクロを生成しています');
 b.innerHTML='<span class="run-spinner" aria-hidden="true"></span><span>LOADING</span>';
 await paintGenerationStatus(r,'入力内容を確認しています','レベル・ステータス・レシピ条件を読み込んでいます。');
 if(!checkSettings(key))return;
 if(err){r.innerHTML=`<span class="error">入力内容を確認してください：${err}</span>`;failRun(b);return}
 const result=await solveMacroRoute(s,{
   onProgress:message=>setGenerationStatus(r,message),
   paintProgress:(message,detail)=>paintGenerationStatus(r,message,detail),
   isCurrent:()=>checkSettings(key)
 });
 if(result.kind==='stale'||!checkSettings(key))return;
 if(result.kind==='partial'){
   renderBestEffort(s,result.best);displayedSettings={key};finishRun(b,'候補生成完了');return;
 }
 if(result.kind==='none'){
   const primaryReport=result.primaryReport;
   if(primaryReport?.timedOut&&primaryReport?.incompleteDepth){
     r.innerHTML='<span class="error">探索時間の上限に達しました。完成できる代替マクロも確認できなかったため出力を中止しました。</span>';
     displayedSettings={key};failRun(b);return;
   }
   await paintGenerationStatus(r,'条件を満たせない原因を確認しています','作業精度・加工精度・CP・耐久などを順番に確認しています。');
   if(!checkSettings(key))return;
   const diagnosis=result.diagnosis;
   if(!checkSettings(key))return;
   r.innerHTML=diagnosis;displayedSettings={key};failRun(b);return;
 }
 if(result.kind==='invalid'){
   r.innerHTML='<span class="error">最終再検証で未完成または耐久不足を検出したため、マクロ出力を中止しました。</span>';
   displayedSettings={key};failRun(b);return;
 }
 const x=result.x;
 parts=format(x.log);
 const seconds=x.log.reduce((n,id)=>n+A[id].w,0),base=bases(s),verification=lastHybridVerificationReport,optimality=optimalityStatusHtml(verification),actionLabel=s.cosmicAction==='steady'?`専用ステディハンド（最大${s.cosmicSteadyUses||1}回）`:s.cosmicAction==='miracle'?'ミラクルマテリアル':'なし',miracle=s.cosmicAction==='miracle'?'<br><span class="error">ミラクルマテリアルのランダムな有利状態は保証値へ加算していません。</span>':'',warning=s.expert?'<br><span class="error">高難度レシピは状態変化を再現しない通常状態での参考計算です。</span>':'';
 sum.innerHTML=`<div class="summary">${s.label}<br>専用アクション: ${actionLabel}<br>${x.log.length}アクション / ${parts.length}マクロ / 約${seconds}秒　到達: 工数 ${x.p}/${s.diff}・品質 ${x.q}/${s.target}・残CP ${x.cp}・残耐久 ${x.d}<br><span class="optimality-line">最適性: ${optimality}</span><br>検算値: 基礎工数 ${base.p}・基礎品質 ${base.q}${miracle}${warning}</div>`;
 r.textContent=parts.map((p,i)=>`--- MACRO ${i+1} ---\n${p}`).join('\n\n');
 $('copies').innerHTML=parts.map((_,i)=>`<button class="copy" data-i="${i}">マクロ${i+1}をコピー</button>`).join('');
 displayedSettings={key};finishRun(b,'生成完了');
}
async function copy(text,btn,display){
 try{await navigator.clipboard.writeText(text)}catch(_){
   // Clipboard permission can resolve after another edit or generation. Never copy
   // a previous result through the fallback in that case.
   if(display!==displayedSettings||!checkSettings(display.key))return;
   const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';
   document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();
 }
 const old=btn.textContent;btn.textContent='COMPLETED';btn.classList.add('ok');
 setTimeout(()=>{btn.textContent=old;btn.classList.remove('ok')},1500);
}
function ripple(e){const b=e.target.closest('.run,.copy');if(!b)return;const rect=b.getBoundingClientRect(),dot=document.createElement('span');dot.className='ripple';dot.style.left=`${e.clientX-rect.left}px`;dot.style.top=`${e.clientY-rect.top}px`;b.appendChild(dot);setTimeout(()=>dot.remove(),650)}
function syncInitialQuality(){if(!$('initialQuality').dataset.edited)$('initialQuality').value=Math.floor(num('maxQuality')*.5)}
function setInitialToggle(on){
 const b=$('initialQualityToggle');
 b.setAttribute('aria-pressed',String(on));
 b.setAttribute('aria-checked',String(on));
 b.classList.toggle('off',!on);
 const text=b.querySelector('.quality-switch-text');
 if(text)text.textContent=on?'含める':'含めない';
 $('initialQuality').style.opacity=on?'1':'.55';
}
function toggleInitial(){const on=$('initialQualityToggle').getAttribute('aria-pressed')!=='true';setInitialToggle(on)}


const SKILL_STORAGE_KEY='ff14CrafterMacroGenerator.skills.v1';
const COSMIC_SKILLS=[{id:'miracle',name:'ミラクルマテリアル'},{id:'steady',name:'コスモステディハンド'}];
let enabledSkills=new Set(Object.keys(A).filter(id=>id!=='contentAction2'));
function skillCategory(a){return a.p&&a.q?'作業・加工':a.p?'作業':a.q?'加工':'補助'}
function renderSkills(){
 const normal=$('normalSkillList');
 normal.innerHTML=Object.entries(A)
   .filter(([id])=>id!=='contentAction2')
   .sort((a,b)=>a[1].lv-b[1].lv)
   .map(([id,a])=>`<label class="skill-chip"><input class="skill-check" type="checkbox" data-skill="${id}" ${enabledSkills.has(id)?'checked':''}><span aria-hidden="true" class="skill-toggle-track"><span class="skill-toggle-thumb"></span></span><span class="skill-level">Lv${a.lv}</span><span class="skill-name">${a.n}</span><span class="skill-kind">${skillCategory(a)}</span></label>`)
   .join('');
}
function saveSkillSettings(){try{localStorage.setItem(SKILL_STORAGE_KEY,JSON.stringify({enabled:[...enabledSkills],cosmicSteady:!!$('cosmicSteadyToggle')?.checked,cosmicMiracle:!!$('cosmicMiracleToggle')?.checked,cosmicSteadyUses:Math.max(1,Math.min(3,num('cosmicSteadyUses')||1))}))}catch(_){}}
function restoreSkillSettings(){try{
 const raw=localStorage.getItem(SKILL_STORAGE_KEY);if(!raw)return;
 const d=PortalState.skills(JSON.parse(raw));
 if(Array.isArray(d.enabled))enabledSkills=new Set(d.enabled.filter(id=>A[id]&&id!=='contentAction2'));
 // v68 single-selection setting is migrated when present.
 if($('cosmicSteadyToggle'))$('cosmicSteadyToggle').checked=d.cosmicSteady;
 if($('cosmicMiracleToggle'))$('cosmicMiracleToggle').checked=d.cosmicMiracle;
 if($('cosmicSteadyUses')&&d.cosmicSteadyUses!=null)$('cosmicSteadyUses').value=String(Math.max(1,Math.min(3,Number(d.cosmicSteadyUses)||1)));
}catch(_){}}
function getSelectedCosmicAction(){
 const steady=$('cosmicSteadyToggle')?.checked;
 const miracle=$('cosmicMiracleToggle')?.checked;
 if(steady)return 'steady';
 if(miracle)return 'miracle';
 return 'none';
}
function syncCosmicActionVisibility(){
 const field=$('cosmicActionField');
 if(!field)return;
 const v=$('recipeLevel').value;
 field.hidden=!(v==='cosmic'||v==='cosmicExpert');
}
function setSkillsByLevel(level){enabledSkills=new Set(Object.entries(A).filter(([id,a])=>id!=='contentAction2'&&a.lv<=level).map(([id])=>id));renderSkills();saveSkillSettings()}
const STATUS_STORAGE_KEY='ff14CrafterMacroGenerator.playerStatus.v2',STATUS_FIELDS=['craftsmanship','control','cp'];
function savePlayerStatus(){
 try{
  const data=Object.fromEntries(STATUS_FIELDS.map(id=>[id,$(id).value]));
  if(PortalState.validStatus(data)&&STATUS_FIELDS.every(id=>!$(id).validity.badInput))
   localStorage.setItem(STATUS_STORAGE_KEY,JSON.stringify(data));
 }catch{}
}
function restorePlayerStatus(){
 try{
  const data=JSON.parse(localStorage.getItem(STATUS_STORAGE_KEY));
  for(const id of STATUS_FIELDS)if(PortalState.statusField(id,data?.[id]))$(id).value=data[id];
 }catch{}
}
function enableReplaceOnFocus(){for(const input of document.querySelectorAll('input[type=\"number\"]')){input.addEventListener('focus',()=>input.select());input.addEventListener('pointerup',e=>{e.preventDefault();input.select()})}}
$('run').addEventListener('click',run);
$('run').addEventListener('pointerleave',()=>{const b=$('run');if(b.classList.contains('success'))resetRun(b)});
document.addEventListener('pointerdown',ripple);
$('copies').addEventListener('click',e=>{
 const b=e.target.closest('[data-i]'),display=displayedSettings;
 if(b&&display&&checkSettings(display.key)&&parts[+b.dataset.i])copy(parts[+b.dataset.i],b,display);
});
$('initialQualityToggle').addEventListener('click',()=>{toggleInitial();invalidateChangedResult()});
$('maxQuality').addEventListener('input',syncInitialQuality);
$('halfInitialQuality').addEventListener('click',()=>{
 delete $('initialQuality').dataset.edited;
 syncInitialQuality();
 setInitialToggle(true);
 invalidateChangedResult();
});
$('initialQuality').addEventListener('input',()=>{$('initialQuality').dataset.edited='1'});
function onSkillSettingChange(){saveSkillSettings();invalidateChangedResult()}
$('selectAllSkills').addEventListener('click',()=>{enabledSkills=new Set(Object.keys(A).filter(id=>id!=='contentAction2'));renderSkills();onSkillSettingChange()});
$('clearAllSkills').addEventListener('click',()=>{enabledSkills.clear();renderSkills();onSkillSettingChange()});
$('selectByLevel').addEventListener('click',()=>{setSkillsByLevel(Math.max(1,Math.min(100,num('skillLevelLimit'))));invalidateChangedResult()});
$('selectCurrentLevel').addEventListener('click',()=>{setSkillsByLevel(Math.max(1,Math.min(100,num('crafterLevel'))));invalidateChangedResult()});
$('normalSkillList').addEventListener('change',e=>{const c=e.target.closest('[data-skill]');if(!c)return;c.checked?enabledSkills.add(c.dataset.skill):enabledSkills.delete(c.dataset.skill);onSkillSettingChange()});
for(const [id,other] of [['cosmicSteadyToggle','cosmicMiracleToggle'],['cosmicMiracleToggle','cosmicSteadyToggle']]){
 $(id).addEventListener('change',()=>{
  if($(id).checked)$(other).checked=false;
  onSkillSettingChange();
 });
}
$('cosmicSteadyUses').addEventListener('change',onSkillSettingChange);
$('recipeLevel').addEventListener('change',syncCosmicActionVisibility);
restorePlayerStatus();restoreSkillSettings();renderSkills();syncCosmicActionVisibility();enableReplaceOnFocus();
for(const id of STATUS_FIELDS)$(id).addEventListener('input',savePlayerStatus);
for(const id of ['crafterLevel',...STATUS_FIELDS,'durability','difficulty','maxQuality','initialQuality','recipeLevel','useTrainedEye','safeOnly']){
 $(id).addEventListener('input',invalidateChangedResult);
 $(id).addEventListener('change',invalidateChangedResult);
}
syncInitialQuality()

})();

})();
function initMacroTabs(){const byId=id=>document.getElementById(id),g=byId('generatorPanel'),sk=byId('skillsPanel'),tg=byId('macroGeneratorTab'),ts=byId('macroSkillsTab'),wrap=byId('macroGeneratorInline');if(!g||!sk||!tg||!ts||!wrap)return;wrap.classList.add('macro-tabs-ready');const activate=name=>{const gen=name==='generator';g.hidden=!gen;sk.hidden=gen;tg.classList.toggle('is-active',gen);ts.classList.toggle('is-active',!gen);tg.setAttribute('aria-selected',String(gen));ts.setAttribute('aria-selected',String(!gen));};tg.addEventListener('click',()=>activate('generator'));ts.addEventListener('click',()=>activate('skills'));activate('generator');}
initMacroTabs();
