[English](./README.md) | [日本語](./README_ja.md) | **简体中文**

# SocketBE
一个强大的，与 MCBE Websocket 协议交互的 Websocket 库

<img src="./docs/image.png" alt="image" width="80%"/>

## 功能
- 完全类型化的原版事件处理器
- 执行命令 + 响应处理
- 支持多个连接
- 多种包装 API（世界、玩家、记分版等）
- 支持加密

## 安装:
需要 Node.js 18 或更高版本。
```bash
npm install socket-be
```
```bash
pnpm add socket-be
```
```bash
bun add socket-be
```

## 从 Minecraft 连接：
您可以使用 `/wsserver` 或 `/connect` 命令连接到 WebSocket 服务器。

**命令用法：** `/wsserver <HOST>:<PORT>`

**例如：** `/wsserver localhost:8000`

### 已知问题：无法通过 Cloudflare Tunnel 连接
通过 Cloudflare Tunnel 或其他 Cloudflare HTTP 代理公开的服务器，Minecraft 无法连接。

Minecraft 要求 WebSocket 握手响应中包含 `Connection: Upgrade`，并且区分大小写进行比较。Cloudflare 会将其改写为 `Connection: upgrade`，因此握手必定失败。Cloudflare 的设置（Transform Rules、Workers）也无法修改该标头。此外，Minecraft 不支持 `wss://`。

如需对外公开服务器，请使用直接转发 TCP 的方式：

- 端口转发
- TCP 隧道（例如 `ngrok tcp 8000`）
- VPN（例如 Tailscale）

已在 Windows 版 Minecraft 1.26.71、iOS 版 Minecraft 和 cloudflared 2026.11.2 上验证。

## 示例
```js
import { Server, ServerEvent } from 'socket-be';

const server = new Server({ port: 8000 });

server.on(ServerEvent.Open, () => {
  console.log('Server started');
});

// Outputs received messages to the console and sends them back to Minecraft
server.on(ServerEvent.PlayerChat, async (ev) => {
  const { sender, message, world } = ev;

  console.log(`<${sender.name}> ${message}`);

  await world.sendMessage(`You said: ${message}`);
});
```

```js
// Log player joins and leaves
server.on(ServerEvent.PlayerJoin, (ev) => {
  console.log(`${ev.player.name} joined the game`);
});

server.on(ServerEvent.PlayerLeave, (ev) => {
  console.log(`${ev.player.name} left the game`);
});
```

```js
// Execute a command
server.on(ServerEvent.PlayerChat, async (ev) => {
  const { message, world } = ev;

  if (message === '!diamond') {
    await world.runCommand('give @a diamond');
  }
});
```

亦可查询 DeepWiki：https://deepwiki.com/tutinoko2048/SocketBE

## License
本项目按 MIT 许可证授权。
