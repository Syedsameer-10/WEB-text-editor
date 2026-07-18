#include "TextEditor.h"
#include <algorithm>
#include "LeftistHeap.h"

TextEditor::TextEditor()
{
    head = new Node("");
    currentLine = head;
    cursorCol = 0;
}

// -----------------------------
// 🔥 CURSOR HELPERS
// -----------------------------
int TextEditor::getCursorRow()
{
    int row = 0;
    Node *temp = head;

    while (temp && temp != currentLine)
    {
        temp = temp->next;
        row++;
    }
    return row;
}

int TextEditor::getCursorCol()
{
    return cursorCol;
}

void TextEditor::setCursor(int row, int col)
{
    Node *temp = head;
    int r = 0;

    while (temp && r < row)
    {
        temp = temp->next;
        r++;
    }

    if (!temp)
        return;

    currentLine = temp;
    cursorCol = min(col, (int)currentLine->line.size());
}

// -----------------------------
// 🔥 INSERT
// -----------------------------
void TextEditor::insertChar(char c)
{
    Action act;
    act.type = "insert";
    act.ch = c;
    act.line = currentLine;
    act.col = cursorCol;

    undoManager.pushUndo(act);
    undoManager.clearRedo();

    currentLine->line.insert(cursorCol, 1, c);
    cursorCol++;
}
// -----------------------------
// 🔥 DELETE
// -----------------------------
void TextEditor::deleteChar()
{
    if (cursorCol > 0)
    {
        char deleted = currentLine->line[cursorCol - 1];

        Action act;
        act.type = "delete";
        act.ch = deleted;
        act.line = currentLine;
        act.col = cursorCol - 1;

        undoManager.pushUndo(act);
        undoManager.clearRedo();

        currentLine->line.erase(cursorCol - 1, 1);
        cursorCol--;
    }
    else if (currentLine->prev)
    {
        int prevLength = currentLine->prev->line.size();

        currentLine->prev->line += currentLine->line;

        Node *temp = currentLine;
        currentLine = currentLine->prev;

        currentLine->next = temp->next;
        if (temp->next)
            temp->next->prev = currentLine;

        delete temp;

        cursorCol = prevLength;
    }
}

// -----------------------------
// 🔥 NEW LINE
// -----------------------------
void TextEditor::insertNewLine()
{

    // 🔥 ADD UNDO TRACKING
    Action act;
    act.type = "newline";
    act.line = currentLine;
    act.col = cursorCol;

    undoManager.pushUndo(act);
    undoManager.clearRedo();

    // existing logic
    string left = currentLine->line.substr(0, cursorCol);
    string right = currentLine->line.substr(cursorCol);

    currentLine->line = left;

    Node *newNode = new Node(right);

    newNode->next = currentLine->next;
    if (currentLine->next)
        currentLine->next->prev = newNode;

    currentLine->next = newNode;
    newNode->prev = currentLine;

    currentLine = newNode;
    cursorCol = 0;
}
// -----------------------------
// 🔥 CURSOR MOVEMENT
// -----------------------------
void TextEditor::moveLeft()
{
    if (cursorCol > 0)
        cursorCol--;
    else if (currentLine->prev)
    {
        currentLine = currentLine->prev;
        cursorCol = currentLine->line.size();
    }
}

void TextEditor::moveRight()
{
    if (cursorCol < currentLine->line.size())
        cursorCol++;
    else if (currentLine->next)
    {
        currentLine = currentLine->next;
        cursorCol = 0;
    }
}

void TextEditor::moveUp()
{
    if (currentLine->prev)
    {
        currentLine = currentLine->prev;
        cursorCol = min(cursorCol, (int)currentLine->line.size());
    }
}

void TextEditor::moveDown()
{
    if (currentLine->next)
    {
        currentLine = currentLine->next;
        cursorCol = min(cursorCol, (int)currentLine->line.size());
    }
}

// -----------------------------
// 🔁 UNDO
// -----------------------------
void TextEditor::undo()
{
    if (undoManager.undoEmpty())
        return;

    Action act = undoManager.popUndo();

    Node *linePtr = (Node *)act.line;
    currentLine = linePtr;
    cursorCol = act.col;

    if (act.type == "insert")
    {
        linePtr->line.erase(cursorCol, 1);
    }
    else if (act.type == "delete")
    {
        linePtr->line.insert(cursorCol, 1, act.ch);
        cursorCol++;
    }
    else if (act.type == "newline")
    {

        Node *temp = currentLine;

        if (temp->prev)
        {
            Node *prev = temp->prev;

            prev->line += temp->line;

            prev->next = temp->next;
            if (temp->next)
                temp->next->prev = prev;

            currentLine = prev;
            cursorCol = act.col;

            delete temp;
        }
    }

    undoManager.pushRedo(act);
}

// -----------------------------
// 🔁 REDO
// -----------------------------
void TextEditor::redo()
{
    if (undoManager.redoEmpty())
        return;

    Action act = undoManager.popRedo();

    Node *linePtr = (Node *)act.line;
    currentLine = linePtr;
    cursorCol = act.col;

    if (act.type == "insert")
    {
        linePtr->line.inserwhwrt(cursorCol, 1, act.ch);
        cursorCol++;
    }
    else if (act.type == "delete")
    {
        linePtr->line.erase(cursorCol, 1);
    }
    else if (act.type == "newline")
    {
        insertNewLine();
    }

    undoManager.pushUndo(act);
}

// -----------------------------
// DISPLAY
// -----------------------------
//not used as browser usse get text , prev used for terminal testing
void TextEditor::display()
{
    Node *temp = head;
    int lineNo = 1;

    while (temp != nullptr)
    {
        cout << lineNo << ": " << temp->line << endl;
        temp = temp->next;
        lineNo++;
    }

    cout << "Cursor -> Row: " << getCursorRow()
         << " Col: " << cursorCol << endl;
}

// -----------------------------
// CLIPBOARD
// -----------------------------
#include <algorithm> // needed

void TextEditor::copyLine()
{
    string currentText = currentLine->line;

   
    if (find(clipboardHistory.begin(), clipboardHistory.end(), currentText) != clipboardHistory.end())
        return;

    clipboardHistory.push_back(currentText);

    if (clipboardHistory.size() > 5)
    {
        clipboardHistory.erase(clipboardHistory.begin());
    }

    clipIndex = clipboardHistory.size() - 1;
}

void TextEditor::paste()
{
    if (clipIndex == -1)
        return;

    string text = clipboardHistory[clipIndex];

    for (char c : text)
    {
        insertChar(c);
    }
}
//not used
void TextEditor::prevClip()
{
    if (clipIndex > 0)
        clipIndex--;
}
//not used
void TextEditor::nextClip()
{
    if (clipIndex < (int)clipboardHistory.size() - 1)
        clipIndex++;
}

// -----------------------------
// SEARCH / REPLACE
// -----------------------------
//used in console only
void TextEditor::searchWord(string word)
{
    Node *temp = head;
    int lineNo = 1;
    bool found = false;

    while (temp != nullptr)
    {
        size_t pos = temp->line.find(word);

        if (pos != string::npos)
        {
            cout << "Found at line " << lineNo << ": " << temp->line << endl;
            found = true;
        }

        temp = temp->next;
        lineNo++;
    }

    if (!found)
        cout << "Word not found\n";
}

void TextEditor::replaceWord(string oldWord, string newWord)
{
    Node *temp = head;

    while (temp != nullptr)
    {
        size_t pos = temp->line.find(oldWord);

        if (pos != string::npos)
        {
            temp->line.replace(pos, oldWord.length(), newWord);
            return;
        }

        temp = temp->next;
    }
}

void TextEditor::replaceAll(string oldWord, string newWord)
{
    Node *temp = head;

    while (temp != nullptr)
    {
        size_t pos = temp->line.find(oldWord);

        while (pos != string::npos)
        {
            temp->line.replace(pos, oldWord.length(), newWord);
            pos = temp->line.find(oldWord, pos + newWord.length());
        }

        temp = temp->next;
    }
}

// -----------------------------
// TRIE
// -----------------------------
void TextEditor::buildTrie()
{
    trie = Trie(); // 🔥 RESET TRIE
    freq.clear();  // 🔥 RESET FREQUENCY

    Node *temp = head;

    while (temp != nullptr)
    {
        string word = "";

        for (char c : temp->line)
        {
            if (isalpha(c))
                word += tolower(c);
            else
            {
                if (!word.empty())
                {
                    trie.insert(word);
                    freq[word]++;
                    word = "";
                }
            }
        }

        if (!word.empty())
        {
            trie.insert(word);
            freq[word]++;
        }

        temp = temp->next;
    }
}

vector<string> TextEditor::getRankedSuggestions(string prefix)
{
    vector<string> words = trie.getSuggestions(prefix);

    LeftistHeap heap;

    // insert into leftist heap
    for (string w : words)
    {
        if (w.length() >= 2)
            heap.insert(w, freq[w]);
    }

    vector<string> result;

    int k = 5;

    while (!heap.isEmpty() && k--)
    {
        result.push_back(heap.extractMax());
    }

    return result;
}

// -----------------------------
// TEXT OUTPUT
// -----------------------------
string TextEditor::getText()
{
    Node *temp = head;
    string result = "";

    while (temp != nullptr)
    {
        result += temp->line;
        if (temp->next)
            result += "\n";
        temp = temp->next;
    }

    return result;
}

void TextEditor::replaceCurrentWord(string newWord)
{
    // 🔥 find start of word
    int start = cursorCol - 1;

    while (start >= 0 && isalpha(currentLine->line[start]))
    {
        start--;
    }
    start++;

    int len = cursorCol - start;

    // 🔥 erase old word
    currentLine->line.erase(start, len);

    // 🔥 insert new word
    currentLine->line.insert(start, newWord);

    // 🔥 update cursor
    cursorCol = start + newWord.length();
}