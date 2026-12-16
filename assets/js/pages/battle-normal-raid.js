const raidData=window.FF14Catalog.normal;
function officialDutyLinks(items){
 return `<div class="highend-grid battle-duty-reward-grid">${items.map(name=>{
  const url=FF14DutyLinks.url(name),unlock=FF14BattleUnlocks.render(name);
  return `<article class="highend-entry${unlock?' has-battle-unlock':''}" data-battle-reward-row><strong>${FF14Tools.esc(name)}</strong><div class="highend-actions">${FF14BattleRewards.button(name,url)}${url?`<a href="${url}" target="_blank" rel="noopener">公式詳細</a>`:''}</div>${unlock}</article>`;
 }).join('')}</div>`;
}
const raidDetail=document.getElementById('raidDetail');
FF14BattleRewards.bind(raidDetail,'normal-raid');
document.querySelectorAll('.raid-series-card').forEach(b=>b.onclick=()=>{
 const x=raidData[b.dataset.name];
 raidDetail.innerHTML=`<div class="lookup-summary"><strong>${FF14Tools.esc(b.dataset.name)}</strong><span>${x.lv}</span></div><p>${x.desc}</p>${officialDutyLinks(x.items)}`;
});

const wishlistRaid=FF14Wishlist.requestedDuty();
if(wishlistRaid){
 const card=[...document.querySelectorAll('.raid-series-card')].find(el=>raidData[el.dataset.name]?.items.includes(wishlistRaid));
 card?.click();
 [...raidDetail.querySelectorAll('.battle-reward-toggle')].find(el=>el.dataset.battleReward===wishlistRaid)?.click();
}
