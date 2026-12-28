import { connect } from 'node:net';
import { expect, it } from 'vite-plus/test';
import { Server, ServerEvent } from '../src/index';

// Close frames as a client sends them (masked, with an all-zero mask).
const CLOSE_NORMAL = Buffer.from([0x88, 0x82, 0, 0, 0, 0, 0x03, 0xe8]);
// What Minecraft sends when it rejects the handshake response: 1002 with its bytes swapped.
const CLOSE_BYTE_SWAPPED = Buffer.from([0x88, 0x82, 0, 0, 0, 0, 0xea, 0x03]);

/** Opens a WebSocket by hand, sends one close frame and waits for the socket to end. */
function connectAndClose(port, closeFrame, headers = []) {
  return new Promise((resolve, reject) => {
    const socket = connect(port, '127.0.0.1', () => {
      socket.write([
        'GET / HTTP/1.1',
        'Upgrade: websocket',
        'Connection: Upgrade',
        'Host: 127.0.0.1',
        'Sec-WebSocket-Version: 13',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        ...headers,
        '', '',
      ].join('\r\n'));
    });
    socket.once('data', () => socket.write(closeFrame));
    socket.on('data', () => {});
    socket.on('close', resolve);
    socket.on('error', reject);
  });
}

async function listen(options) {
  const server = new Server({ port: 0, ...options });
  await new Promise((resolve) => server.on(ServerEvent.Open, resolve));
  const seen = [];
  for (const event of [ServerEvent.ConnectionOpen, ServerEvent.WorldAdd, ServerEvent.WorldRemove]) {
    server.on(event, () => seen.push(ServerEvent[event]));
  }
  const closed = new Promise((resolve) => {
    server.on(ServerEvent.ConnectionClose, (signal) => {
      seen.push('ConnectionClose');
      resolve(signal);
    });
  });
  return { server, port: server.network.wss.address().port, seen, closed };
}

it('reports a clean close after WorldRemove', async () => {
  const { server, port, seen, closed } = await listen({ disableEncryption: true });
  try {
    await connectAndClose(port, CLOSE_NORMAL);
    const signal = await closed;

    expect(signal.code).toBe(1000);
    expect(signal.error).toBeUndefined();
    expect(seen).toEqual(['ConnectionOpen', 'WorldAdd', 'WorldRemove', 'ConnectionClose']);
  } finally {
    server.network.stop();
  }
});

it('reports the protocol error of a peer that never became a world', async () => {
  const { server, port, seen, closed } = await listen();
  try {
    await connectAndClose(port, CLOSE_BYTE_SWAPPED);
    const signal = await closed;

    expect(signal.error?.message).toContain('invalid status code 59907');
    expect(seen).toEqual(['ConnectionOpen', 'ConnectionClose']);
    expect(server.network.connections.size).toBe(0);
    expect(server.worlds.size).toBe(0);
  } finally {
    server.network.stop();
  }
});

it('does not report a connection that ConnectionOpen rejected', async () => {
  const { server, port, seen } = await listen();
  server.before(ServerEvent.ConnectionOpen, () => false);
  try {
    await connectAndClose(port, CLOSE_NORMAL);
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(seen).toEqual([]);
  } finally {
    server.network.stop();
  }
});
