self.MacroSolver=(()=>{'use strict';
const {A,PLAYER_LEVEL_TABLE,resolveRecipeProfile,fresh,bases,act,isGoal,macroWait,compareMacroRouteCore,simulate,format,progressEfficiency,actionDurabilityCost,effectiveProgressEfficiency,STATIC_CANDIDATE_CACHE,clamp}=MacroCore;
function score(x,s){const qp=x.q/s.target,pp=x.p/s.diff;return(x.done&&x.q>=s.target?1e9:0)+qp*2e6+pp*7e5+x.cp*20+x.d*10-x.log.length*80}
function key(x){if(x._key!==undefined)return x._key;const k=[x.step,x.p,x.q,x.d,x.cp,x.iq,x.last,x.usedPerfect?1:0,x.cosmicUses,x.b.ven,x.b.inn,x.b.gs,x.b.man,x.b.wn,x.b.mm,x.b.fa,x.b.steady,x.b.perfect?1:0].join('|');Object.defineProperty(x,'_key',{value:k,writable:true,configurable:true});return k}
function diverseQualityScore(x,s){return(x.q/s.target)*1e6+x.iq*2e4+x.cp*20+x.d*10+(x.b.inn?12000:0)+(x.b.gs?6000:0)}
function diverseProgressScore(x,s){return(x.p/s.diff)*1e6+x.cp*20+x.d*10+(x.b.ven?12000:0)+(x.b.mm?6000:0)}
function diverseResourceScore(x){return x.cp*100+x.d*200+x.iq*1000+(x.b.inn?5000:0)+(x.b.ven?3000:0)+(x.b.man?2500:0)+(x.b.wn?1500:0)+(x.b.perfect?4000:0)}
function diverseSetupScore(x,s){return(x.q/s.target)*4e5+(x.p/s.diff)*2e5+x.iq*25000+x.cp*35+x.d*25+(x.b.inn?18000:0)+(x.b.ven?10000:0)+(x.b.gs?9000:0)+(x.b.perfect?9000:0)}
function diverseBalanceScore(x,s){const q=x.q/s.target,p=x.p/s.diff;return Math.min(q,p)*1.4e6+(q+p)*3e5+x.cp*15+x.d*10}
function selectDiverseBeam(next,s,beamWidth,mode='normal'){
 const picked=[],seen=new Set();
 const add=(arr,n)=>{for(let i=0;i<arr.length&&i<n&&picked.length<beamWidth;i++){const x=arr[i],k=key(x);if(seen.has(k))continue;seen.add(k);picked.push(x)}};
 const general=next.slice().sort((a,b)=>score(b,s)-score(a,s));
 const quality=next.slice().sort((a,b)=>diverseQualityScore(b,s)-diverseQualityScore(a,s));
 const progress=next.slice().sort((a,b)=>diverseProgressScore(b,s)-diverseProgressScore(a,s));
 const resource=next.slice().sort((a,b)=>diverseResourceScore(b)-diverseResourceScore(a));
 const setup=next.slice().sort((a,b)=>diverseSetupScore(b,s)-diverseSetupScore(a,s));
 const scale=beamWidth/2600;
 if(mode==='bestEffort'){
   const balance=next.slice().sort((a,b)=>diverseBalanceScore(b,s)-diverseBalanceScore(a,s));
   add(general,Math.max(1,Math.round(700*scale)));
   add(quality,Math.max(1,Math.round(450*scale)));
   add(progress,Math.max(1,Math.round(300*scale)));
   add(resource,Math.max(1,Math.round(300*scale)));
   add(setup,Math.max(1,Math.round(300*scale)));
   add(balance,Math.max(1,Math.round(550*scale)));
 }else{
   add(general,Math.max(1,Math.round(1100*scale)));
   add(quality,Math.max(1,Math.round(350*scale)));
   add(progress,Math.max(1,Math.round(350*scale)));
   add(resource,Math.max(1,Math.round(450*scale)));
   add(setup,Math.max(1,Math.round(350*scale)));
 }
 add(general,beamWidth);
 return picked;
}
const PROGRESS_ACTION_IDS=['basicSynthesis','rapidSynthesis','muscleMemory','groundwork','prudentSynthesis','carefulSynthesis','delicateSynthesis'];
function canProgressActionFinish(x,id,s){
 const a=A[id];if(!a||!a.p||!s.enabledSkills.has(id)||s.lv<a.lv||x.done||x.failed)return false;
 if(id==='rapidSynthesis'&&s.safeOnly&&x.b.steady<=0)return false;
 if(a.first&&x.step!==0||a.noWN&&x.b.wn>0)return false;
 let cost=a.cp;if(x.cp<cost||x.d<=0)return false;
 const dc=actionDurabilityCost(a,x);
 let eff=effectiveProgressEfficiency(id,x,s);
 const base=bases(s),bonus=1+(x.b.ven?0.5:0)+(x.b.mm?1:0);
 return x.p+Math.floor(base.p*eff/100*bonus)>=s.diff;
}
function shouldOfferFinalAppraisal(x,s){
 if(x.q>=s.target||x.b.fa>0||x.cp<1||!s.enabledSkills.has('finalAppraisal')||s.lv<A.finalAppraisal.lv)return false;
 return PROGRESS_ACTION_IDS.some(id=>canProgressActionFinish(x,id,s));
}
function staticCandidates(s){let z=STATIC_CANDIDATE_CACHE.get(s);if(z)return z;z=['basicSynthesis','basicTouch','mastersMend','observe','wasteNot','veneration','standardTouch','greatStrides','innovation','wasteNot2','byregot','muscleMemory','prudentTouch','advancedTouch','reflect','groundwork','preparatoryTouch','prudentSynthesis','carefulSynthesis','manipulation','delicateSynthesis','trainedFinesse','refinedTouch','perfectMend','trainedPerfection'].filter(id=>s.enabledSkills.has(id)&&s.lv>=A[id].lv);STATIC_CANDIDATE_CACHE.set(s,z);return z}
function candidates(x,s){let z=staticCandidates(s).slice();if(s.cosmicAction==='steady'&&x.cosmicUses<(s.cosmicSteadyUses||1))z.unshift('contentAction2');if((x.b.steady>0||!s.safeOnly)&&s.enabledSkills.has('rapidSynthesis')&&s.lv>=A.rapidSynthesis.lv)z.push('rapidSynthesis');if(x.step===0&&s.eye&&s.enabledSkills.has('trainedEye')&&s.lv>=A.trainedEye.lv)z.unshift('trainedEye');if(x.iq<1)z=z.filter(v=>v!=='byregot');if(x.q>=s.target)z=z.filter(v=>!A[v].q||A[v].p);if(shouldOfferFinalAppraisal(x,s))z.push('finalAppraisal');return z}
let lastSearchReport=null;
function safeDominates(a,b,waitOf){return a.p===b.p&&a.d===b.d&&a.q>=b.q&&a.cp>=b.cp&&waitOf(a)<=waitOf(b)}
function betterCompletedCandidate(y,best){
 if(!best)return true;
 const rank=compareMacroRouteCore(y,best,y.log.length,best.log.length);
 return rank<0||(rank===0&&macroWait(y)<macroWait(best));
}
function searchMaxDepth(s){return s.cosmicAction==='miracle'?29:30}
async function search(s,opts={}){
 const beamWidth=opts.beamWidth??7000,timeLimit=opts.timeLimit??15000,stateLimit=opts.stateLimit??Number.POSITIVE_INFINITY,maxDepth=opts.maxDepth??searchMaxDepth(s),beamMode=opts.beamMode||'normal',started=performance.now();
 let beam=[fresh(s)],maxP=0,maxQ=s.initial,bestPartial=fresh(s),completedBest=null,depthReached=0,timedOut=false,incompleteDepth=false,expandedStates=0;
 const waitOf=macroWait;
 const dominanceSignature=x=>[x.step,x.p,x.d,x.iq,x.last,x.usedPerfect?1:0,x.cosmicUses,x.b.ven,x.b.inn,x.b.gs,x.b.man,x.b.wn,x.b.mm,x.b.fa,x.b.steady,x.b.perfect?1:0].join('|');
 const dominates=(a,b)=>safeDominates(a,b,waitOf);
 for(let depth=0;depth<maxDepth;depth++){
   depthReached=depth+1;const next=[],frontiers=new Map,goals=[];
   for(const x of beam){
     if(expandedStates>=stateLimit){timedOut=true;incompleteDepth=true;break}
     if(performance.now()-started>timeLimit){timedOut=true;incompleteDepth=true;break}
     expandedStates++
     for(const id of candidates(x,s)){
       const y=act(x,id,s);if(!y)continue;
       if(y.p>maxP)maxP=y.p;if(y.q>maxQ)maxQ=y.q;
       if(!bestPartial||score(y,s)>score(bestPartial,s))bestPartial=y;
       if(y.done&&betterCompletedCandidate(y,completedBest))completedBest=y;
       if(isGoal(y,s)){goals.push(y);continue}
       if(y.done)continue;
       const sig=dominanceSignature(y),frontier=frontiers.get(sig)||[];
       if(frontier.some(old=>dominates(old,y)))continue;
       const kept=frontier.filter(old=>!dominates(y,old));
       kept.push(y);frontiers.set(sig,kept);
     }
   }
   // A timed-out depth is incomplete. Never accept goals found before timeout as optimal.
   if(incompleteDepth)break;
   if(goals.length){
     goals.sort((a,b)=>{
       const wa=waitOf(a),wb=waitOf(b);
       if(wa!==wb)return wa-wb;
       const ca=s.cosmicAction!=='none'?a.cosmicUses:0,cb=s.cosmicAction!=='none'?b.cosmicUses:0;
       if(ca!==cb)return cb-ca;
       // Same action count and same wait are equivalent under the public objective.
       // Keep the final choice deterministic without ranking by remaining CP/durability.
       return a.log.join('|').localeCompare(b.log.join('|'))
     });
     lastSearchReport={timedOut:false,incompleteDepth:false,depthReached,maxP,maxQ,bestPartial,completedBest,expandedStates};return goals[0]
   }
   for(const frontier of frontiers.values())next.push(...frontier);
   beam=selectDiverseBeam(next,s,beamWidth,beamMode);
   if(!beam.length)break;if(depth%2===1)await new Promise(r=>setTimeout(r,0))
 }
 lastSearchReport={timedOut,incompleteDepth,depthReached,maxP,maxQ,bestPartial,completedBest,expandedStates};return null
}
function prune(ids,s){let out=ids.slice(),changed=true;while(changed){changed=false;const first=s.cosmicAction==='miracle'&&out[0]==='contentAction2'?1:0;for(let i=out.length-1;i>=first;i--){const t=out.slice(0,i).concat(out.slice(i+1)),x=simulate(t,s);if(isGoal(x,s)){out=t;changed=true}}}return out}
function buffCoverage(ids,s){let x=fresh(s),ven=0,start=x.log.length&&ids[0]==='contentAction2'?1:0;for(let i=start;i<ids.length;i++){const id=ids[i],a=A[id];if(a&&a.p&&x.b.ven>0)ven+=effectiveProgressEfficiency(id,x,s);x=act(x,id,s);if(!x)return null}return ven}
function normalizeBuffOrder(ids,s){let out=ids.slice(),changed=true;while(changed){changed=false;for(let i=1;i<out.length;i++){if(out[i]!=='veneration'||!A[out[i-1]]?.p)continue;const t=out.slice();[t[i-1],t[i]]=[t[i],t[i-1]];const before=simulate(out,s),after=simulate(t,s);if(!before||!after||!after.done||after.q<s.target||after.cp<before.cp||after.d<before.d)continue;if(buffCoverage(t,s)>buffCoverage(out,s)){out=t;changed=true;break}}}return out}
function minValueForRoute(ids,s,key,low,high){
 let lo=Math.max(0,Math.floor(low)),hi=Math.max(lo,Math.ceil(high));
 const works=v=>{const t={...s,[key]:v,enabledSkills:new Set(s.enabledSkills)},x=simulate(ids,t);return isGoal(x,t)};
 if(!works(hi))return null;
 while(lo<hi){const mid=Math.floor((lo+hi)/2);if(works(mid))hi=mid;else lo=mid+1}return lo
}
async function relaxedRequirement(s,key,high){
 const t={...s,[key]:high,enabledSkills:new Set(s.enabledSkills)};
 const x=await search(t,{beamWidth:320,timeLimit:900,maxDepth:searchMaxDepth(s)});
 if(!x)return null;
 const min=minValueForRoute(x.log,s,key,s[key],high);
 return min==null?null:{required:min,shortage:Math.max(0,min-s[key]),actions:x.log.length}
}
async function findRequirement(s,key,steps){
 // 「比例換算」ではなく、実際に成立する数値だけを採用する。
 // 各試行は短時間に制限し、診断全体が長時間化しないようにする。
 const base=s[key];
 let fail=base,pass=null,route=null;
 for(const v of steps){
   if(v<=base)continue;
   const t={...s,[key]:v,enabledSkills:new Set(s.enabledSkills)};
   const x=await search(t,{beamWidth:420,timeLimit:650,maxDepth:searchMaxDepth(s)});
   if(x){pass=v;route=x;break}
   fail=v;
 }
 if(pass==null)return null;
 // 成立区間内を二分探索。探索がヒューリスティックなので「確認できた最低値」として扱う。
 let lo=Math.max(base+1,fail+1),hi=pass,bestRoute=route;
 for(let i=0;i<7&&lo<hi;i++){
   const mid=Math.floor((lo+hi)/2);
   const t={...s,[key]:mid,enabledSkills:new Set(s.enabledSkills)};
   const x=await search(t,{beamWidth:460,timeLimit:700,maxDepth:searchMaxDepth(s)});
   if(x){hi=mid;bestRoute=x}else lo=mid+1;
 }
 // 最終値をもう一度確認する。
 const finalStats={...s,[key]:hi,enabledSkills:new Set(s.enabledSkills)};
 const finalRoute=await search(finalStats,{beamWidth:520,timeLimit:850,maxDepth:searchMaxDepth(s)});
 if(!finalRoute)return{required:pass,shortage:pass-base,verified:true,actions:bestRoute?.log.length||route?.log.length||0};
 return{required:hi,shortage:hi-base,verified:true,actions:finalRoute.log.length};
}
async function findCombinedRequirement(s){
 // 単独改善で成立しない場合のみ、現実的な複合改善パターンを確認する。
 const patterns=[
   {craft:250,control:250,cp:50},{craft:500,control:500,cp:50},
   {craft:500,control:750,cp:100},{craft:750,control:750,cp:100},
   {craft:1000,control:1000,cp:150},{craft:1500,control:1500,cp:200}
 ];
 for(const d of patterns){
   const t={...s,craft:s.craft+d.craft,control:s.control+d.control,cp:s.cp+d.cp,enabledSkills:new Set(s.enabledSkills)};
   const x=await search(t,{beamWidth:450,timeLimit:750,maxDepth:searchMaxDepth(s)});
   if(x)return{...d,requiredCraft:t.craft,requiredControl:t.control,requiredCp:t.cp,actions:x.log.length};
 }
 return null;
}
function completedAtLeast(x,s,minQ){return!!(x&&x.done&&x.p>=s.diff&&x.d>=0&&x.q>=minQ)}
function pruneCompletedBest(ids,s,minQ){
 let out=ids.slice(),changed=true;
 while(changed){changed=false;const first=s.cosmicAction==='miracle'&&out[0]==='contentAction2'?1:0;for(let i=out.length-1;i>=first;i--){const t=out.slice(0,i).concat(out.slice(i+1)),x=simulate(t,s);if(completedAtLeast(x,s,minQ)){out=t;changed=true}}}
 return out
}
function betterBestEffortResult(a,b){if(!a)return false;if(!b)return true;return betterCompletedCandidate(a.x,b.x)}
function optimizeCompletedCandidate(x,s){
 if(!x||!x.done)return null;
 const minQ=x.q,ids=pruneCompletedBest(x.log,s,minQ),y=simulate(ids,s);
 return completedAtLeast(y,s,minQ)?y:x;
}
function optimizeExactCandidate(x,s){
 if(!x||!isGoal(x,s))return null;
 const ids=normalizeBuffOrder(prune(x.log,s),s),y=simulate(ids,s);
 return isGoal(y,s)?y:x;
}

// V99 deterministic neighborhood optimizer. Beam search remains the broad route finder;
// this pass then tests nearby sequences exhaustively enough to catch common one-edit misses
// without introducing another large Beam width. Every accepted sequence is re-simulated.
function neighborhoodActionIds(s){
 const ids=Object.keys(A).filter(id=>id!=='contentAction2'&&s.enabledSkills.has(id)&&s.lv>=A[id].lv&&(id!=='trainedEye'||s.eye));
 if(s.cosmicAction==='steady')ids.push('contentAction2');
 return ids;
}
function optimizeNeighborhoodCandidate(best,s,maxRounds=2){
 if(!best||!isGoal(best,s))return best;
 let current=optimizeExactCandidate(best,s)||best;
 const fixedPrefix=s.cosmicAction==='miracle'&&current.log[0]==='contentAction2'?1:0,alts=neighborhoodActionIds(s);
 const consider=ids=>{const raw=simulate(ids,s);if(!isGoal(raw,s))return;const y=optimizeExactCandidate(raw,s)||raw;if(betterCompletedCandidate(y,current))current=y};
 for(let round=0;round<maxRounds;round++){
  const before=current.log.join('|'),base=current.log.slice(),start=fixedPrefix;
  // Replace one action.
  for(let i=start;i<base.length;i++)for(const id of alts){if(id===base[i])continue;const t=base.slice();t[i]=id;consider(t)}
  // Swap adjacent actions and move one existing action to another position.
  for(let i=start;i<base.length-1;i++){const t=base.slice();[t[i],t[i+1]]=[t[i+1],t[i]];consider(t)}
  for(let i=start;i<base.length;i++)for(let j=start;j<=base.length;j++){
   if(j===i||j===i+1)continue;const t=base.slice(),[id]=t.splice(i,1),at=j>i?j-1:j;t.splice(at,0,id);consider(t)
  }
  // Insert one alternative, then let fixed-point prune remove newly redundant actions.
  // This can realize a two-for-one structural replacement that a direct one-action replace misses.
  for(let pos=start;pos<=base.length;pos++)for(const id of alts){const t=base.slice();t.splice(pos,0,id);consider(t)}
  if(current.log.join('|')===before)break;
 }
 return current;
}


// V98 hybrid verifier: bounded complete-layer search after Beam candidate discovery.
let lastHybridVerificationReport=null;
function exactLastClass(last){
 // Only these previous-action classes can change a future action's CP/efficiency.
 // All other previous actions are behaviorally equivalent for exact verification.
 if(last==='basicTouch'||last==='standardTouch'||last==='observe')return last;
 return 'other';
}
function exactStepClass(step){
 // Future legality only distinguishes the true first step from every later step.
 return step===0?0:1;
}
const EXACT_CANDIDATE_CACHE=new WeakMap();
const EXACT_CP_THRESHOLDS=Object.freeze([...new Set([...Object.values(A).map(a=>a?.cp).filter(Number.isFinite),18])].sort((a,b)=>a-b));
/* ==========================================================================
 * EXACT VERIFIER ARCHITECTURE (V116 maintenance pass)
 *
 * This block is intentionally split by responsibility.  Keep the proof path
 * separate from Beam/search heuristics: exact verification must never depend
 * on a heuristic-only pruning rule.
 *
 * Section A: legal action enumeration
 * Section B: proof-safe optimistic bounds / lower bounds
 * Section C: proof-state normalization and Pareto dominance
 * Section D: bounded fixed-depth existence proof
 * Section E: candidate convergence (shorter actions, then shorter wait)
 *
 * IMPORTANT MAINTENANCE RULES
 * - A bound may prune only if it is optimistic/admissible in the safe direction.
 * - A state may dominate another only when it has at least as much remaining
 *   horizon and is no worse in every future-relevant resource.
 * - Groundwork durability threshold, first-step actions, combo classes, IQ, CP,
 *   buffs, one-use skills, and Cosmic-use state are proof-relevant.
 * - If unsure whether a new optimization is proof-safe, do not use it in this
 *   verifier. Add it to Beam only, or prove it independently first.
 * ========================================================================== */

// --------------------------------------------------------------------------
// A. Legal action enumeration
// Independent from Beam candidate reduction.  This must describe every action
// the exact verifier is allowed to consider under the current user settings.
// --------------------------------------------------------------------------
function exactCandidates(x,s){
 // V111: cache the exact verifier's immediately legal candidate set.  This does not
 // remove any legal route: every condition below is the same hard legality rule checked
 // again by act().  The cache only avoids rescanning the full skill list for equivalent states.
 let cache=EXACT_CANDIDATE_CACHE.get(s);if(!cache){cache=new Map();EXACT_CANDIDATE_CACHE.set(s,cache)}
 const last=exactLastClass(x.last),wn=x.b.wn>0?1:0,steady=x.b.steady>0?1:0;
 const iqCode=x.iq===0?0:(x.iq===10?2:1),lastCode=last==='basicTouch'?1:(last==='standardTouch'?2:(last==='observe'?3:0));
 const cosmicAvailable=s.cosmicAction==='steady'&&x.cosmicUses<(s.cosmicSteadyUses||1)?1:0;
 let cpTier=0;while(cpTier<EXACT_CP_THRESHOLDS.length&&x.cp>=EXACT_CP_THRESHOLDS[cpTier])cpTier++;
 let k=cpTier;k=k*2+cosmicAvailable;k=k*2+steady;k=k*2+wn;k=k*2+(x.usedPerfect?1:0);k=k*4+lastCode;k=k*4+iqCode;k=k*2+exactStepClass(x.step);
 const hit=cache.get(k);if(hit)return hit;
 let z=staticCandidates(s).slice();
 if(s.cosmicAction==='steady'&&x.cosmicUses<(s.cosmicSteadyUses||1))z.unshift('contentAction2');
 if(s.enabledSkills.has('rapidSynthesis')&&s.lv>=A.rapidSynthesis.lv&&(x.b.steady>0||!s.safeOnly))z.push('rapidSynthesis');
 if(x.step===0&&s.eye&&s.enabledSkills.has('trainedEye')&&s.lv>=A.trainedEye.lv)z.unshift('trainedEye');
 if(s.enabledSkills.has('finalAppraisal')&&s.lv>=A.finalAppraisal.lv)z.push('finalAppraisal');
 z=z.filter(id=>{
  const a=A[id];if(!a||s.lv<a.lv)return false;
  if(id==='contentAction2'&&(s.cosmicAction!=='steady'||x.cosmicUses>=(s.cosmicSteadyUses||1)))return false;
  if(id==='rapidSynthesis'&&s.safeOnly&&x.b.steady<=0)return false;
  if(a.first&&x.step!==0||a.needIQ10&&x.iq!==10||a.once&&x.usedPerfect||a.noWN&&x.b.wn>0||id==='byregot'&&x.iq<1)return false;
  if(id==='trainedEye'&&(s.expert||!Number.isFinite(s.recipeLv)||s.lv<s.recipeLv+10))return false;
  let cp=a.cp;if(id==='standardTouch'&&last==='basicTouch')cp=18;if(id==='advancedTouch'&&(last==='standardTouch'||last==='observe'))cp=18;
  return x.cp>=cp;
 });
 Object.freeze(z);cache.set(k,z);return z;
}
// --------------------------------------------------------------------------
// B. Proof-safe bounds
// These helpers may only be optimistic: progress/quality gains may be too high,
// and required actions/CP/wait may be too low.  The reverse would be unsafe.
// --------------------------------------------------------------------------
function exactOptimisticBounds(s){
 const base=bases(s);let maxPEff=0,minPCp=Number.POSITIVE_INFINITY,minQCp=Number.POSITIVE_INFINITY,minReusableQCp=Number.POSITIVE_INFINITY,minFirstQCp=Number.POSITIVE_INFINITY,maxReusableQEff=0,maxFirstQEff=0,maxHybridPEff=0,maxHybridQEff=0;
 for(const id of PROGRESS_ACTION_IDS)if(s.enabledSkills.has(id)&&s.lv>=A[id].lv){
  // Safe-only Rapid Synthesis is reachable only when Steady Hand can exist.
  if(id==='rapidSynthesis'&&s.safeOnly&&s.cosmicAction!=='steady')continue;
  const pe=progressEfficiency(id,s);maxPEff=Math.max(maxPEff,pe);
  if(A[id]?.q){maxHybridPEff=Math.max(maxHybridPEff,pe);maxHybridQEff=Math.max(maxHybridQEff,A[id].q||0)}
  minPCp=Math.min(minPCp,A[id]?.cp??Number.POSITIVE_INFINITY);
 }
 for(const [id,a] of Object.entries(A))if(a?.q&&s.enabledSkills.has(id)&&s.lv>=a.lv){
  // Use optimistic combo CP where a future predecessor can make the discount legal.
  let optimisticCp=a.cp??Number.POSITIVE_INFINITY;
  if(id==='standardTouch'||id==='advancedTouch')optimisticCp=Math.min(optimisticCp,18);
  minQCp=Math.min(minQCp,optimisticCp);
  if(a.first){minFirstQCp=Math.min(minFirstQCp,optimisticCp);maxFirstQEff=Math.max(maxFirstQEff,a.finish?300:a.q)}
  else{minReusableQCp=Math.min(minReusableQCp,optimisticCp);maxReusableQEff=Math.max(maxReusableQEff,a.finish?300:a.q)}
 }
 const trainedEyePossible=!!(s.eye&&s.enabledSkills.has('trainedEye')&&s.lv>=A.trainedEye.lv&&!s.expert&&Number.isFinite(s.recipeLv)&&s.lv>=s.recipeLv+10);
 if(trainedEyePossible){minQCp=Math.min(minQCp,A.trainedEye.cp);minFirstQCp=Math.min(minFirstQCp,A.trainedEye.cp)}
 return{
  base,
  maxPEff:Math.max(0,maxPEff),
  maxReusableQEff:Math.max(0,maxReusableQEff),
  maxFirstQEff:Math.max(0,maxFirstQEff),
  maxHybridPEff:Math.max(0,maxHybridPEff),
  maxHybridQEff:Math.max(0,maxHybridQEff),
  trainedEyePossible,
  // Every action that directly advances progress or quality has wait.3.
  minProductiveWait:3,
  minPCp:Number.isFinite(minPCp)?minPCp:0,
  minQCp:Number.isFinite(minQCp)?minQCp:0,
  minReusableQCp:Number.isFinite(minReusableQCp)?minReusableQCp:(Number.isFinite(minQCp)?minQCp:0),
  minFirstQCp:Number.isFinite(minFirstQCp)?minFirstQCp:(Number.isFinite(minQCp)?minQCp:0)
 };
}
function exactOptimisticProgressGain(x,s,bounds,n){
 if(n<=0||bounds.maxPEff<=0)return 0;
 // Same V113 optimistic bound, in closed form: only the first future progress action can
 // receive Muscle Memory's +100%; every later action uses the same free-Veneration upper bound.
 const firstBonus=(x.b.mm>0||(x.step===0&&s.enabledSkills.has('muscleMemory')&&s.lv>=A.muscleMemory.lv))?2.5:1.5;
 const first=Math.floor(bounds.base.p*bounds.maxPEff/100*firstBonus);
 if(n===1)return first;
 const normal=Math.floor(bounds.base.p*bounds.maxPEff/100*1.5);
 return first+(n-1)*normal;
}
function exactOptimisticQualityGain(x,s,bounds,n){
 if(n<=0)return 0;
 if(bounds.trainedEyePossible&&x.step===0)return s.target-x.q;
 if(bounds.maxReusableQEff<=0&&!(x.step===0&&bounds.maxFirstQEff>0))return 0;
 // Proof-safe quality upper bound with explicit setup slots for Innovation/Great Strides.
 // V113 builds the relaxation only to the proof horizon actually requested instead of
 // eagerly computing all 30 steps for every IQ/buff profile.
 const canInn=s.enabledSkills.has('innovation')&&s.lv>=A.innovation.lv;
 const canGS=s.enabledSkills.has('greatStrides')&&s.lv>=A.greatStrides.lv;
 const profile=[x.iq,x.step===0?1:0,x.b.inn,x.b.gs,canInn?1:0,canGS?1:0].join('|');
 if(!bounds._qGainCache)bounds._qGainCache=new Map();
 let entry=bounds._qGainCache.get(profile);
 if(!entry){
  const byQc=Array.from({length:31},()=>Array(31).fill(-1));byQc[0][0]=0;
  entry={
   arr:Array(31).fill(0),byQc,built:0,
   states:new Map([[(Math.min(4,x.b.inn)<<2)|Math.min(3,x.b.gs),0]]),
   baseIq:x.iq,step0:x.step===0,canInn,canGS
  };
  bounds._qGainCache.set(profile,entry);
 }
 const target=Math.min(30,n);
 while(entry.built<target){
  const used=entry.built,next=new Map();
  const put=(qc,inn,gs,val)=>{const k=(qc<<5)|(inn<<2)|gs,old=next.get(k);if(old===undefined||val>old)next.set(k,val)};
  for(const [k,total] of entry.states){
   const qc0=k>>5,low=k&31,inn0=low>>2,gs0=low&3;
   // Optimistic quality action. Byregot reset is ignored; every quality action may use
   // the best legal efficiency for the optimistic IQ attained after qc0 quality actions.
   const iq=Math.min(10,entry.baseIq+2*qc0),byregotEff=iq>=1?100+20*iq:0;
   const firstEff=(used===0&&entry.step0)?bounds.maxFirstQEff:0;
   const eff=Math.max(bounds.maxReusableQEff,byregotEff,firstEff);
   if(eff>0){
    const bonus=1+(inn0>0?.5:0)+(gs0>0?1:0);
    const gain=Math.floor(bounds.base.q*(1+iq*.1)*eff/100*bonus);
    put(qc0+1,Math.max(0,inn0-1),0,total+gain);
   }
   if(entry.canInn)put(qc0,4,Math.max(0,gs0-1),total);
   if(entry.canGS)put(qc0,Math.max(0,inn0-1),3,total);
  }
  const row=used+1;
  for(let qc=0;qc<=30;qc++)entry.byQc[row][qc]=entry.byQc[used][qc];
  let best=entry.arr[used];
  for(const [k,total] of next){
   const qc=k>>5;if(total>best)best=total;
   if(total>entry.byQc[row][qc])entry.byQc[row][qc]=total;
  }
  entry.arr[row]=best;entry.states=next;entry.built=row;
 }
 return entry.arr[target]||0;
}
function exactMinQualityProductiveActions(x,s,bounds,maxActions,qNeed){
 if(qNeed<=0)return 0;
 // Build/reuse the same proof-safe quality relaxation.  Trained Eye is a single wait.3
 // quality-producing action and is handled explicitly because it bypasses normal gain math.
 if(bounds.trainedEyePossible&&x.step===0)return 1;
 exactOptimisticQualityGain(x,s,bounds,Math.min(30,maxActions));
 const profile=[x.iq,x.step===0?1:0,x.b.inn,x.b.gs,(s.enabledSkills.has('innovation')&&s.lv>=A.innovation.lv)?1:0,(s.enabledSkills.has('greatStrides')&&s.lv>=A.greatStrides.lv)?1:0].join('|');
 const entry=bounds._qGainCache?.get(profile);if(!entry)return Number.POSITIVE_INFINITY;
 const row=entry.byQc[Math.min(30,maxActions)];
 for(let qc=1;qc<=Math.min(30,maxActions);qc++)if((row[qc]??-1)>=qNeed)return qc;
 return Number.POSITIVE_INFINITY;
}
function exactOptimisticJointActions(x,s,bounds,maxActions=30){
 const pNeed=Math.max(0,s.diff-x.p),qNeed=Math.max(0,s.target-x.q);
 if(!bounds._jointActionCache)bounds._jointActionCache=new Map();
 const cacheKey=[pNeed,qNeed,maxActions,exactStepClass(x.step)].join('|');
 if(bounds._jointActionCache.has(cacheKey))return bounds._jointActionCache.get(cacheKey);
 if(!pNeed||!qNeed){bounds._jointActionCache.set(cacheKey,0);return 0;}
 // Trained Eye can satisfy all remaining quality in one first-step action. Keep the
 // separate lower bounds in that special case rather than risk overstating the joint bound.
 if(bounds.trainedEyePossible&&x.step===0){bounds._jointActionCache.set(cacheKey,0);return 0;}
 const pOnly=Math.floor(bounds.base.p*bounds.maxPEff/100*2.5);
 const pHybrid=Math.floor(bounds.base.p*bounds.maxHybridPEff/100*2.5);
 const qEff=Math.max(bounds.maxReusableQEff,bounds.maxFirstQEff,300);
 const qOnly=Math.floor(bounds.base.q*2*qEff/100*2.5);
 const qHybrid=Math.floor(bounds.base.q*2*bounds.maxHybridQEff/100*2.5);
 if(pOnly<=0||qOnly<=0){bounds._jointActionCache.set(cacheKey,Number.POSITIVE_INFINITY);return Number.POSITIVE_INFINITY;}
 for(let n=1;n<=maxActions;n++){
  for(let h=0;h<=n;h++){
   const left=n-h;
   const pRemain=Math.max(0,pNeed-h*pHybrid),qRemain=Math.max(0,qNeed-h*qHybrid);
   const pReq=Math.ceil(pRemain/pOnly),qReq=Math.ceil(qRemain/qOnly);
   if(pReq+qReq<=left){bounds._jointActionCache.set(cacheKey,n);return n;}
  }
 }
 bounds._jointActionCache.set(cacheKey,Number.POSITIVE_INFINITY);return Number.POSITIVE_INFINITY;
}
function exactMinFutureQualityCp(x,s,bounds){
 // A first-step Reflect can cost only 6 CP. After the first step, the best optimistic
 // repeatable quality CP is normally 18 via Basic/discounted combo actions. This is a
 // lower bound only: setup requirements are intentionally ignored.
 let best=Number.POSITIVE_INFINITY;
 for(const id of exactCandidates(x,s)){
  const a=A[id];if(!a?.q&&a?.e!=='eye')continue;
  let cp=a.cp??Number.POSITIVE_INFINITY;
  if(id==='standardTouch'||id==='advancedTouch')cp=Math.min(cp,18);
  best=Math.min(best,cp);
 }
 // Future combo setup may make a discounted touch available even if the immediate
 // candidate set does not expose it yet. First-step-only quality actions must not keep
 // the CP lower bound artificially at 6 after the first step has passed.
 const futureFloor=x.step===0?Math.min(bounds.minFirstQCp,bounds.minReusableQCp):bounds.minReusableQCp;
 return Number.isFinite(best)?Math.min(best,futureFloor):futureFloor;
}
// Central admissible lower-bound bundle used by both fixed-depth proof paths.
// If any field becomes stronger, re-run the dedicated CP/wait artificial
// regression from V112 plus independent BFS comparisons before accepting it.
function exactRemainingLowerBounds(x,s,bounds,maxActions=30){
 if(!bounds._remainingLowerCache)bounds._remainingLowerCache=new Map();
 const cacheKey=[maxActions,x.p,x.q,x.iq,exactStepClass(x.step),x.b.mm,x.b.inn,x.b.gs].join('|');
 const cached=bounds._remainingLowerCache.get(cacheKey);if(cached)return cached;
 const pNeed=Math.max(0,s.diff-x.p),qNeed=Math.max(0,s.target-x.q);
 let pActions=0,qActions=0;
 if(pNeed){
  const first=exactOptimisticProgressGain(x,s,bounds,1);
  if(first<=0)pActions=Number.POSITIVE_INFINITY;
  else if(pNeed<=first)pActions=1;
  else{
   const normal=exactOptimisticProgressGain(x,s,bounds,2)-first;
   pActions=normal>0?1+Math.ceil((pNeed-first)/normal):Number.POSITIVE_INFINITY;
  }
  if(pActions>maxActions)pActions=Number.POSITIVE_INFINITY;
 }
 if(qNeed){
  qActions=1;
  while(qActions<=maxActions&&exactOptimisticQualityGain(x,s,bounds,qActions)<qNeed)qActions++;
  if(qActions>maxActions)qActions=Number.POSITIVE_INFINITY;
 }
 // Progress and quality can be advanced by the same action (e.g. Delicate Synthesis),
 // so max(), not sum(), is the safe lower bound.
 const jointActions=exactOptimisticJointActions(x,s,bounds,maxActions);
 const actions=Math.max(pActions,qActions,jointActions);
 // V113: derive a separate lower bound on the number of actions that must actually raise
 // quality.  Unlike qActions, this never counts wait.2 setup actions such as Innovation or
 // Great Strides, so it is safe to use for CP/wait lower bounds.
 const qProductiveActions=qNeed?exactMinQualityProductiveActions(x,s,bounds,maxActions,qNeed):0;
 // The same hybrid action may satisfy both progress and quality, so max() remains the safe
 // resource lower bound.  First-step Reflect is optimistically allowed at its low CP even
 // when a setup would make it unavailable; optimism can only weaken pruning, never over-prune.
 let qCp=0;
 if(Number.isFinite(qProductiveActions)&&qProductiveActions>0){
  const firstFloor=x.step===0?Math.min(bounds.minFirstQCp,bounds.minReusableQCp):bounds.minReusableQCp;
  const restFloor=bounds.minReusableQCp;
  if(Number.isFinite(firstFloor)&&Number.isFinite(restFloor))qCp=firstFloor+Math.max(0,qProductiveActions-1)*restFloor;
 }
 const pCp=(Number.isFinite(pActions)?pActions:0)*bounds.minPCp,cp=Math.max(pCp,qCp);
 const result={actions,cp,pActions,qActions,qProductiveActions,jointActions};bounds._remainingLowerCache.set(cacheKey,result);return result;
}
function exactWaitLowerBound(lower,bounds){
 // Every craft action has at least wait.2.  Both progress-producing and quality-producing
 // actions are wait.3; because Delicate Synthesis can satisfy both roles, only max(), not sum(),
 // is a proof-safe count of mandatory wait.3 actions.
 if(!Number.isFinite(lower.actions))return Number.POSITIVE_INFINITY;
 const p=Number.isFinite(lower.pActions)?Math.min(lower.actions,lower.pActions):0;
 const q=Number.isFinite(lower.qProductiveActions)?Math.min(lower.actions,lower.qProductiveActions):0;
 return lower.actions*2+Math.max(p,q);
}
async function exactLayerVerify(s,maxDepth,opts={}){
 const stateLimit=opts.stateLimit??30000,timeLimit=opts.timeLimit??1200,waitCap=opts.waitCap??null,started=performance.now(),bounds=exactOptimisticBounds(s),waitOf=macroWait;
 let layer=[fresh(s)],expandedStates=0,generatedStates=1,completedDepth=0,timedOut=false;
 const groundworkSensitive=s.enabledSkills.has('groundwork')&&s.lv>=A.groundwork.lv;
 // Buff durations longer than the remaining proof horizon are behaviorally identical:
 // neither version can expire before the search ends. Capping them in the signature is exact,
 // not heuristic, and removes many duplicate long-buff states near the target depth.
 const structuralTail=(x,remaining)=>{const c=v=>Math.min(v,Math.max(0,remaining));return[x.iq,exactLastClass(x.last),x.usedPerfect?1:0,x.cosmicUses,c(x.b.ven),c(x.b.inn),c(x.b.gs),c(x.b.man),c(x.b.wn),c(x.b.mm),c(x.b.fa),c(x.b.steady),x.b.perfect?1:0].join('|')};
 const signature=(x,remaining)=>{
  const doneQ=x.q>=s.target;
  // After max quality, more progress and durability are monotone-good; group them together.
  if(doneQ)return[exactStepClass(x.step),'QDONE',structuralTail(x,remaining)].join('|');
  // Before max quality, progress must match because finishing too early can be harmful.
  // Durability can be grouped only when no enabled action changes efficiency by durability.
  return[exactStepClass(x.step),x.p,groundworkSensitive?x.d:'D+',0,structuralTail(x,remaining)].join('|');
 };
 const exactDominates=(a,b)=>{
  if(a.q>=s.target&&b.q>=s.target)return a.p>=b.p&&a.d>=b.d&&a.cp>=b.cp&&waitOf(a)<=waitOf(b);
  if(a.p!==b.p)return false;
  if(groundworkSensitive?a.d!==b.d:a.d<b.d)return false;
  return a.q>=b.q&&a.cp>=b.cp&&waitOf(a)<=waitOf(b);
 };
 for(let depth=0;depth<maxDepth;depth++){
  const frontiers=new Map(),goals=[];let incomplete=false;
  for(const x of layer){
   if(expandedStates>=stateLimit||performance.now()-started>timeLimit){timedOut=true;incomplete=true;break}
   expandedStates++;
   for(const id of exactCandidates(x,s)){
    // stateLimit limits states that are actually expanded/retained for search work.
    // generatedStates is diagnostic only; counting immediately dominated transitions as
    // retained states caused premature cutoffs. Wall-clock time still guards CPU cost.
    if(performance.now()-started>timeLimit){timedOut=true;incomplete=true;break}
    const y=act(x,id,s);if(y)generatedStates++;if(!y)continue;const used=depth+1,remaining=maxDepth-used;
    if(isGoal(y,s)){if(waitCap==null||waitOf(y)<=waitCap)goals.push(y);continue}
    if(y.done)continue;
    const lower=exactRemainingLowerBounds(y,s,bounds,remaining),minRemaining=lower.actions;
    if(minRemaining>remaining)continue;
    if(y.cp<lower.cp)continue;
    // Wait pruning must use only a proven lower bound on the number of future actions.
    // Using every remaining depth slot here is unsafe because a route may finish earlier.
    if(waitCap!=null&&waitOf(y)+exactWaitLowerBound(lower,bounds)>waitCap)continue;
    const sig=signature(y,remaining),frontier=frontiers.get(sig)||[];
    if(frontier.some(old=>exactDominates(old,y)))continue;
    const kept=frontier.filter(old=>!exactDominates(y,old));kept.push(y);frontiers.set(sig,kept);
   }
  }
  if(goals.length){goals.sort((a,b)=>waitOf(a)-waitOf(b)||a.log.join('|').localeCompare(b.log.join('|')));return{goal:goals[0],shorterDepthsCertified:true,goalDepth:depth+1,goalDepthComplete:!incomplete,timedOut,expandedStates,generatedStates,completedDepth}}
  if(incomplete)return{goal:null,shorterDepthsCertified:false,goalDepth:null,goalDepthComplete:false,timedOut,expandedStates,generatedStates,completedDepth};
  completedDepth=depth+1;layer=[];for(const frontier of frontiers.values())layer.push(...frontier);
  if(!layer.length)break;if(depth%2===1)await new Promise(r=>setTimeout(r,0));
 }
 return{goal:null,shorterDepthsCertified:completedDepth>=maxDepth,goalDepth:null,goalDepthComplete:true,timedOut,expandedStates,generatedStates,completedDepth};
}

// V105 stage 4: fixed-horizon existence proof with exact-state memoization.
// Unlike Beam search, ordering only decides which legal branch is visited first; it never
// removes a branch. An exhausted stack therefore certifies that no route exists within the
// requested action/wait bound (subject only to the explicit safety limits).
// --------------------------------------------------------------------------
// C. Proof-state normalization and dominance
// Structural keys contain only future-relevant distinctions.  Pareto resources
// live outside the key.  Never remove a distinction unless future equivalence
// (or one-way dominance) is proven.
// --------------------------------------------------------------------------
function exactGroundworkDurabilityClass(x,s){
 if(!s||!s.enabledSkills.has('groundwork')||s.lv<A.groundwork.lv)return 'D+';
 const dc=actionDurabilityCost(A.groundwork,x);if(dc<=0)return 'D+';
 // Groundwork is the only enabled action whose efficiency changes with current durability.
 // Within either side of this threshold its efficiency is identical, and more durability is
 // monotone-good for every action.  The structural tail already fixes Waste Not/Perfection,
 // so dc cannot differ inside one key.
 return x.d<dc?'GLOW':'GHIGH';
}
function exactProofStructuralKey(x,remaining,s=null){
 const r=Math.max(0,remaining),b=x.b;
 const tail=exactStepClass(x.step)+'|'+exactLastClass(x.last)+'|'+(x.usedPerfect?1:0)+'|'+x.cosmicUses+'|'+Math.min(b.ven,r)+'|'+Math.min(b.inn,r)+'|'+Math.min(b.gs,r)+'|'+Math.min(b.man,r)+'|'+Math.min(b.wn,r)+'|'+Math.min(b.mm,r)+'|'+Math.min(b.fa,r)+'|'+Math.min(b.steady,r)+'|'+(b.perfect?1:0);
 // Once maximum quality is reached, progress/durability/IQ become monotone resources: more
 // cannot make a future successful completion worse. Keep them on the Pareto frontier.
 if(s&&x.q>=s.target)return'QDONE|'+tail;
 // Before max quality, progress remains exact because finishing too early can be harmful.
 // Durability only needs to preserve the Groundwork efficiency threshold class; within a class
 // higher durability can safely dominate lower durability.
 return x.p+'|'+exactGroundworkDurabilityClass(x,s)+'|'+tail;
}

function exactProofStateKey(x,remaining){return exactProofStructuralKey(x,remaining)+'|'+x.q+'|'+x.iq+'|'+x.cp}

// --------------------------------------------------------------------------
// D. Fixed-depth existence proof
// Answers one question only: does a valid completion exist within maxDepth and
// optional waitCap?  `certified=true` is valid only if the full bounded search
// exhausts without timeout/state-limit interruption.
// --------------------------------------------------------------------------
async function exactDepthExistVerify(s,maxDepth,opts={}){
 const stateLimit=opts.stateLimit??30000,timeLimit=opts.timeLimit??900,waitCap=opts.waitCap??null;
 const started=performance.now(),bounds=exactOptimisticBounds(s),waitOf=macroWait;
 const traceLog=(trace,lastId)=>{const tail=lastId?[lastId]:[];for(let t=trace;t;t=t.prev)tail.push(t.id);tail.reverse();return(s.cosmicAction==='miracle'?['contentAction2']:[]).concat(tail)};
 const stack=[{x:fresh(s),depth:0,key:null,lower:null,trace:null,routeKey:''}],memo=new Map();
 let expandedStates=0,generatedStates=1,timedOut=false,yieldCounter=0;
 const orderScore=(y,remaining,lower)=>{
  const pGap=Math.max(0,s.diff-y.p),qGap=Math.max(0,s.target-y.q);
  const need=Number.isFinite(lower.actions)?lower.actions:99,used=maxDepth-remaining;
  const estimatedFinish=used+need,optimisticWait=waitOf(y)+exactWaitLowerBound(lower,bounds);
  // Ordering only: shorter-action proof prioritizes the smallest admissible completion depth.
  // Wait proof prioritizes the smallest admissible final wait.  No branch is removed by this
  // score, so proof correctness is independent of the heuristic quality.
  const resourceTie=y.iq*1000+y.cp*2+y.d;
  if(waitCap==null)return estimatedFinish*1e15+optimisticWait*1e11+(pGap+qGap)*1e4-resourceTie;
  return optimisticWait*1e15+estimatedFinish*1e11+(pGap+qGap)*1e4-resourceTie;
 };
 while(stack.length){
  if(expandedStates>=stateLimit||performance.now()-started>timeLimit){timedOut=true;break}
  const node=stack.pop(),x=node.x,depth=node.depth,remaining=maxDepth-depth;
  const w=waitOf(x),k=node.key??exactProofStructuralKey(x,remaining,s),frontier=memo.get(k)||[];
  const qDone=x.q>=s.target;
  const dominatesCurrent=v=>v.remaining>=remaining&&(qDone?(v.p>=x.p&&v.d>=x.d&&v.iq>=x.iq&&v.cp>=x.cp&&v.wait<=w):(v.d>=x.d&&v.q>=x.q&&v.iq>=x.iq&&v.cp>=x.cp&&v.wait<=w));
  // Safe early duplicate rejection: only states that already survived all proof bounds are in
  // the frontier.  Do not register the current state until its own lower-bound checks pass.
  if(frontier.some(dominatesCurrent))continue;
  const lower=node.lower??exactRemainingLowerBounds(x,s,bounds,remaining);
  if(lower.actions>remaining||x.cp<lower.cp)continue;
  if(waitCap!=null&&waitOf(x)+exactWaitLowerBound(lower,bounds)>waitCap)continue;
  const dominatedByCurrent=v=>remaining>=v.remaining&&(qDone?(x.p>=v.p&&x.d>=v.d&&x.iq>=v.iq&&x.cp>=v.cp&&w<=v.wait):(x.d>=v.d&&x.q>=v.q&&x.iq>=v.iq&&x.cp>=v.cp&&w<=v.wait));
  const kept=frontier.filter(v=>!dominatedByCurrent(v));kept.push({p:x.p,q:x.q,d:x.d,iq:x.iq,cp:x.cp,wait:w,remaining});memo.set(k,kept);
  if(depth>=maxDepth)continue;
  expandedStates++;
  const children=[],childBest=new Map();
  // V114 candidate deadline pruning: when a proof-safe lower bound says every remaining
  // slot must directly advance progress and/or quality, setup-only actions cannot belong
  // to any solution at this fixed horizon.  This filters only actions that are impossible
  // before act(); it does not rely on Beam heuristics.
  const mustProgress=Number.isFinite(lower.pActions)&&lower.pActions===remaining;
  const mustQuality=Number.isFinite(lower.qProductiveActions)&&lower.qProductiveActions===remaining;
  const mustProductive=Number.isFinite(lower.jointActions)&&lower.jointActions===remaining;
  for(const id of exactCandidates(x,s)){
   const aa=A[id],directProgress=!!aa?.p,directQuality=!!aa?.q||aa?.e==='eye';
   if((mustProgress&&!directProgress)||(mustQuality&&!directQuality)||(mustProductive&&!directProgress&&!directQuality))continue;
   const y=act(x,id,s,true);if(!y)continue;generatedStates++;
   if(isGoal(y,s)){
    if(waitCap==null||waitOf(y)<=waitCap){y.log=traceLog(node.trace,id);return{goal:y,certified:false,timedOut:false,expandedStates,generatedStates,memoStates:memo.size,completedDepth:null};}
    continue;
   }
   if(y.done)continue;
   const rem=maxDepth-(depth+1),yl=exactRemainingLowerBounds(y,s,bounds,rem);
   if(yl.actions>rem||y.cp<yl.cp)continue;
   if(waitCap!=null&&waitOf(y)+exactWaitLowerBound(yl,bounds)>waitCap)continue;
   // Same exact future state at the same remaining horizon: only the lower-wait path can
   // ever be preferable, both for existence and for a wait-bounded proof. Deduplicate before
   // pushing so redundant siblings never consume stack/memo work.
   const ck=exactProofStructuralKey(y,rem,s),cw=waitOf(y),siblings=childBest.get(ck)||[];
   const yDone=y.q>=s.target;
   const siblingDominates=v=>v.remaining>=rem&&(yDone?(v.x.p>=y.p&&v.x.d>=y.d&&v.x.iq>=y.iq&&v.x.cp>=y.cp&&v.wait<=cw):(v.x.d>=y.d&&v.x.q>=y.q&&v.x.iq>=y.iq&&v.x.cp>=y.cp&&v.wait<=cw));
   if(siblings.some(siblingDominates))continue;
   const keptSiblings=siblings.filter(v=>!(rem>=v.remaining&&(yDone?(y.p>=v.x.p&&y.d>=v.x.d&&y.iq>=v.x.iq&&y.cp>=v.x.cp&&cw<=v.wait):(y.d>=v.x.d&&y.q>=v.x.q&&y.iq>=v.x.iq&&y.cp>=v.x.cp&&cw<=v.wait))));
   const routeKey=node.routeKey?`${node.routeKey}|${id}`:id;
   keptSiblings.push({x:y,depth:depth+1,remaining:rem,score:orderScore(y,rem,yl),wait:cw,key:ck,lower:yl,trace:{prev:node.trace,id},routeKey});childBest.set(ck,keptSiblings);
  }
  if(timedOut)break;
  for(const group of childBest.values())children.push(...group);
  children.sort((a,b)=>b.score-a.score||b.routeKey.localeCompare(a.routeKey));
  for(const child of children)stack.push(child);
  if(++yieldCounter>=3000){yieldCounter=0;await new Promise(r=>setTimeout(r,0))}
 }
 return{goal:null,certified:!timedOut&&stack.length===0,timedOut,expandedStates,generatedStates,memoStates:memo.size,completedDepth:!timedOut?maxDepth:null};
}

// V110: converge on every proof-found improvement instead of stopping after two rounds.
// Ordinary no-improvement cases keep the V109 0.9s-per-proof budget; only a discovered better
// route triggers another verification round.
// --------------------------------------------------------------------------
// E. Candidate convergence / optimality wrapper
// 1) prove or improve action count, 2) prove or improve wait at that action count.
// A proof-found improvement restarts the cycle until no further improvement is
// found or the verifier budget is exhausted.
// --------------------------------------------------------------------------
async function hybridVerifyCandidate(s,best,onProgress=null){
 const progress=msg=>{if(typeof onProgress==='function')onProgress(msg)},miracleOffset=s.cosmicAction==='miracle'?1:0;let current=best;
 const verificationStarted=performance.now(),verificationDeadline=verificationStarted+8000;
 let shorter=null,waitCheck=null,rounds=0,improvements=0;
 while(performance.now()<verificationDeadline){
  rounds++;let improved=false,depth=Math.max(1,current.log.length-miracleOffset);
  const roundStarted=performance.now(),roundBudget=1800;
  progress('見つかった手数より短い組み合わせがないか確認しています');
  shorter=await exactDepthExistVerify(s,Math.max(0,depth-1),{stateLimit:100000,timeLimit:1350});
  if(shorter.goal){const y=optimizeExactCandidate(shorter.goal,s);if(y&&betterCompletedCandidate(y,current)){current=y;improved=true;improvements++;continue}}
  depth=Math.max(1,current.log.length-miracleOffset);const currentWait=macroWait(current);
  progress('同じ手数でも、さらに短い実行時間にできないか確認しています');
  const waitBudget=Math.max(150,Math.min(900,roundBudget-(performance.now()-roundStarted)));
  waitCheck=await exactDepthExistVerify(s,depth,{stateLimit:100000,timeLimit:waitBudget,waitCap:Math.max(0,currentWait-1)});
  if(waitCheck.goal){const y=optimizeExactCandidate(waitCheck.goal,s);if(y&&betterCompletedCandidate(y,current)){current=y;improved=true;improvements++;continue}}
  if(!improved)break;
 }
 lastHybridVerificationReport={
  shorterCertified:!!(shorter&&!shorter.goal&&shorter.certified),
  waitCertified:!!(waitCheck&&!waitCheck.goal&&waitCheck.certified),
  shorter,waitCheck,rounds,improvements,actions:current.log.length,wait:macroWait(current),
  verificationMs:Math.round(performance.now()-verificationStarted),budgetExhausted:performance.now()>=verificationDeadline,
  verifier:'priority-budget-pareto-proof-v117'
 };
 return current;
}

function fastStrategySkillSets(s){
 // V100 unified fast engine. Strategies are stable functional roles, never recipe/stat-specific.
 const enabled=id=>s.enabledSkills.has(id)&&s.lv>=A[id].lv&&(id!=='trainedEye'||s.eye);
 const productionIds=[
  'wasteNot2','veneration','greatStrides','innovation','byregot','muscleMemory',
  'groundwork','preparatoryTouch','delicateSynthesis','refinedTouch','perfectMend','trainedPerfection'
 ];
 const resourceIds=[
  'mastersMend','wasteNot','wasteNot2','veneration','greatStrides','innovation','byregot',
  'muscleMemory','reflect','groundwork','preparatoryTouch','prudentSynthesis','carefulSynthesis',
  'manipulation','delicateSynthesis','refinedTouch','perfectMend','trainedPerfection'
 ];
 if(s.cosmicAction==='steady'){productionIds.push('rapidSynthesis');resourceIds.push('rapidSynthesis')}
 const make=ids=>new Set(ids.filter(enabled));
 return[
  {name:'production',enabledSkills:make(productionIds),plans:[{beamWidth:2000,stateLimit:45000},{beamWidth:4000,stateLimit:70000}]},
  {name:'resource',enabledSkills:make(resourceIds),plans:[{beamWidth:1500,stateLimit:42000}]}
 ];
}
async function fastCandidateSearch(s,onProgress=null){
 const progress=msg=>{if(typeof onProgress==='function')onProgress(msg)};
 progress('最大品質で完成できる組み合わせを探しています');
 const primary=await search(s,{beamWidth:7000,timeLimit:30000,stateLimit:110000,maxDepth:searchMaxDepth(s)}),primaryReport=lastSearchReport;
 let best=primary?(optimizeExactCandidate(primary,s)||primary):null;
 // Every candidate goes through the same deterministic local improver before comparison.
 if(best)best=optimizeNeighborhoodCandidate(best,s,1);
 const miracleOffset=s.cosmicAction==='miracle'?1:0,depthOf=x=>Math.max(1,x.log.length-miracleOffset);
 progress('役割別に候補を整理して、より短い組み合わせを比較しています');
 // V109 correctness-first portfolio: do not suppress the wider production
 // search merely because a cheaper role search improved the current candidate.
 // Beam search is non-monotonic, so an improvement from Beam-2000/resource does
 // not prove Beam-4000 cannot improve again. Run all role plans and compare them
 // under the same public objective; the independent verifier remains separate.
 for(const strategy of fastStrategySkillSets(s)){
  if(!strategy.enabledSkills.size)continue;
  const t={...s,enabledSkills:strategy.enabledSkills};
  for(const plan of strategy.plans){
   const x=await search(t,{...plan,timeLimit:30000,maxDepth:best?depthOf(best):searchMaxDepth(s),beamMode:'bestEffort'});
   if(!x)continue;
   let y=optimizeExactCandidate(x,s);if(!y)continue;
   y=optimizeNeighborhoodCandidate(y,s,1);
   if(!best||betterCompletedCandidate(y,best))best=y;
  }
 }
 // V107: the former full-skill Beam-4000 re-check duplicated the independent proof engine
 // and never improved the maintained regression set while costing several seconds per run.
 // Keep the primary full-skill search plus the two role strategies, then hand the candidate
 // directly to the independent verifier. This removes latency without weakening proof claims.
 if(!best)return{best:null,report:primaryReport};
 progress('候補の並び替え・置換で、さらに短縮できないか確認しています');
 best=optimizeNeighborhoodCandidate(best,s,2);
 return{best,report:primaryReport};
}
async function optimalityVerifier(s,best,onProgress=null){
 // Independent engine: it never supplies the initial route. It only tries to disprove the
 // fast candidate by finding a shorter route or a lower-wait route at the same depth.
 return hybridVerifyCandidate(s,best,onProgress);
}
async function searchOptimizedExact(s,onProgress=null){
 lastHybridVerificationReport=null;
 const fast=await fastCandidateSearch(s,onProgress);
 if(!fast.best){lastSearchReport=fast.report;return null}
 const best=await optimalityVerifier(s,fast.best,onProgress);
 lastSearchReport=fast.report;
 return best;
}

async function findBestCompletedRoute(s){
 // 最大品質未達時は単一の巨大Beamに依存しない。Beam幅による非単調性を避けるため
 // 複数幅の品質・工数バランス探索を走らせ、完成候補を共通の公開順位で比較する。
 // 各レーンの候補は「比較する前」にprune/再シミュレーションし、
 // raw手数が短いだけの候補が、実際にはより短くできる別候補を隠さないようにする。
 const plans=[
   {beamWidth:1000,timeLimit:7000},
   {beamWidth:3500,timeLimit:12000}
 ];
 let best=null,bestReport=null,bestExact=null,bestExactReport=null;
 const consider=(x,report,exact)=>{
   if(!x)return;
   if(exact){
     const y=optimizeExactCandidate(x,s);
     if(y&&betterCompletedCandidate(y,bestExact)){bestExact=y;bestExactReport=report}
   }else{
     const y=optimizeCompletedCandidate(x,s);
     if(y&&betterCompletedCandidate(y,best)){best=y;bestReport=report}
   }
 };
 for(const plan of plans){
   const x=await search(s,{...plan,beamMode:'bestEffort',maxDepth:searchMaxDepth(s)}),report=lastSearchReport;
   if(x)consider(x,report,true);
   consider(report?.completedBest||null,report,false);
 }
 // 「何もしない/コンボ準備だけ」の純テンポアクションが有効な場合、追加候補がBeamを
 // 圧迫して結果を悪化させないよう、その種のアクションを外した安全レーンも確認する。
 // 見つかった経路は元の有効スキル集合でもそのまま実行可能なので、結果だけを比較できる。
 const tempoIds=[...s.enabledSkills].filter(id=>{const a=A[id];return a&&!a.p&&!a.q&&!a.e&&!a.first&&!a.once&&a.d===0&&a.cp>=0});
 for(const id of tempoIds){
   const enabledSkills=new Set(s.enabledSkills);enabledSkills.delete(id);
   const t={...s,enabledSkills};
   const x=await search(t,{beamWidth:1800,timeLimit:7000,beamMode:'bestEffort',maxDepth:searchMaxDepth(t)}),report=lastSearchReport;
   if(x)consider(x,report,true);
   consider(report?.completedBest||null,report,false);
 }
 // 最大品質候補が1本でも見つかった場合は、品質未達候補より必ず優先。
 // 複数レーンで最大品質が見つかった場合も、手数→waitの公開目的で比較してから返す。
 if(bestExact)return{x:bestExact,exact:true,report:bestExactReport};
 if(!best)return null;
 return{x:best,exact:false,report:bestReport};
}
async function diagnoseFailure(s,report){
 const notes=[],r=report||{},recommend=[];
 const pReach=Math.floor(r.maxP||0),bestCompletedQ=Math.floor((r.completedBest&&r.completedBest.q)||0),qReach=Math.floor(r.maxQ||0);
 if(r.completedBest&&bestCompletedQ<s.target){
   notes.push(`<strong>品質不足：</strong>完成できた候補の最高品質は ${bestCompletedQ}/${s.target}（品質 ${s.target-bestCompletedQ} 不足）です。`);
 }else if(pReach<s.diff){
   notes.push(`<strong>工数不足：</strong>探索中の最大工数は ${pReach}/${s.diff}（工数 ${s.diff-pReach} 不足）です。`);
 }else if(qReach<s.target){
   notes.push(`<strong>品質不足：</strong>探索中の最大品質は ${qReach}/${s.target}（品質 ${s.target-qReach} 不足）です。`);
 }else{
   notes.push('<strong>工数・品質の単純な到達差だけでは原因を確定できません。</strong> CP・耐久・30アクション上限・スキル構成を含めて成立条件を確認します。');
 }

 // 現実的な範囲だけで「その数値で実際にマクロが成立した」条件を探す。
 const cpSteps=[s.cp+25,s.cp+50,s.cp+75,s.cp+100,s.cp+150,s.cp+200,s.cp+300,s.cp+450];
 const craftSteps=[s.craft+100,s.craft+250,s.craft+500,s.craft+750,s.craft+1000,s.craft+1500,s.craft+2200,s.craft+3000];
 const controlSteps=[s.control+100,s.control+250,s.control+500,s.control+750,s.control+1000,s.control+1500,s.control+2200,s.control+3000];

 // 主症状に近い項目から調査し、無駄な探索を減らす。
 let craftReq=null,controlReq=null,cpReq=null;
 if(pReach<s.diff)craftReq=await findRequirement(s,'craft',craftSteps);
 if((bestCompletedQ&&bestCompletedQ<s.target)||qReach<s.target)controlReq=await findRequirement(s,'control',controlSteps);
 cpReq=await findRequirement(s,'cp',cpSteps);
 // 上で未調査だったものも、原因が複合の可能性があるため短く確認。
 if(!craftReq&&pReach>=s.diff)craftReq=await findRequirement(s,'craft',craftSteps.slice(0,6));
 if(!controlReq&&bestCompletedQ>=s.target&&qReach>=s.target)controlReq=await findRequirement(s,'control',controlSteps.slice(0,6));

 if(craftReq)recommend.push(`<strong>作業精度 ${craftReq.required} 以上</strong>（現在 ${s.craft} / <strong>+${craftReq.shortage}</strong>）で成立を確認`);
 if(controlReq)recommend.push(`<strong>加工精度 ${controlReq.required} 以上</strong>（現在 ${s.control} / <strong>+${controlReq.shortage}</strong>）で成立を確認`);
 if(cpReq)recommend.push(`<strong>CP ${cpReq.required} 以上</strong>（現在 ${s.cp} / <strong>+${cpReq.shortage}</strong>）で成立を確認`);

 if(recommend.length){
   recommend.sort((a,b)=>{const na=+(a.match(/\+(\d+)/)||[0,999999])[1],nb=+(b.match(/\+(\d+)/)||[0,999999])[1];return na-nb});
   notes.push(`<strong>単独で改善する場合の成立目安：</strong><br>${recommend.map((v,i)=>`${i+1}. ${v}`).join('<br>')}<br><span class="skill-note">ここに表示するのは、実際に再探索して目標工数・目標品質の両方を満たすマクロが見つかった数値だけです。単純比例で算出した推定値は表示しません。</span>`);
 }else{
   const combo=await findCombinedRequirement(s);
   if(combo){
     notes.push(`<strong>複数ステータスの同時改善が必要な可能性が高いです。</strong><br>成立を確認できた例：<br>・作業精度 ${combo.requiredCraft}（+${combo.craft}）<br>・加工精度 ${combo.requiredControl}（+${combo.control}）<br>・CP ${combo.requiredCp}（+${combo.cp}）<br><span class="skill-note">この組み合わせは最小値の保証ではありませんが、実際にマクロ成立を確認した具体例です。</span>`);
   }else{
     notes.push('<strong>ステータス単独の不足量は確定できませんでした。</strong><br>作業精度 +3000、加工精度 +3000、CP +450 まで単独改善を試しても、この短時間探索では成立を確認できませんでした。スキル設定・耐久・30アクション上限、または複数ステータスの組み合わせが主因の可能性があります。');
   }
 }

 const disabled=Object.keys(A).filter(id=>id!=='contentAction2'&&A[id].lv<=s.lv&&!s.enabledSkills.has(id));
 if(disabled.length){
   const all={...s,enabledSkills:new Set(Object.keys(A).filter(id=>id!=='contentAction2'&&A[id].lv<=s.lv))};
   const x=await search(all,{beamWidth:300,timeLimit:650});
   if(x)notes.push(`<strong>スキル設定：</strong>現在無効のスキルを有効にすると、現在ステータスのままで成立するマクロを確認しました。無効中：${disabled.slice(0,8).map(id=>A[id].n).join('、')}${disabled.length>8?' ほか':''}`)
 }
 if(r.timedOut)notes.push('<span class="skill-note">通常探索は時間上限で打ち切られました。診断値は別の短時間再探索で成立確認したものです。</span>');
 return `<div class="diagnosis"><strong>条件を満たすマクロを生成できませんでした。</strong><br>${notes.join('<br>')}</div>`
}
async function solveMacroRoute(s,{onProgress,paintProgress,isCurrent}){
 await paintProgress('最大品質で完成できる組み合わせを探しています');
 if(!isCurrent())return{kind:'stale'};
 let x=await searchOptimizedExact(s,onProgress);
 if(!isCurrent())return{kind:'stale'};
 const primaryReport=lastSearchReport;
 if(!x){
   await paintProgress('最大品質が難しいため、完成できる中で最も品質の高いマクロを探しています');
   if(!isCurrent())return{kind:'stale'};
   const best=await findBestCompletedRoute(s);
   if(!isCurrent())return{kind:'stale'};
   if(best&&!best.exact&&best.x?.done&&best.x.q<s.target)return{kind:'partial',x:best.x,best};
   if(!best?.exact)return{kind:'none',primaryReport};
   x=await optimalityVerifier(s,best.x,onProgress);
   if(!isCurrent())return{kind:'stale'};
 }
 await paintProgress('見つかったマクロを最終確認しています','工数・品質・CP・耐久をもう一度計算して、安全に完成できるか確認しています。');
 if(!isCurrent())return{kind:'stale'};
 const optimized=normalizeBuffOrder(prune(x.log,s),s);x=simulate(optimized,s);
 if(!isGoal(x,s)||x.p<s.diff)return{kind:'invalid'};
 return{kind:'exact',x};
}

async function solve(s,callbacks,inspect){
 lastHybridVerificationReport=null;
 const result=await solveMacroRoute(s,callbacks);
 if(result.kind==='none'&&!inspect&&!(result.primaryReport?.timedOut&&result.primaryReport?.incompleteDepth)){
  callbacks.onProgress('条件を満たせない原因を確認しています');
  result.diagnosis=await diagnoseFailure(s,result.primaryReport);
 }
 return {result,verification:lastHybridVerificationReport};
}
return {solve};
})();
