# 構成
HTMLを直接公開する。assets/js/portal.js がパンくずとモバイルナビを初期化し、ホーム専用操作は pages/index.js が担当する。URLはプロジェクト配下を基準に解決し、既存の公開パスと保存キーを維持する。

## 共通部品
scripts/layoutのテンプレートとscripts/sync_layout.pyのmenuを編集し、python scripts/sync_layout.pyを実行する。番号順のCSSを結合し、ホームと通常ページで既存の開閉ボタンを使い分ける。生成物のサイドバーやフッターは直接編集しない。
