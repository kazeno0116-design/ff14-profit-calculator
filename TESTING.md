# 公開前検証

Python 3.12で `python -m pip install playwright` と `python -m playwright install chromium` を実行する。手元のChromiumを使う場合は環境変数CHROMEに実行ファイルのパスを設定する。

1. リポジトリ直下で `python scripts/sync_layout.py` を実行し、 `python scripts/sync_site_updates.py --check` を実行する。
2. `python scripts/build_reward_index.py` 後に意図しない差分がないことを確認する。
3. `python tests/portal.py` で、公開時と同じサブパスに全HTMLを配信。320・375・1440pxで横幅とリンクを確認し、利益比較、検索、取得済み保存、マクロを操作する。外部通信は遮断する。
4. 開発ブランチとPRではPortal regression testsの成功を確認してから本番へ反映する。mainへの直接更新を制限するには別途GitHub側のブランチ保護が必要。
5. 公開後はPagesの成功と配信ファイルの内容を確認する。iPhoneのSafari、ゲーム内の製作結果、外部リンクの内容は別途実機で確認する。

外部通信を遮断したまま魔導機械修理材とメープル材の計算、買い物の復元、利益計算・マクロへの引き継ぎ、統合検索、探索中止、バックアップの保存・復元と不正ファイルの拒否を確認する。

素材逆引きではギガントードレザーからミラージュプリズムの革細工師だけが出ること、統一規格の金属板で同じジョブの4候補を選び分けられることを確認する。メープル材を3個から5個に変更して再開し、展開段階とチェックの一致を確認する。コスモ通常・高難度★1・対象外と通常の★2を区別する。
