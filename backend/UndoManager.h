#ifndef UNDOMANAGER_H
#define UNDOMANAGER_H

#include <stack>
#include <string>
using namespace std;

struct Action {
    string type;   // "insert" or "delete"
    char ch;
    void* line;    // pointer to line (Node*)
    int col;
};

class UndoManager {
private:
    stack<Action> undoStack;
    stack<Action> redoStack;

public:
    // 🔁 Undo stack
    void pushUndo(Action act);
    Action popUndo();
    bool undoEmpty();

    // 🔁 Redo stack
    void pushRedo(Action act);
    Action popRedo();
    bool redoEmpty();

    // 🔥 Clear redo when new action happens
    void clearRedo();
};

#endif