# 技術設計

## 現行構成
HTML/CSS/JavaScript 単体の index.html。外部依存・ビルド不要。GitHub Pages、manifest.webmanifest、sw.js、icon.svg、.nojekyll。
公開版 main は v0.3。develop/v0.4 は同構成を拡張した開発版。

## 保存
localStorage のキー life-os-v1。JSON の version は 1。
主要プロパティ: active (有効モジュールID)、widgets (ホーム表示順)、data (モジュールID別の記録配列)、budget、theme、custom (独自モジュール定義)。
レコードは id と name を持ち、モジュール固有の値を追加する。金額や数量は入力時に数値化される項目がある。
v0.4 は ui4 に mode、overrides、library、pinned、hidden、order、favorites、setupDone を追加する。独自項目IDは x_ で始まる。スキーマversionは据え置きで、旧データへの初期値補完を行う。互換性はまだ十分に検証されていない。

## 目標構成（未実装）
モジュール登録、項目定義、記録、フォーム設定、ビュー設定、集計、連携処理、保存アダプタを分離する。
TypeScript、コンポーネント分割、IndexedDBへの移行を候補とし、全面移行は決定していない。画像導入前に容量とバックアップ方式を設計する。
移行時は既存保存を保持し、変換結果を検証してから切り替える。失敗時の復旧経路を用意する。

## PWA
HTTPSでService Workerを登録。キャッシュは現行 sw.js の実装に依存する。リリース時に更新・オフライン起動を確認し、古いキャッシュによる混在を防ぐ。
OSのホーム画面ウィジェットはPWAだけでは実現できない。将来のネイティブ化では共有データ、ディープリンク、アクション、プライバシーを設計する。iOS WidgetKit等の導入は未決定。

## セキュリティ
外部APIやアカウントなし。ユーザー入力はHTML生成時に適切にエスケープする。復元データの構造、ID、型、設定値を検証する。公開リポジトリに実データを置かない。
localStorageは暗号化された保管庫ではなく、同一オリジンのコードからアクセス可能。機密性の高いデータの唯一の保管先にしない。
