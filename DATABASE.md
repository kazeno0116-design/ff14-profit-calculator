# データ
item-index.json の列はID、日本語名、分類、IL、装備Lv。reward-index.json のdropsはアイテムIDからdutiesの添字を引く。公式DBのハッシュはlodestone-item-id.txtのID番目の行を使う。重複名は統合しない。自動更新の範囲はAGENTS.mdを参照。

assets/data/dungeons.jsのFF14Catalogを戦闘一覧と時間指定採集の共通ソースとする。旧DUNGEON_DATAは同一オブジェクトを参照する。PortalDB.loadはページ内のJSON読み込みを共有し、失敗時は再試行できる。報酬と開放条件の更新元は異なるため、掲載名の変更時には両方の照合を行う。
