const raidData={"大迷宮バハムート":{"era":"新生","lv":"Lv50","desc":"旧世代8人レイド。","items":["大迷宮バハムート：邂逅編1","大迷宮バハムート：邂逅編2","大迷宮バハムート：邂逅編3","大迷宮バハムート：邂逅編4","大迷宮バハムート：邂逅編5","大迷宮バハムート：侵攻編1","大迷宮バハムート：侵攻編2","大迷宮バハムート：侵攻編3","大迷宮バハムート：侵攻編4","大迷宮バハムート：真成編1","大迷宮バハムート：真成編2","大迷宮バハムート：真成編3","大迷宮バハムート：真成編4"]},"機工城アレキサンダー":{"era":"蒼天","lv":"Lv60","desc":"各編4層。","items":["機工城アレキサンダー：起動編1","機工城アレキサンダー：起動編2","機工城アレキサンダー：起動編3","機工城アレキサンダー：起動編4","機工城アレキサンダー：律動編1","機工城アレキサンダー：律動編2","機工城アレキサンダー：律動編3","機工城アレキサンダー：律動編4","機工城アレキサンダー：天動編1","機工城アレキサンダー：天動編2","機工城アレキサンダー：天動編3","機工城アレキサンダー：天動編4"]},"次元の狭間オメガ":{"era":"紅蓮","lv":"Lv70","desc":"各編4層。","items":["次元の狭間オメガ：デルタ編1","次元の狭間オメガ：デルタ編2","次元の狭間オメガ：デルタ編3","次元の狭間オメガ：デルタ編4","次元の狭間オメガ：シグマ編1","次元の狭間オメガ：シグマ編2","次元の狭間オメガ：シグマ編3","次元の狭間オメガ：シグマ編4","次元の狭間オメガ：アルファ編1","次元の狭間オメガ：アルファ編2","次元の狭間オメガ：アルファ編3","次元の狭間オメガ：アルファ編4"]},"希望の園エデン":{"era":"漆黒","lv":"Lv80","desc":"各編4層。","items":["希望の園エデン：覚醒編1","希望の園エデン：覚醒編2","希望の園エデン：覚醒編3","希望の園エデン：覚醒編4","希望の園エデン：共鳴編1","希望の園エデン：共鳴編2","希望の園エデン：共鳴編3","希望の園エデン：共鳴編4","希望の園エデン：再生編1","希望の園エデン：再生編2","希望の園エデン：再生編3","希望の園エデン：再生編4"]},"万魔殿パンデモニウム":{"era":"暁月","lv":"Lv90","desc":"各編4層。","items":["万魔殿パンデモニウム：辺獄編1","万魔殿パンデモニウム：辺獄編2","万魔殿パンデモニウム：辺獄編3","万魔殿パンデモニウム：辺獄編4","万魔殿パンデモニウム：煉獄編1","万魔殿パンデモニウム：煉獄編2","万魔殿パンデモニウム：煉獄編3","万魔殿パンデモニウム：煉獄編4","万魔殿パンデモニウム：天獄編1","万魔殿パンデモニウム：天獄編2","万魔殿パンデモニウム：天獄編3","万魔殿パンデモニウム：天獄編4"]},"至天の座アルカディア":{"era":"黄金","lv":"Lv100","desc":"各階級4試合。","items":["至天の座アルカディア：ライトヘビー級1","至天の座アルカディア：ライトヘビー級2","至天の座アルカディア：ライトヘビー級3","至天の座アルカディア：ライトヘビー級4","至天の座アルカディア：クルーザー級1","至天の座アルカディア：クルーザー級2","至天の座アルカディア：クルーザー級3","至天の座アルカディア：クルーザー級4","至天の座アルカディア：ヘビー級1","至天の座アルカディア：ヘビー級2","至天の座アルカディア：ヘビー級3","至天の座アルカディア：ヘビー級4"]}};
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
