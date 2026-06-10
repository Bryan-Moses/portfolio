import React, { useEffect, useState } from 'react';
import { terminalLines } from './data';

const PROMPT = 'PS C:\\Endpoint>';

function Terminal() {
  const [pos, setPos] = useState({ line: 0, char: 0 });

  useEffect(() => {
    const current = terminalLines[pos.line];
    if (!current) return undefined;
    const isCmd = current.type === 'cmd';
    const lineDone = pos.char >= current.text.length;
    const delay = lineDone ? (isCmd ? 500 : 160) : isCmd ? 45 : 12;
    const timer = setTimeout(() => {
      if (lineDone) {
        setPos({ line: pos.line + 1, char: 0 });
      } else {
        setPos({ line: pos.line, char: pos.char + (isCmd ? 1 : 3) });
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [pos]);

  const finished = pos.line >= terminalLines.length;

  return (
    <div className="terminal" aria-hidden="true">
      <div className="terminal-bar">
        <span className="terminal-dot dot-red" />
        <span className="terminal-dot dot-yellow" />
        <span className="terminal-dot dot-green" />
        <span className="terminal-title">bryan@endpoint: ~/pwsh</span>
      </div>
      <div className="terminal-body">
        {terminalLines.slice(0, pos.line + 1).map((line, i) => {
          if (!line) return null;
          const text = i === pos.line ? line.text.slice(0, pos.char) : line.text;
          return (
            <div key={i} className={`terminal-line terminal-${line.type}`}>
              {line.type === 'cmd' && <span className="terminal-prompt">{PROMPT} </span>}
              {line.type === 'ok' && <span className="terminal-check">✔ </span>}
              {text}
              {i === pos.line && !finished && <span className="terminal-cursor" />}
            </div>
          );
        })}
        {finished && (
          <div className="terminal-line terminal-cmd">
            <span className="terminal-prompt">{PROMPT} </span>
            <span className="terminal-cursor" />
          </div>
        )}
      </div>
    </div>
  );
}

export default Terminal;
