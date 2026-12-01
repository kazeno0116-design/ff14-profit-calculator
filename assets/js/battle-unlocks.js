/* Curated unlock routes. Each entry links to the Japanese Lodestone source(s). */
window.FF14BattleUnlocks=(()=>{
 const lodestone='https://jp.finalfantasyxiv.com/lodestone/';
 const patch=(version,hash)=>['公式パッチ'+version+'ノート',lodestone+'topics/detail/'+hash];
 const quest=(name,hash)=>['公式クエストDB：'+name,lodestone+'playguide/db/quest/'+hash+'/'];
 const p21=patch('2.1','1450fdfc85e9fddbd81e6d591ca82f8b92ca6f12');
 const data=Object.freeze({
  '極ガルーダ討滅戦':{
   quest:'極まりし嵐神ガルーダ', prerequisite:'ファイター／ソーサラー Lv50。「蛮神の極まりし力」をコンプリート。',
   npc:'ボルセル大牙佐', location:'グリダニア：新市街（X:9.7 Y:11.1）',
   steps:[
    '「真なる岩神タイタン」を終え、真タイタン討滅戦をクリアする。',
    '砂の家（X:6.0 Y:4.9）のウリエンジェから「蛮神の極まりし力」を受注して進める。',
    'グリダニア：新市街のボルセル大牙佐から「極まりし嵐神ガルーダ」を受注する。'
   ],
   sources:[quest('極まりし嵐神ガルーダ','3c2355cdb01'),quest('蛮神の極まりし力','05653b4d0b2'),p21]
  },
  '極タイタン討滅戦':{
   quest:'極まりし岩神タイタン', prerequisite:'ファイター／ソーサラー Lv50。「極まりし嵐神ガルーダ」をコンプリート。',
   npc:'ウリエンジェ', location:'砂の家（X:6.0 Y:4.9）',
   sources:[quest('極まりし岩神タイタン','aac88614d57'),p21]
  },
  '極イフリート討滅戦':{
   quest:'極まりし焔神イフリート', prerequisite:'ファイター／ソーサラー Lv50。「極まりし岩神タイタン」をコンプリート。',
   npc:'ウリエンジェ', location:'砂の家（X:6.0 Y:4.9）',
   sources:[quest('極まりし焔神イフリート','41b1438823b'),p21]
  },
  '極護竜アルシュベルド狩猟戦':{
   quest:'極専用の受注クエストなし（NPCに話しかける）',
   prerequisite:'ファイター／ソーサラー Lv100。「白き来訪者」をコンプリート。',
   npc:'異邦の詩人', location:'トライヨラ（X:11.1 Y:14.6）',
   steps:[
    'メインクエスト「黄金のレガシー」をコンプリートする。',
    'トライヨラ（X:13.3 Y:13.1）のモブハント組合員から「白き来訪者」を受注し、コンプリートする。',
    'トライヨラの異邦の詩人に話しかける。'
   ],
   sources:[patch('7.35','b9a065a686da7f371c82365151861aded5ef3ccf'),quest('白き来訪者','d8e2584dc24')]
  },
  '輝ける神域 アグライア':{
   quest:'輝ける神域 アグライア', prerequisite:'ファイター／ソーサラー Lv90。「委員会へのとある依頼」をコンプリート。',
   npc:'グ・ラハ・ティア', location:'オムファロス（X:6.2 Y:6.3）',
   steps:[
    'メインクエスト「姉と弟」をコンプリートする。',
    'オールド・シャーレアン（X:9.1 Y:11.5）の新顔のバルデシオン委員から「委員会へのとある依頼」を受注して進める。',
    'オムファロスのグ・ラハ・ティアから「輝ける神域 アグライア」を受注する。'
   ],
   sources:[quest('輝ける神域 アグライア','24c3eae4faf'),quest('委員会へのとある依頼','8e914168c97'),patch('6.1','b85ab23e734c5f65640c8bea29bc104fa5823a6f')]
  },
  '喜びの神域 エウプロシュネ':{
   quest:'喜びの神域 エウプロシュネ', prerequisite:'ファイター／ソーサラー Lv90。「探検家の素顔」をコンプリート。',
   npc:'デリック', location:'モードゥナ（X:23.9 Y:9.1）',
   sources:[patch('6.3','247e132e8ae819b6e141b55c4d8545dc0cb2517f')]
  },
  '華めく神域 タレイア':{
   quest:'華めく神域 タレイア', prerequisite:'ファイター／ソーサラー Lv90。「十二神の秘密」をコンプリート。',
   npc:'デリック', location:'モードゥナ（X:23.9 Y:9.1）',
   sources:[patch('6.5','0933ecb5ff4cb0d594cde62e26f7311255344435')]
  },
  'ジュノ：ザ・ファーストウォーク':{
   quest:'交わる世界（シリーズの起点）', prerequisite:'ファイター／ソーサラー Lv100。メインクエスト「黄金のレガシー」をコンプリート。',
   npc:'使いのフビゴ族', location:'トライヨラ（X:13.0 Y:11.6）',
   steps:[
    'トライヨラの使いのフビゴ族から「交わる世界」を受注する。',
    'クエスト『すべての起こりは「石」』『異界「ヴァナ・ディール」』の順に進める。'
   ],
   sources:[patch('7.1','323be12f6a94adb359375e016130e9e1a200e753'),quest('すべての起こりは「石」','29871b2c0d5'),quest('異界「ヴァナ・ディール」','df49370c8ad')]
  },
  'サンドリア：ザ・セカンドウォーク':{
   quest:'一万年の夢の残響', prerequisite:'ファイター／ソーサラー Lv100。「ジュノへ」をコンプリート。',
   npc:'伝令役の勇連隊士', location:'トライヨラ（X:16.2 Y:3.9）',
   sources:[patch('7.3','46aaec3b778d1f8382ea83fd5c7bf090c5d79d7d'),quest('ジュノへ','2d9a65bb5af')]
  },
  'ウィンダス：ザ・サードウォーク':{
   quest:'虚ろなる王', prerequisite:'ファイター／ソーサラー Lv100。「世界に在りて君は何を願うのか？」をコンプリート。',
   npc:'伝令役の勇連隊士', location:'トライヨラ（X:16.2 Y:3.9）',
   sources:[patch('7.5','072b03a01b057707a9b9b6476c898c9ed3c7c4a4'),quest('世界に在りて君は何を願うのか？','5cefed560ed')]
  }
 });
 function render(name){
  if(!Object.prototype.hasOwnProperty.call(data,name))return '';
  const entry=data[name],esc=FF14Tools.esc;
  const fields=[['受注クエスト',entry.quest],['前提',entry.prerequisite],['NPC',entry.npc],['場所・座標',entry.location]];
  return `<details class="battle-unlock"><summary>開放条件</summary><div class="battle-unlock-body">
   <dl>${fields.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
   ${entry.steps?`<div class="battle-unlock-label">開放までの流れ</div><ol>${entry.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>`:''}
   <div class="battle-unlock-label">出典（The Lodestone）</div>
   <ul>${entry.sources.map(([label,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join('')}</ul>
  </div></details>`;
 }
 return {render};
})();
