import React, { useState, useRef, useEffect } from "react";

function SearchPanel({ search, replace, onClose }) {
    const [searchText, setSearchText] = useState("");
    const [replaceText, setReplaceText] = useState("");
    const searchRef = useRef(null);

    useEffect(() => {
        if (searchRef.current) {
            searchRef.current.focus();
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === "Escape") {
            onClose();
        }
        if (e.key === "Enter" && searchText) {
            search(searchText);
        }
    };

    return (
        <div className="search-panel" onKeyDown={handleKeyDown}>
            <input
                ref={searchRef}
                placeholder="Search..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
            />
            <input
                placeholder="Replace..."
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
            />
            <button onClick={() => search(searchText)} disabled={!searchText}>
                Find
            </button>
            <button
                onClick={() => replace(searchText, replaceText)}
                disabled={!searchText}
            >
                Replace
            </button>
            <button className="close-btn" onClick={onClose} title="Close (Esc)">
                ✕
            </button>
        </div>
    );
}

export default SearchPanel;
