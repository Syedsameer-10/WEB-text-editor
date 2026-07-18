import React from "react";

function Sidebar({ history, onPaste }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>
          <span className="sidebar-icon">📋</span>
          Clipboard History
        </h3>
      </div>
      <div className="sidebar-content">
        {(!history || history.length === 0) ? (
          <div className="sidebar-empty">
            No clipboard items yet.<br />
            Use <strong>Ctrl+C</strong> to copy a line.
          </div>
        ) : (
          history.map((item, index) => (
            <div
              key={index}
              className="clip-item"
              onClick={() => onPaste(item)}
              title={`Click to paste: ${item}`}
            >
              <div className="clip-item-index">#{index + 1}</div>
              {item || "(empty line)"}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Sidebar;