# 月の満ち欠け オンライン対戦版

## ファイル
- `index.html` / `sketch.js`: p5.jsゲーム本体
- `server.js`: WebSocket通信サーバー
- `package.json`: Node.js依存関係

## 公開手順（Render等）
1. このフォルダの4ファイルをGitHubリポジトリに配置します。
2. Renderで **Web Service** を新規作成し、リポジトリを接続します。
3. Build Command: `npm install`
4. Start Command: `npm start`
5. デプロイ後に表示される `https://xxxxx.onrender.com` を確認します。
6. `sketch.js` の先頭付近にある
   `const ONLINE_SERVER_URL = "wss://YOUR-SERVER.onrender.com";`
   を `const ONLINE_SERVER_URL = "wss://xxxxx.onrender.com";` に変更して再デプロイします。
   ※RenderのHTTPSサイトに接続する場合は `wss://` を使います。

## 対戦方法
1. 両プレイヤーが同じ公開ゲームページを開きます。
2. ホストは「オンライン部屋を作成」を押します。
3. 表示された6文字のルームコードを相手に伝えます。
4. 相手はコード欄に入力して「コードで参加」を押します。
5. ホストが盤面を選ぶか、ランダム盤面ボタンを押すと対戦開始です。

## 注意
- ホスト側がゲーム状態と手番を管理し、ゲスト側の操作要求を処理する簡易構成です。
- サーバー再起動でルームは消えます。アカウント・ランキング・永続保存は含みません。
- 本版は動作確認前の初期実装です。公開後、2台のブラウザで接続・手番・再接続をテストしてください。
