/* Curated unlock routes. Each entry links to the Japanese Lodestone source(s). */
window.FF14BattleUnlocks=(()=>{
 const lodestone='https://jp.finalfantasyxiv.com/lodestone/';
 const patch=(version,hash)=>['公式パッチ'+version+'ノート',lodestone+'topics/detail/'+hash];
 const quest=(name,hash)=>['公式クエストDB：'+name,lodestone+'playguide/db/quest/'+hash+'/'];
 const p21=patch('2.1','1450fdfc85e9fddbd81e6d591ca82f8b92ca6f12');
 const duty=(name,hash)=>['公式コンテンツDB：'+name,lodestone+'playguide/db/duty/'+hash+'/'];
 const topic=(label,hash)=>[label,lodestone+'topics/detail/'+hash];
 const p71=patch('7.1','323be12f6a94adb359375e016130e9e1a200e753');
 const p74=patch('7.4','93e0209ee311f3a2ea55d605c2c8b447e9637bad');
 const dawntrailStory=quest('黄金のレガシー','7a0da925036');
 // The original announcements hide some quest titles; the DB links are progress landmarks.
 const patchStory=(version,landmark)=>`パッチ${version}のメインクエストを通常版討滅戦まで進め、該当クエストをコンプリート。（進行の目安：「${landmark}」）`;
 const bard=(prerequisite,sources)=>({
  quest:'極専用の受注クエストなし（異邦の詩人に話しかけ、対象を選ぶ）',
  prerequisite:'ファイター／ソーサラー Lv100。'+prerequisite,
  npc:'異邦の詩人', location:'トライヨラ（X:11.1 Y:14.6）',
  sources
 });
 const data=Object.freeze({
  // Extreme trials: A Realm Reborn and Heavensward.
  '究極幻想 アルテマウェポン破壊作戦':{
   quest:'幻想の英雄叙事詩', prerequisite:'ファイター／ソーサラー Lv50。メインクエスト「究極幻想アルテマウェポン」をコンプリート。',
   npc:'アリス', location:'モードゥナ（X:21.7 Y:8.6）',
   sources:[quest('幻想の英雄叙事詩','8677ef88c2a'), topic('公式パッチ2.1ノート','1450fdfc85e9fddbd81e6d591ca82f8b92ca6f12')]
  },
  '極王モグル・モグXII世討滅戦':{
   quest:'極王モグル・モグXII世', prerequisite:'ファイター／ソーサラー Lv50。メインクエスト「邪なる手引き」をコンプリート。',
   npc:'ウリエンジェ', location:'砂の家（X:6.0 Y:4.9）',
   sources:[quest('極王モグル・モグXII世','b6c37d2d2eb')]
  },
  '極リヴァイアサン討滅戦':{
   quest:'極まりし水神リヴァイアサン', prerequisite:'ファイター／ソーサラー Lv50。メインクエスト「混沌の渦動」をコンプリート。',
   npc:'ウリエンジェ', location:'砂の家（X:6.0 Y:4.9）',
   sources:[quest('極まりし水神リヴァイアサン','78f3e480c22')]
  },
  '極ラムウ討滅戦':{
   quest:'極まりし雷神ラムウ', prerequisite:'ファイター／ソーサラー Lv50。メインクエスト「エオルゼアの守護者」をコンプリート。',
   npc:'スカーレット少牙士', location:'グリダニア：新市街（X:9.9 Y:11.4）',
   sources:[quest('極まりし雷神ラムウ','ee4927b54eb')]
  },
  '極シヴァ討滅戦':{
   quest:'極まりし氷神シヴァ', prerequisite:'ファイター／ソーサラー Lv50。メインクエスト「氷結の幻想」をコンプリート。',
   npc:'ウリエンジェ', location:'砂の家（X:6.0 Y:4.9）',
   sources:[quest('極まりし氷神シヴァ','80ca83bbb9a')]
  },
  '極ビスマルク討滅戦':{
   quest:'極まりし雲神ビスマルク', prerequisite:'ファイター／ソーサラー Lv60。メインクエスト「蒼天のイシュガルド」と「古の神」をコンプリート。',
   npc:'ウヌクアルハイ', location:'石の家（X:6.1 Y:5.2）',
   steps:[
    'メインクエスト「蒼天のイシュガルド」をコンプリートする。',
    'イシュガルド：上層（X:11.7 Y:11.6）のトルスフェルから「古の神」を受注し、コンプリートする。',
    '石の家のウヌクアルハイから「極まりし雲神ビスマルク」を受注する。'
   ],
   sources:[quest('極まりし雲神ビスマルク','5d671001b22'), quest('古の神','4188c7ded61')]
  },
  '極ラーヴァナ討滅戦':{
   quest:'極まりし武神ラーヴァナ', prerequisite:'ファイター／ソーサラー Lv60。メインクエスト「蒼天のイシュガルド」と「古の神」をコンプリート。',
   npc:'ウヌクアルハイ', location:'石の家（X:6.1 Y:5.2）',
   steps:[
    'メインクエスト「蒼天のイシュガルド」をコンプリートする。',
    'イシュガルド：上層（X:11.7 Y:11.6）のトルスフェルから「古の神」を受注し、コンプリートする。',
    '石の家のウヌクアルハイから「極まりし武神ラーヴァナ」を受注する。'
   ],
   sources:[quest('極まりし武神ラーヴァナ','fe1cf47259a'), quest('古の神','4188c7ded61')]
  },
  '蒼天幻想 ナイツ・オブ・ラウンド討滅戦':{
   quest:'蒼天の英雄叙事詩', prerequisite:'ファイター／ソーサラー Lv60。メインクエスト「蒼天のイシュガルド」をコンプリート。',
   npc:'アリス', location:'モードゥナ（X:21.7 Y:8.6）',
   sources:[quest('蒼天の英雄叙事詩','9ee7e2a2804'), topic('公式パッチ3.1ノート','61cdb0420db37fb48aacce8f827525a4c37c7bec')]
  },
  '極ニーズヘッグ征竜戦':{
   quest:'雲廊の英雄叙事詩', prerequisite:'ファイター／ソーサラー Lv60。メインクエスト「最期の咆哮」をコンプリート。',
   npc:'アリス', location:'モードゥナ（X:21.7 Y:8.6）',
   sources:[quest('雲廊の英雄叙事詩','69bd9a55ca3'), topic('公式パッチ3.3ノート','fda0ba14149c5f4aa498485efe9ef3d98d929cef')]
  },
  '極魔神セフィロト討滅戦':{
   quest:'極まりし魔神セフィロト', prerequisite:'ファイター／ソーサラー Lv60。「昏き微睡みの果つる刻」をコンプリート。',
   npc:'ウヌクアルハイ', location:'石の家（X:6.1 Y:5.2）',
   sources:[quest('極まりし魔神セフィロト','40020a8a0b5')]
  },
  '極女神ソフィア討滅戦':{
   quest:'極まりし女神ソフィア', prerequisite:'ファイター／ソーサラー Lv60。「黄金色の災禍」をコンプリート。',
   npc:'ウヌクアルハイ', location:'石の家（X:6.1 Y:5.2）',
   sources:[quest('極まりし女神ソフィア','fb6d1706a94')]
  },
  '極鬼神ズルワーン討滅戦':{
   quest:'極まりし鬼神ズルワーン', prerequisite:'ファイター／ソーサラー Lv60。「永き冥路の果てに」をコンプリート。',
   npc:'ウヌクアルハイ', location:'石の家（X:6.1 Y:5.2）',
   sources:[quest('極まりし鬼神ズルワーン','7be61701434')]
  },
  // Earlier alliance raid series.
  'クリスタルタワー：古代の民の迷宮':{
   quest:'古代の民の迷宮', prerequisite:'ファイター／ソーサラー Lv50。「霊砂と過去を記す者」をコンプリート。',
   npc:'グ・ラハ・ティア', location:'モードゥナ（X:30.4 Y:12.1）',
   steps:[
    'メインクエスト「究極幻想アルテマウェポン」をコンプリートする。',
    'モードゥナ（X:21.8 Y:8.1）の異国風の男から「古代アラグ文明の遺産」を受注する。',
    '「霊砂と未来を造る者」→「霊砂と過去を記す者」の順に進める。',
    '同じモードゥナのグ・ラハ・ティアから「古代の民の迷宮」を受注する。'
   ],
   sources:[quest('古代の民の迷宮','c8031463e5b'), quest('古代アラグ文明の遺産','a2873d209ec'), quest('霊砂と未来を造る者','8291860f8d9'), quest('霊砂と過去を記す者','71f858c9360'), topic('公式：古代の民の迷宮の開放について','ec648ecaaf78746de7b1054aa6186c161d83078a')]
  },
  'クリスタルタワー：シルクスの塔':{
   quest:'シルクスの塔', prerequisite:'ファイター／ソーサラー Lv50。「ノアの調査記録」をコンプリート。',
   npc:'ラムブルース', location:'モードゥナ（X:30.4 Y:12.1）',
   sources:[quest('シルクスの塔','4adf2560fdd')]
  },
  'クリスタルタワー：闇の世界':{
   quest:'闇の世界', prerequisite:'ファイター／ソーサラー Lv50。「シルクスの塔」をコンプリート。',
   npc:'ラムブルース', location:'モードゥナ（X:30.4 Y:12.1）',
   sources:[quest('闇の世界','c95217ea0fd')]
  },
  '魔航船ヴォイドアーク':{
   quest:'魔航船ヴォイドアーク', prerequisite:'ファイター／ソーサラー Lv60。「空賊たち」をコンプリート。',
   npc:'ウタタ', location:'アバラシア雲海（X:25.5 Y:5.2）',
   steps:[
    'メインクエスト「蒼天のイシュガルド」をコンプリートする。',
    'イシュガルド：上層（X:14.1 Y:10.6）の不安げな商人から「空賊たち」を受注し、コンプリートする。',
    'アバラシア雲海のウタタから「魔航船ヴォイドアーク」を受注する。'
   ],
   sources:[quest('魔航船ヴォイドアーク','e1591301403'), quest('空賊たち','c7a49946613')]
  },
  '禁忌都市マハ':{
   quest:'禁忌都市マハ', prerequisite:'ファイター／ソーサラー Lv60。「魔航船ヴォイドアーク」をコンプリート。',
   npc:'スタシア', location:'アバラシア雲海（X:6.2 Y:5.8）',
   sources:[quest('禁忌都市マハ','cabdde01fbe')]
  },
  '影の国ダン・スカー':{
   quest:'影の国ダン・スカー', prerequisite:'ファイター／ソーサラー Lv60。「この空の平和」をコンプリート。',
   npc:'スタシア', location:'アバラシア雲海（X:6.2 Y:5.8）',
   steps:[
    '「禁忌都市マハ」をコンプリートする。',
    'パロック繋留基地（X:7.0 Y:6.9）のレオファードから「この空の平和」を受注し、コンプリートする。',
    'アバラシア雲海のスタシアから「影の国ダン・スカー」を受注する。'
   ],
   sources:[quest('影の国ダン・スカー','8db37428183'), quest('この空の平和','766bb92612a')]
  },
  '失われた都 ラバナスタ':{
   quest:'失われた都ラバナスタ', prerequisite:'ファイター／ソーサラー Lv70。「追われた巡業一座」をコンプリート。',
   npc:'ラムザ・レクセンテール', location:'劇場艇プリマビスタ・ブリッジ（X:5.8 Y:6.0）',
   steps:[
    'メインクエスト「紅蓮のリベレーター」をコンプリートする。',
    'クガネ（X:12.2 Y:12.3）のケイテンから「追われた巡業一座」を受注し、コンプリートする。',
    'プリマビスタ・ブリッジのラムザ・レクセンテールから「失われた都ラバナスタ」を受注する。'
   ],
   sources:[quest('失われた都ラバナスタ','49ef739c2b4'), quest('追われた巡業一座','14847bc8932')]
  },
  '封じられた聖塔 リドルアナ':{
   quest:'封じられた聖塔 リドルアナ', prerequisite:'ファイター／ソーサラー Lv70。「怪奇と幻想の島」をコンプリート。',
   npc:'ジェノミス・レクセンテール', location:'劇場艇プリマビスタ・ブリッジ（X:6.1 Y:5.9）',
   sources:[quest('封じられた聖塔 リドルアナ','e9499b663e4')]
  },
  '楽欲の僧院 オーボンヌ':{
   quest:'楽欲の僧院 オーボンヌ', prerequisite:'ファイター／ソーサラー Lv70。「ゴルモア大密林の古代遺跡」をコンプリート。',
   npc:'ジェノミス・レクセンテール', location:'劇場艇プリマビスタ・大道具部屋（X:5.9 Y:5.9）',
   sources:[quest('楽欲の僧院 オーボンヌ','4b5e7d8e71b')]
  },
  '複製サレタ工場廃墟':{
   quest:'閉ざされた扉の向こう', prerequisite:'ファイター／ソーサラー Lv80。「コメラの村の事件」をコンプリート。',
   npc:'ドワーフ族の親方', location:'コルシア島（X:34.7 Y:18.2）',
   steps:[
    'コルシア島（X:12.9 Y:8.7）の噂好きのドワーフから「コメラの村の噂」を受注する。',
    'メインクエスト「漆黒のヴィランズ」と「コメラの村の噂」をコンプリート後、同NPCから「コメラの村の事件」を受注し、進める。',
    'コルシア島のドワーフ族の親方から「閉ざされた扉の向こう」を受注する。'
   ],
   sources:[quest('閉ざされた扉の向こう','bf797dd3937'), quest('コメラの村の噂','89c95b41c81'), quest('コメラの村の事件','b3e20c46e23'), topic('公式パッチ5.1ノート','a7486d017690dfcb37bd0c4d091c07e24158639f')]
  },
  '人形タチノ軍事基地':{
   quest:'２Ｐとの再会', prerequisite:'ファイター／ソーサラー Lv80。「コメラの村のお祭り」をコンプリート。',
   npc:'アノッグ', location:'機械遺跡の坑道（X:5.9 Y:4.7）',
   steps:[
    '「機械遺跡の調査」から分岐する調査クエストを進め、「調査の過程」をコンプリートする。',
    '「アノッグの急進的な計画」→「コメラの村のお祭り」の順に進める。',
    '機械遺跡の坑道のアノッグから「２Ｐとの再会」を受注する。'
   ],
   sources:[quest('２Ｐとの再会','a0328655d65'), quest('調査の過程','f59f3e86cb3'), quest('コメラの村のお祭り','fb4929adbbe'), topic('公式パッチ5.3ノート','be09de93d501995f197aa688525e6fc2ef9bb246')]
  },
  '希望ノ砲台：「塔」':{
   quest:'顕現する敵', prerequisite:'ファイター／ソーサラー Lv80。「孤独なコノッグ」をコンプリート。',
   npc:'ドワーフ族の親方', location:'人形タチノ軍事基地（X:9.8 Y:14.3）',
   sources:[quest('顕現する敵','bf682344248'), topic('公式パッチ5.5ノート','f427e511207e1629b3e611662cf08321937e7389')]
  },
  // Dawntrail extremes opened by the Wandering Minstrel.
  '極ヴァリガルマンダ討滅戦':bard('メインクエスト「黄金のレガシー」をコンプリート。',[
   duty('極ヴァリガルマンダ討滅戦','ccc7473c187'),p71,dawntrailStory
  ]),
  '極ゾラージャ討滅戦':bard('メインクエスト「黄金のレガシー」をコンプリート。',[
   duty('極ゾラージャ討滅戦','515c012009a'),p71,dawntrailStory
  ]),
  '極エターナルクイーン討滅戦':bard('メインクエスト「黄金のレガシー」をコンプリート。',[p71,dawntrailStory]),
  '極ゼレニア討滅戦':bard(patchStory('7.2','決行'),[
   patch('7.2','272e3ae76b2663ef84b4d5833441597813e29d75'),quest('決行','1444b8e46d7')
  ]),
  '極永遠の闇討滅戦':bard(patchStory('7.3','約束のとき'),[
   patch('7.3','46aaec3b778d1f8382ea83fd5c7bf090c5d79d7d'),p74,quest('約束のとき','6da03abeaf8')
  ]),
  '極グラシャラボラス討滅戦':bard(patchStory('7.4','隣人と手を取り合いて'),[
   p74,quest('隣人と手を取り合いて','ef3999146e1')
  ]),
  '極エヌオー討滅戦':bard(patchStory('7.5','発動'),[
   patch('7.5','072b03a01b057707a9b9b6476c898c9ed3c7c4a4'),quest('発動','4bbacd4f325')
  ]),
  '至天の座アルカディア：ライトヘビー級1':{
   quest:'アルカディアの挑戦者', prerequisite:'ファイター／ソーサラー Lv100。メインクエスト「黄金のレガシー」をコンプリート。',
   npc:'ラングラーハットの男', location:'ソリューション・ナイン（X:19.1 Y:18.8）',
   steps:['「アルカディアの挑戦者」をコンプリートする。','控室（X:6.1 Y:5.9）で「爪研ぐ猫魂」を受注し、進めると1層を開放できる。'],
   sources:[patch('7.01','a82bc67258479464c0faaff9985eebf1397d0140'),quest('アルカディアの挑戦者','68db77ac38f'),quest('爪研ぐ猫魂','42272b0c709')]
  },
  '至天の座アルカディア：クルーザー級1':{
   quest:'魂を蝕む病', prerequisite:'ファイター／ソーサラー Lv100。ライトヘビー級のクロニクルクエスト「次世代魔女」をコンプリート。',
   npc:'ヤーナ', location:'ソリューション・ナイン（X:22.2 Y:16.6）',
   steps:['「魂を蝕む病」をコンプリートする。','控室（X:6.1 Y:5.8）で「パーティー野郎」を受注し、進めると1層を開放できる。'],
   sources:[patch('7.2','272e3ae76b2663ef84b4d5833441597813e29d75'),quest('魂を蝕む病','6ed2a0e4f8d'),quest('パーティー野郎','caeaae5fbf1')]
  },
  '至天の座アルカディア：ヘビー級1':{
   quest:'アルカディアのファンたち', prerequisite:'ファイター／ソーサラー Lv100。クルーザー級のクロニクルクエスト「孤高の狼」をコンプリート。',
   npc:'ヤーナ', location:'ソリューション・ナイン（X:22.2 Y:16.6）',
   steps:['「アルカディアのファンたち」をコンプリートする。','控室（X:6.1 Y:5.8）で「魔性の処刑人」を受注し、進めると1層を開放できる。'],
   sources:[patch('7.4','93e0209ee311f3a2ea55d605c2c8b447e9637bad'),quest('アルカディアのファンたち','e9d8f0057a5'),quest('魔性の処刑人','f53e9f67cb2')]
  },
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
