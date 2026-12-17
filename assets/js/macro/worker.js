'use strict';
importScripts('core.js?v=profile3','solver.js?v=calc2');
self.onmessage=async ({data:{s,inspect}})=>{
 const progress=message=>self.postMessage({progress:message});
 try{
  const answer=await MacroSolver.solve(s,{onProgress:progress,paintProgress:progress,isCurrent:()=>true},inspect);
  self.postMessage(answer);
 }catch(error){self.postMessage({error:String(error)})}
};
