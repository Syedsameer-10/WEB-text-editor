#ifndef TEXTEDITOR_H
#define TEXTEDITOR_H

#include <iostream>
#include <string>
#include "UndoManager.h"
#include "Trie.h"
#include <vector>
#include <unordered_map>
#include <queue>

using namespace std;

struct Node
{
    string line;
    Node *prev;
    Node *next;

    Node(string l = "")
    {
        line = l;
        prev = nullptr;
        next = nullptr;
    }
};

class TextEditor
{
private:
    Node *head;
    Node *currentLine;

    int cursorCol;     // column in current line
    int cursorRow;     // 🔥 NEW (track row)

    vector<string> clipboardHistory;
    int clipIndex = -1;

    UndoManager undoManager;
    Trie trie;
    unordered_map<string, int> freq;

public:
    TextEditor();

    // 🔥 UPDATED (cursor-aware)
    void insertChar(char c);
    void deleteChar();
    void insertNewLine();

    // Cursor movement
    void moveLeft();
    void moveRight();
    void moveUp();
    void moveDown();

    // 🔥 NEW (SET CURSOR FROM FRONTEND CLICK)
    void setCursor(int row, int col);

    // Undo / Redo
    void undo();
    void redo();

    // Clipboard
    void copyLine();
    void paste();
    void prevClip();
    void nextClip();

    // Search & Replace
    void searchWord(string word);
    void replaceWord(string oldWord, string newWord);
    void replaceAll(string oldWord, string newWord);

    void buildTrie();
    vector<string> getRankedSuggestions(string prefix);

    // 🔥 RETURN BOTH TEXT + CURSOR
    string getText();
    int getCursorRow();
    int getCursorCol();
    void display();
    void replaceCurrentWord(string newWord);
};

#endif