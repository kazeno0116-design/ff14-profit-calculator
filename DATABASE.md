# データ
item-index.json の列はID、日本語名、分類、IL、装備Lv。reward-index.json のdropsはアイテムIDからdutiesの添字を引く。公式DBのハッシュはlodestone-item-id.txtのID番目の行を使う。重複名は統合しない。自動更新の範囲はAGENTS.mdを参照。

assets/data/dungeons.jsのFF14Catalogを戦闘一覧と時間指定採集の共通ソースとする。ID画面ではDUNGEON_DATAが同一オブジェクトを参照する。PortalDB.loadはページ内のJSON読み込みを共有し、失敗時は再試行できる。報酬と開放条件の更新元は異なるため、掲載名の変更時には両方の照合を行う。

scripts/build_recipes.pyは日本語RecipeとRecipeLevelTableを照合する。recipes.jsonのキーはレシピID、値は完成品ID、製作クラス番号、完成数、Lv、星、工数、品質、耐久、高難度フラグ、可変Lv上限、素材IDと数量の交互配列。固定値は基準値×補正率を100で割り小数部を切り捨てる。名前は共通アイテム索引から取得する。引数にCSVのあるフォルダを指定するとローカル検証できる。

WKSMissionRecipe の Recipe[0]〜Recipe[4] にあるレシピIDと突き合わせ、素材配列の後ろに対象フラグ（0 または 1）と、内部テーブルID・工数除数・品質除数・工数補正率・品質補正率の配列を追加する。未使用の空行は収録しない。既存の対応が消えた場合は自動更新を止めて確認する。ローカル再生成には同じ版の Recipe.csv、RecipeLevelTable.csv、WKSMissionRecipe.csv を用意する。素材の逆引きは完成品を共有する別の製作方法を含めず、各素材から直接レシピIDを引く。

同じ名前でアイテムIDが異なる製作物は、アイテムIDとレシピごとの条件で選択する。魚検索は名前・エリア・釣り場・レベル・説明がすべて同じ場合のみ結果を集約する。ホームでは同じ魚の個別IDを詳細欄から開ける。元データは削除しない。
