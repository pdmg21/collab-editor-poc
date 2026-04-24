import { useEffect, useRef } from 'react';
import Quill from 'quill';
import QuillCursors from 'quill-cursors';
import 'quill/dist/quill.snow.css';
import ReconnectingWebSocket from 'reconnecting-websocket';
import richText from 'rich-text';
import ShareDB from 'sharedb/lib/client';

Quill.register('modules/cursors', QuillCursors);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(ShareDB as any).types.register(richText.type);

const CURSOR_COLORS = ['#F44336', '#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4', '#E91E63'];
function pickColor(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffffffff;
  return CURSOR_COLORS[Math.abs(hash) % CURSOR_COLORS.length];
}

interface EditorProps {
  docId: string;
  userName: string;
}

export default function Editor({ docId, userName }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    // Stable ID for this session — userName at mount time + random suffix
    const localId = `${userName}-${Math.random().toString(36).slice(2, 6)}`;

    // Fresh child element so cleanup can wipe all of Quill's DOM
    const editorDiv = document.createElement('div');
    container.appendChild(editorDiv);

    const quill = new Quill(editorDiv, {
      theme: 'snow',
      modules: {
        cursors: true,
        toolbar: [
          ['bold', 'italic', 'underline', 'strike'],
          [{ color: [] }, { background: [] }],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['clean'],
        ],
      },
    });

    const socket = new ReconnectingWebSocket('ws://localhost:3001');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const connection = new (ShareDB as any).Connection(socket);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = (connection as any).get('documents', docId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const presence = (connection as any).getDocPresence('documents', docId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const localPresence = presence.create(localId);

    doc.subscribe((err: Error | null) => {
      if (cancelled) return;
      if (err) { console.error('ShareDB subscribe error:', err); return; }

      const bindQuill = () => {
        if (cancelled) return;
        quill.setContents(doc.data);

        // Local edits → ShareDB
        quill.on('text-change', (delta: unknown, _old: unknown, source: string) => {
          if (source !== 'user') return;
          doc.submitOp(delta, { source: quill });
        });

        // Remote ops → Quill
        doc.on('op', (op: unknown, source: unknown) => {
          if (source === quill) return;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          quill.updateContents(op as any);
        });

        // Broadcast local cursor position to peers
        quill.on('selection-change', (range: unknown) => {
          localPresence.submit(range, (submitErr: Error | null) => {
            if (submitErr) console.error('Presence submit error:', submitErr);
          });
        });

        // Subscribe and render remote cursors
        presence.subscribe((subErr: Error | null) => {
          if (subErr) console.error('Presence subscribe error:', subErr);
        });

        presence.on('receive', (id: string, range: { index: number; length: number } | null) => {
          if (cancelled) return;
          const cursors = quill.getModule('cursors') as InstanceType<typeof QuillCursors>;
          if (!range) {
            cursors.removeCursor(id);
            return;
          }
          // Label is the userName portion before the random suffix
          const label = id.split('-').slice(0, -1).join('-') || id;
          if (!cursors.cursors().find((c: { id: string }) => c.id === id)) {
            cursors.createCursor(id, label, pickColor(id));
          }
          cursors.moveCursor(id, range);
        });
      };

      if (!doc.type) {
        doc.create([], richText.type.name, (createErr: Error | null) => {
          if (cancelled) return;
          if (createErr) { console.error('ShareDB create error:', createErr); return; }
          bindQuill();
        });
      } else {
        bindQuill();
      }
    });

    return () => {
      cancelled = true;
      localPresence.destroy();
      presence.destroy();
      container.innerHTML = '';
      doc.destroy();
      connection.close();
    };
  }, [docId]); // userName captured at mount — intentionally excluded to avoid reconnect on every keystroke

  return <div className="editor-container" ref={containerRef} />;
}
