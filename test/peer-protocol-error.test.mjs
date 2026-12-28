import { connect } from 'node:net';
import { expect, it } from 'vite-plus/test';
import { Server, ServerEvent } from '../src/index';

/**
 * Opens a WebSocket by hand, then sends a Close frame the way Minecraft does when it rejects
 * the handshake response: the status code is byte-swapped (0xEA03 instead of 0x03EA = 1002).
 */
function connectAndSendInvalidClose(port) {
  return new Promise((resolve, reject) => {
    const socket = connect(port, '127.0.0.1', () => {
      socket.write([
        'GET / HTTP/1.1',
        'Upgrade: websocket',
        'Connection: Upgrade',
        'Host: 127.0.0.1',
        'Sec-WebSocket-Version: 13',
        'Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==',
        '', '',
      ].join('\r\n'));
    });
    socket.once('data', () => {
      socket.write(Buffer.from([0x88, 0x82, 0, 0, 0, 0, 0xea, 0x03]));
    });
    socket.on('close', resolve);
    socket.on('error', reject);
  });
}

it('survives a peer that sends an invalid close frame during the key exchange', async () => {
  const server = new Server({ port: 0 });
  let worldAdded = false;
  server.on(ServerEvent.WorldAdd, () => {
    worldAdded = true;
  });

  try {
    await new Promise((resolve) => server.on(ServerEvent.Open, resolve));
    const { port } = server.network.wss.address();

    const handled = new Promise((resolve) => {
      const onConnection = server.network.onConnection.bind(server.network);
      server.network.wss.removeAllListeners('connection');
      server.network.wss.on('connection', (ws, request) => {
        resolve(onConnection(ws, request));
      });
    });

    await connectAndSendInvalidClose(port);
    await expect(handled).resolves.toBeUndefined();

    expect(worldAdded).toBe(false);
    expect(server.network.connections.size).toBe(0);
    expect(server.worlds.size).toBe(0);
  } finally {
    server.network.stop();
  }
});
