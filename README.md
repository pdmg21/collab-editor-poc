# collab-editor-poc

A real-time collaborative rich-text editor proof-of-concept built with [ShareDB](https://github.com/share/sharedb) (Operational Transformation) and [Quill](https://quilljs.com/).

Multiple users can join the same **room** and edit a shared document simultaneously. Changes are merged automatically using OT — no conflicts, no last-write-wins.

## Features

- Real-time collaborative editing via Operational Transformation (ShareDB v5 + rich-text OT type)
- Rich-text formatting: bold, italic, underline, strike, color, lists
- Live cursors — see where other users are typing, labeled with their name
- Rooms — anyone who joins the same room ID shares the same document
- Auto-reconnect on network drop (reconnecting-websocket)

## Architecture

```
collab-editor-poc/
├── server/          # Node.js + TypeScript + ShareDB + WebSocket
└── client/          # React 18 + TypeScript + Vite + Quill
```

**Server** (`server/src/index.ts`): ShareDB backend running over a raw WebSocket server (port 3001). Uses an in-memory store — documents reset on restart.

**Client** (`client/src/Editor.tsx`): React component that opens a ShareDB connection over WebSocket, binds Quill to the shared doc, and uses ShareDB Presence to broadcast/receive cursor positions.

## Prerequisites

- Node.js 18+
- npm 9+

## Setup

```bash
# Install all dependencies (root + server + client)
npm run setup
```

## Running locally

```bash
# Start both server (port 3001) and client (port 3000) together
npm run dev
```

Or run separately:

```bash
# Server only
cd server && npx ts-node src/index.ts

# Client only
cd client && npx vite --port 3000
```

Open [http://localhost:3000](http://localhost:3000) in two or more browser tabs. Enter any name and the same room ID in each tab to collaborate on a shared document.

## How it works

1. Client connects to the ShareDB WebSocket server
2. ShareDB fetches (or creates) the document for the given room ID
3. Local edits are submitted as OT deltas; the server broadcasts them to all other connected clients
4. Each client applies incoming ops to Quill via `updateContents` — guaranteed to converge regardless of order
5. Cursor positions are broadcast using ShareDB Presence and rendered via `quill-cursors`

## Notes

- Documents are in-memory only — all content is lost when the server restarts
- No authentication — rooms are open to anyone with the URL
- This is a POC, not production-ready
