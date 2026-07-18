import React, { useEffect } from "react";

const shortcuts = [
    {
        section: "Editing",
        items: [
            { label: "Undo", keys: ["Ctrl", "Z"] },
            { label: "Redo", keys: ["Ctrl", "Y"] },
            { label: "Copy Line", keys: ["Ctrl", "C"] },
            { label: "Paste", keys: ["Ctrl", "V"] },
            { label: "New Line", keys: ["Enter"] },
            { label: "Delete Character", keys: ["Backspace"] },
            { label: "Insert Tab", keys: ["Tab"] },
        ],
    },
    {
        section: "Navigation",
        items: [
            { label: "Move Left", keys: ["←"] },
            { label: "Move Right", keys: ["→"] },
            { label: "Move Up", keys: ["↑"] },
            { label: "Move Down", keys: ["↓"] },
        ],
    },
    {
        section: "Tools",
        items: [
            { label: "Find & Replace", keys: ["Ctrl", "F"] },
            { label: "Keyboard Shortcuts", keys: ["Ctrl", "Shift", "P"] },
            { label: "Accept Suggestion", keys: ["Enter"] },
        ],
    },
];

function ShortcutsModal({ onClose }) {
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    return (
        <div className="shortcuts-overlay" onClick={onClose}>
            <div className="shortcuts-modal" onClick={(e) => e.stopPropagation()}>
                <div className="shortcuts-modal-header">
                    <h2>⌨️ Keyboard Shortcuts</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>
                <div className="shortcuts-modal-body">
                    {shortcuts.map((group) => (
                        <div key={group.section} className="shortcuts-section">
                            <h4>{group.section}</h4>
                            {group.items.map((item) => (
                                <div key={item.label} className="shortcut-row">
                                    <span className="shortcut-label">{item.label}</span>
                                    <span className="shortcut-keys">
                                        {item.keys.map((k, i) => (
                                            <span key={i}>
                                                <span className="key">{k}</span>
                                                {i < item.keys.length - 1 && <span className="key-plus">+</span>}
                                            </span>
                                        ))}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ShortcutsModal;
