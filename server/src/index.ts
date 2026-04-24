import http from 'http';
import { WebSocketServer } from 'ws';
import ShareDB from 'sharedb';
import richText from 'rich-text';
import WebSocketJSONStream from '@teamwork/websocket-json-stream';

ShareDB.types.register(richText.type);

const backend = new ShareDB();
const server = http.createServer();
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  const stream = new WebSocketJSONStream(ws);
  backend.listen(stream);
});

const PORT = process.env.PORT ?? 3001;
server.listen(Number(PORT), () => {
  console.log(`ShareDB server listening on port ${PORT}`);
});
