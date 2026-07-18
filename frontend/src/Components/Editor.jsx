import React, { useRef, useEffect, useCallback } from "react";

function Editor({
  text,
  row,
  col,
  sendChar,
  sendDelete,
  sendNewLine,
  moveCursor,
  updateCursor,
  suggestions,
  clearSuggestions,
}) {
  const hiddenRef = useRef(null);
  const editorRef = useRef(null);
  const activeLineRef = useRef(null);

  const lines = (text || "").split("\n");

  // -----------------------------
  // KEYBOARD HANDLER
  // -----------------------------
  const handleKeyDown = (e) => {
    // Ctrl+C → Copy
    if (e.ctrlKey && e.key === "c") {
      e.preventDefault();
      fetch("http://localhost:18080/copy")
        .then((res) => res.json())
        .then(updateCursor);
      return;
    }

    // Ctrl+V → Paste
    if (e.ctrlKey && e.key === "v") {
      e.preventDefault();
      fetch("http://localhost:18080/paste")
        .then((res) => res.json())
        .then(updateCursor);
      return;
    }

    // Ctrl+Z → Undo
    if (e.ctrlKey && e.key === "z") {
      e.preventDefault();
      fetch("http://localhost:18080/undo")
        .then((res) => res.json())
        .then(updateCursor);
      return;
    }

    // Ctrl+Y → Redo
    if (e.ctrlKey && e.key === "y") {
      e.preventDefault();
      fetch("http://localhost:18080/redo")
        .then((res) => res.json())
        .then(updateCursor);
      return;
    }

    // Ctrl+F, Ctrl+Shift+P → Let App.js handle via its own listener
    if (e.ctrlKey && (e.key === "f" || (e.shiftKey && e.key === "P"))) {
      return; // bubble up
    }

    // Tab → insert 4 spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const spaces = "    ";
      for (const c of spaces) {
        sendChar(c);
      }
      return;
    }

    // Arrow keys
    if (e.key === "ArrowLeft") { e.preventDefault(); return moveCursor("left"); }
    if (e.key === "ArrowRight") { e.preventDefault(); return moveCursor("right"); }
    if (e.key === "ArrowUp") { e.preventDefault(); return moveCursor("up"); }
    if (e.key === "ArrowDown") { e.preventDefault(); return moveCursor("down"); }

    // Enter → accept suggestion or new line
    if (e.key === "Enter") {
      e.preventDefault();
      if (suggestions && suggestions.length > 0) {
        applySuggestion(suggestions[0]);
      } else {
        sendNewLine();
      }
      return;
    }

    // Backspace
    if (e.key === "Backspace") {
      e.preventDefault();
      return sendDelete();
    }

    // Space
    if (e.key === " ") {
      e.preventDefault();
      return sendChar(" ");
    }

    // Regular characters
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      return sendChar(e.key);
    }
  };

  // -----------------------------
  // CLICK → SET CURSOR
  // -----------------------------
  const handleClick = useCallback(async (lineIdx, charIdx) => {
    const res = await fetch("http://localhost:18080/setCursor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ row: lineIdx, col: charIdx }),
    });
    const data = await res.json();
    updateCursor(data);
    if (hiddenRef.current) hiddenRef.current.focus();
  }, [updateCursor]);

  // Click on the editor area (calculate line and col from click position)
  const handleEditorClick = useCallback((e) => {
    // If clicking on the editor background, set cursor to end of last line
    if (e.target === editorRef.current) {
      handleClick(lines.length - 1, lines[lines.length - 1].length);
    }
    if (hiddenRef.current) hiddenRef.current.focus();
  }, [handleClick, lines]);

  // Click on a specific line
  const handleLineClick = useCallback((lineIdx, e) => {
    e.stopPropagation();
    const lineEl = e.currentTarget;
    const rect = lineEl.getBoundingClientRect();
    const clickX = e.clientX - rect.left;

    // Estimate character position from click X
    // Use a canvas to measure text width for accuracy
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.font = "14px 'JetBrains Mono', monospace";

    const lineText = lines[lineIdx] || "";
    let charIdx = lineText.length;

    for (let i = 0; i <= lineText.length; i++) {
      const textWidth = ctx.measureText(lineText.substring(0, i)).width;
      if (textWidth >= clickX - 4) {
        charIdx = i;
        break;
      }
    }

    handleClick(lineIdx, charIdx);
  }, [handleClick, lines]);

  // -----------------------------
  // APPLY SUGGESTION
  // -----------------------------
  const applySuggestion = async (word) => {
    const res = await fetch("http://localhost:18080/replaceWord", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word }),
    });
    const data = await res.json();
    updateCursor(data);
    clearSuggestions();
    if (hiddenRef.current) hiddenRef.current.focus();
  };

  // Focus hidden input on mount
  useEffect(() => {
    if (hiddenRef.current) hiddenRef.current.focus();
  }, []);

  // Scroll active line into view
  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [row]);

  // Calculate suggestion box position
  const getSuggestionPosition = () => {
    const lineHeight = 22;
    const charWidth = 8.4; // Approximate for JetBrains Mono 14px
    const top = (row + 1) * lineHeight + 4;
    const left = col * charWidth + 4;
    return { top: `${top}px`, left: `${left}px` };
  };

  // -----------------------------
  // RENDER
  // -----------------------------
  return (
    <div className="editor-container">
      {/* Hidden input for capturing keystrokes */}
      <input
        ref={hiddenRef}
        className="editor-hidden-textarea"
        onKeyDown={handleKeyDown}
        autoFocus
        tabIndex={0}
      />

      <div className="editor-wrapper">
        {/* LINE NUMBERS */}
        <div className="line-numbers">
          {lines.map((_, i) => (
            <div key={i} className={i === row ? "active-line-number" : ""}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* EDITOR AREA */}
        <div
          ref={editorRef}
          className="editor-area"
          onClick={handleEditorClick}
        >
          {(!text || text === "") && (
            <div className="editor-placeholder">Start typing...</div>
          )}

          {lines.map((line, lineIdx) => (
            <div
              key={lineIdx}
              ref={lineIdx === row ? activeLineRef : null}
              className={`editor-line${lineIdx === row ? " active-line" : ""}`}
              onClick={(e) => handleLineClick(lineIdx, e)}
            >
              {lineIdx === row ? (
                <>
                  {line.substring(0, col)}
                  <span className="cursor-blink" />
                  {line.substring(col)}
                </>
              ) : (
                line || "\u00A0" // non-breaking space for empty lines
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SUGGESTIONS DROPDOWN */}
      {suggestions && suggestions.length > 0 && (
        <div className="suggestions-box" style={getSuggestionPosition()}>
          <div className="suggestions-header">Suggestions</div>
          {suggestions.map((s, i) => (
            <div
              key={i}
              className={`suggestion-item${i === 0 ? " active" : ""}`}
              onClick={() => applySuggestion(s)}
            >
              <span className="sug-icon">⟩</span>
              <span className="sug-text">{s}</span>
              {i === 0 && <span className="sug-hint">Enter ↵</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Editor;
