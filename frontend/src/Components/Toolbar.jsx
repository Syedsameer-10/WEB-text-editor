import React from "react";

function Toolbar({ undo, redo, copy, paste, onToggleSearch, onToggleShortcuts }) {
  return (
    <div className="toolbar">
      <div className="toolbar-title">
        <span className="logo-icon">✦</span>
        <span>CodeEdit</span>
      </div>

      <div className="toolbar-group">
        <button onClick={undo} title="Undo (Ctrl+Z)">
          <span className="btn-icon">↩</span>
          <span>Undo</span>
          <span className="shortcut-hint">⌃Z</span>
        </button>
        <button onClick={redo} title="Redo (Ctrl+Y)">
          <span className="btn-icon">↪</span>
          <span>Redo</span>
          <span className="shortcut-hint">⌃Y</span>
        </button>
      </div>

      <div className="toolbar-group">
        <button onClick={copy} title="Copy Line (Ctrl+C)">
          <span className="btn-icon">📋</span>
          <span>Copy</span>
        </button>
        <button onClick={paste} title="Paste (Ctrl+V)">
          <span className="btn-icon">📌</span>
          <span>Paste</span>
        </button>
      </div>

      <div className="toolbar-group">
        <button className="search-toggle" onClick={onToggleSearch} title="Find & Replace (Ctrl+F)">
          <span className="btn-icon">🔍</span>
          <span>Find</span>
          <span className="shortcut-hint">⌃F</span>
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button onClick={onToggleShortcuts} title="Keyboard Shortcuts">
          <span className="btn-icon">⌨️</span>
          <span>Shortcuts</span>
        </button>
      </div>
    </div>
  );
}

export default Toolbar;