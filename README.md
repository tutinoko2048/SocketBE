**English** | [日本語](./README_ja.md) | [简体中文](./README_zh-CN.md)

# SocketBE
A powerful websocket library for interacting with the MCBE WebSocket Protocol

<img src="./docs/image.png" alt="image" width="80%"/>

## Features
- Fully typed vanilla event handler
- Command execution + Handling responses
- Multiple connection support
- Various wrapper APIs (World, Player, Scoreboard, etc.)
- Encryption support

## Installation:
Requires Node.js v18 or later.
```bash
npm install socket-be
```
```bash
pnpm add socket-be
```
```bash
bun add socket-be
```

## Connecting from Minecraft:
You can use either the `/wsserver` or `/connect` command to connect to the WebSocket server.

**Command Usage:** `/wsserver <HOST>:<PORT>`

**Example:** `/wsserver localhost:8000`

### Known issue: connecting through Cloudflare Tunnel does not work
Minecraft cannot connect to a server published through Cloudflare Tunnel or any other Cloudflare HTTP proxy.

Minecraft requires the WebSocket handshake response to contain `Connection: Upgrade` and compares the value case-sensitively. Cloudflare rewrites it to `Connection: upgrade`, so the handshake always fails. Cloudflare settings (Transform Rules, Workers) cannot change this header. Minecraft also does not support `wss://`.

To expose your server, use something that forwards raw TCP:

- Port forwarding
- A TCP tunnel (e.g. `ngrok tcp 8000`)
- A VPN (e.g. Tailscale)

Verified with Minecraft 1.26.71 on Windows, Minecraft on iOS, and cloudflared 2026.11.2.

## Usage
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

Also DeepWiki is available at: https://deepwiki.com/tutinoko2048/SocketBE

## License
This project is licensed under the MIT License.
