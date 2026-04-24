import { useState } from 'react';
import Editor from './Editor';
import './App.css';

function randomName() {
  const adjectives = ['Swift', 'Bright', 'Cool', 'Bold', 'Calm'];
  const nouns = ['Panda', 'Falcon', 'Tiger', 'Otter', 'Fox'];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}`;
}

export default function App() {
  const [nameInput, setNameInput] = useState(randomName);
  const [roomInput, setRoomInput] = useState('room-1');
  const [session, setSession] = useState<{ name: string; room: string } | null>(null);

  const join = () => {
    const name = nameInput.trim() || randomName();
    const room = roomInput.trim() || 'room-1';
    setSession({ name, room });
  };

  const leave = () => setSession(null);

  if (!session) {
    return (
      <div className="app lobby">
        <h1>Collab Editor POC</h1>
        <p>Enter a name and room to start collaborating. Anyone who joins the same room shares the same document.</p>
        <div className="lobby-form">
          <label>
            Your name
            <input
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && join()}
              placeholder="e.g. SwiftPanda"
            />
          </label>
          <label>
            Room
            <input
              value={roomInput}
              onChange={e => setRoomInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && join()}
              placeholder="e.g. room-1"
            />
          </label>
          <button onClick={join}>Join</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="toolbar-bar">
        <span className="session-info">
          <strong>{session.name}</strong> in room <strong>{session.room}</strong>
        </span>
        <button className="leave-btn" onClick={leave}>Leave</button>
      </div>
      <Editor docId={session.room} userName={session.name} />
    </div>
  );
}
