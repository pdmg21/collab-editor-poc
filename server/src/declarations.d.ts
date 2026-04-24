declare module 'rich-text' {
  import type ShareDB from 'sharedb';
  const pkg: {
    type: ShareDB.OTType & { name: string; uri: string };
    Delta: unknown;
  };
  export = pkg;
}

declare module '@teamwork/websocket-json-stream' {
  import type { WebSocket } from 'ws';
  import { Duplex } from 'stream';
  class WebSocketJSONStream extends Duplex {
    constructor(ws: WebSocket);
  }
  export = WebSocketJSONStream;
}
