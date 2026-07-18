import React from "react";

function StatusBar({ row, col, text }) {
  const safeText = text || "";
  const lines = safeText.split("\n");
  const lineCount = lines.length;
  const charCount = safeText.length;
  const wordCount = safeText.trim() === "" ? 0 : safeText.trim().split(/\s+/).length;

  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <div className="status-item">
          <span className="status-icon">📍</span>
          <span>Ln <span className="status-accent">{row + 1}</span>, Col <span className="status-accent">{col + 1}</span></span>
        </div>
        <div className="status-item">
          <span className="status-icon">📄</span>
          <span>{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
        </div>
        <div className="status-item">
          <span className="status-icon">📝</span>
          <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
        </div>
        <div className="status-item">
          <span className="status-icon">🔤</span>
          <span>{charCount} chars</span>
        </div>
      </div>
      <div className="status-bar-right">
        <div className="status-item">
          <span>UTF-8</span>
        </div>
        <div className="status-item">
          <span style={{ color: 'var(--green)' }}>● Connected</span>
        </div>
      </div>
    </div>
  );
}

export default StatusBar;
