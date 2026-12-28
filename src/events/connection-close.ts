import { ServerEvent } from '../enums';
import { EventSignal } from './event-signal';
import type { Connection } from '../network';

/**
 * Emitted when a connection that passed {@link ServerEvent.ConnectionOpen} is closed,
 * whether or not it ever became a world. Fires after {@link ServerEvent.WorldRemove}.
 */
export class ConnectionCloseSignal extends EventSignal {
  public static readonly identifier: ServerEvent = ServerEvent.ConnectionClose;

  public readonly connection: Connection;

  /** WebSocket close code. */
  public readonly code: number;

  /** What broke the connection, if it did not close cleanly. */
  public readonly error?: Error;

  public constructor(connection: Connection, code: number, error?: Error) {
    super(connection.network.server);
    this.connection = connection;
    this.code = code;
    this.error = error;
  }
}
