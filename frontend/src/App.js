import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import Toolbar from "./Components/Toolbar";
import Editor from "./Components/Editor";
import Sidebar from "./Components/Sidebar";
import StatusBar from "./Components/StatusBar";
import SearchPanel from "./Components/SearchPanel";
import ShortcutsModal from "./Components/ShortcutsModal";

function App() {
  const [text, setText] = useState("");
  const [row, setRow] = useState(0);
  const [col, setCol] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [clipboardHistory, setClipboardHistory] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  // -----------------------------
  // INITIAL LOAD
  // -----------------------------
  useEffect(() => {
    fetch("http://localhost:18080/getText")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.text !== undefined) {
          setText(data.text);
          setRow(data.row);
          setCol(data.col);
        }
      })
      .catch(() => { });
  }, []);

  // -----------------------------
  // GLOBAL KEYBOARD SHORTCUTS
  // -----------------------------
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.ctrlKey && e.key === "f") {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      }
      if (e.ctrlKey && e.shiftKey && e.key === "P") {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  // -----------------------------
  // COMMON UPDATE
  // -----------------------------
  const updateCursorFromBackend = useCallback((data) => {
    if (!data || data.error) return;
    if (data.text !== undefined) setText(data.text);
    if (data.row !== undefined) setRow(data.row);
    if (data.col !== undefined) setCol(data.col);
  }, []);

  // -----------------------------
  // GET CURRENT WORD before cursor for auto-complete
  // -----------------------------
  const getCurrentWord = (text, row, col) => {
    const safeText = text || "";
    const lines = safeText.split("\n");
    const currentLine = lines[row] || "";
    const left = currentLine.slice(0, col);
    const words = left.split(/\s+/);
    return words[words.length - 1];
  };

  // -----------------------------
  // AUTOCOMPLETE
  // -----------------------------
  const fetchSuggestions = async (prefix) => {
    if (!prefix || !prefix.trim()) {
      return setSuggestions([]);
    }
    try {
      const res = await fetch("http://localhost:18080/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefix }),
      });
      if (!res.ok) return setSuggestions([]);
      const data = await res.json();
      if (!data || !data.suggestions) return setSuggestions([]);
      setSuggestions(data.suggestions);
    } catch {
      setSuggestions([]);
    }
  };

  // ------------------------------
  // INSERT
  // -----------------------------
  let queue = Promise.resolve();

  const sendChar = (c) => {
    queue = queue.then(async () => {
      const res = await fetch("http://localhost:18080/insert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ char: c }),
      });
      const data = await res.json();
      if (!data || data.error) return;
      updateCursorFromBackend(data);
      const word = getCurrentWord(data.text, data.row, data.col);
      fetchSuggestions(word);
    });
  };

  // -----------------------------
  // DELETE
  // -----------------------------
  const sendDelete = async () => {
    const res = await fetch("http://localhost:18080/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
    const word = getCurrentWord(data.text, data.row, data.col);
    fetchSuggestions(word);
  };

  // -----------------------------
  // NEWLINE
  // -----------------------------
  const sendNewLine = async () => {
    const res = await fetch("http://localhost:18080/newline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
    setSuggestions([]);
  };

  // -----------------------------
  // CURSOR MOVE
  // -----------------------------
  const moveCursor = async (dir) => {
    const res = await fetch("http://localhost:18080/move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dir }),
    });
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
    const word = getCurrentWord(data.text, data.row, data.col);
    fetchSuggestions(word);
  };

  // -----------------------------
  // UNDO
  // -----------------------------
  const undo = async () => {
    const res = await fetch("http://localhost:18080/undo");
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
    setSuggestions([]);
  };

  // -----------------------------
  // REDO
  // -----------------------------
  const redo = async () => {
    const res = await fetch("http://localhost:18080/redo");
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
    setSuggestions([]);
  };

  // -----------------------------
  // COPY (with clipboard history tracking)
  // -----------------------------
  const copy = async () => {
    // Capture the current line text before copy
    const lines = (text || "").split("\n");
    const currentLineText = lines[row] || "";

    const res = await fetch("http://localhost:18080/copy");
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);

    // Add to clipboard history
    setClipboardHistory((prev) => {
      const next = [...prev, currentLineText];
      if (next.length > 10) next.shift();
      return next;
    });
  };

  // -----------------------------
  // PASTE
  // -----------------------------
  const paste = async () => {
    const res = await fetch("http://localhost:18080/paste");
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
  };

  // -----------------------------
  // SEARCH
  // -----------------------------
  const search = async (word) => {
    if (!word) return;
    const res = await fetch("http://localhost:18080/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word }),
    });
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
  };

  // -----------------------------
  // REPLACE
  // -----------------------------
  const replace = async (oldWord, newWord) => {
    if (!oldWord) return;
    const res = await fetch("http://localhost:18080/replace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldWord, newWord }),
    });
    const data = await res.json();
    if (!data || data.error) return;
    updateCursorFromBackend(data);
  };

  // -----------------------------
  // SIDEBAR PASTE (insert text from clipboard history)
  // -----------------------------
  const handleSidebarPaste = async (clipText) => {
    // Insert each character via the backend
    for (const ch of clipText) {
      await new Promise((resolve) => {
        queue = queue.then(async () => {
          const res = await fetch("http://localhost:18080/insert", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ char: ch }),
          });
          const data = await res.json();
          if (data && !data.error) updateCursorFromBackend(data);
          resolve();
        });
      });
    }
  };

  // -----------------------------
  // RENDER
  // -----------------------------
  return (
    <div className="app-container">
      <Toolbar
        undo={undo}
        redo={redo}
        copy={copy}
        paste={paste}
        onToggleSearch={() => setShowSearch((prev) => !prev)}
        onToggleShortcuts={() => setShowShortcuts((prev) => !prev)}
      />

      <div className="main">
        <Sidebar history={clipboardHistory} onPaste={handleSidebarPaste} />

        <Editor
          text={text}
          row={row}
          col={col}
          sendChar={sendChar}
          sendDelete={sendDelete}
          sendNewLine={sendNewLine}
          moveCursor={moveCursor}
          updateCursor={updateCursorFromBackend}
          suggestions={suggestions}
          clearSuggestions={() => setSuggestions([])}
        />

        {showSearch && (
          <SearchPanel
            search={search}
            replace={replace}
            onClose={() => setShowSearch(false)}
          />
        )}
      </div>

      

     
    </div>
  );
}

export default App;
