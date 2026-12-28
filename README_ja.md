[English](./README.md) | **日本語** | [简体中文](./README_zh-CN.md)

# SocketBE
Minecraft統合版のWebSocketプロトコルと通信するためのライブラリです。

<img src="./docs/image.png" alt="image" width="80%"/>

## 主な機能
- Minecraftから送信されるイベントの型安全なハンドリング
- コマンドの実行とそのレスポンスの受け取り
- 複数クライアントとの接続
- World, Player, Scoreboard等の操作を抽象化した簡単なAPI
- 暗号化された接続のサポート

## インストール:
Node.js v18以上が必要です。
```bash
npm i socket-be
```
```bash
pnpm add socket-be
```
```bash
bun add socket-be
```

## マイクラとの接続方法
接続には `/wsserver` または `/connect` コマンドを使用します。

**コマンドの構文**: `/wsserver <アドレス>:<ポート>`

**例**: `/wsserver localhost:8000`

繋がらない時はファイアウォールの設定も確認してみてください。

### 既知の問題: Cloudflare Tunnel 経由では接続できません
Cloudflare Tunnel など、Cloudflare の HTTP プロキシを通して公開したサーバーには、Minecraft から接続できません（`サーバーに接続できませんでした` と表示されます）。

Minecraft は WebSocket の接続応答に `Connection: Upgrade` を要求し、大文字小文字まで一致しないと切断します。Cloudflare はこのヘッダーを `Connection: upgrade` に書き換えて返すため、必ず失敗します。Cloudflare 側の設定（Transform Rules、Workers）でも変更できません。また、Minecraft は `wss://` に対応していません。

サーバーを外部に公開する場合は、TCP をそのまま転送する方法を使ってください。

- ポート開放
- TCP トンネル（例: `ngrok tcp 8000`）
- VPN（Tailscale など）

Minecraft 1.26.71（Windows）および iOS 版と、cloudflared 2026.11.2 で確認しています。

## 使用例
```js
import { Server, ServerEvent } from 'socket-be';

const server = new Server({ port: 8000 });

server.on(ServerEvent.Open, () => {
  console.log('Server started');
});

// 受け取ったチャットメッセージをコンソールに出力し、同じ内容をマイクラに送り返す
server.on(ServerEvent.PlayerChat, async (ev) => {
  const { sender, message, world } = ev;

  console.log(`<${sender.name}> ${message}`);

  await world.sendMessage(`You said: ${message}`);
});
```

```js
// プレイヤーの参加退出ログを出力
server.on(ServerEvent.PlayerJoin, (ev) => {
  console.log(`${ev.player.name} joined the game`);
});

server.on(ServerEvent.PlayerLeave, (ev) => {
  console.log(`${ev.player.name} left the game`);
});
```

```js
// コマンドの実行
server.on(ServerEvent.PlayerChat, async (ev) => {
  const { message, world } = ev;

  if (message === '!diamond') {
    await world.runCommand('give @a diamond');
  }
});
```

DeepWikiを利用したドキュメントはこちらです: https://deepwiki.com/tutinoko2048/SocketBE

## License
このプロジェクトはMITライセンスの下で公開されています。
