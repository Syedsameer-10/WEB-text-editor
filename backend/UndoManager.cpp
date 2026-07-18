#include "UndoManager.h"

// 🔁 Undo stack operations
void UndoManager::pushUndo(Action act) {
    undoStack.push(act);
}

Action UndoManager::popUndo() {
    Action act = undoStack.top();
    undoStack.pop();
    return act;
}

bool UndoManager::undoEmpty() {
    return undoStack.empty();
}

// 🔁 Redo stack operations
void UndoManager::pushRedo(Action act) {
    redoStack.push(act);
}

Action UndoManager::popRedo() {
    Action act = redoStack.top();
    redoStack.pop();
    return act;
}

bool UndoManager::redoEmpty() {
    return redoStack.empty();
}

// 🔥 Clear redo stack when new action happens
void UndoManager::clearRedo() {
    while (!redoStack.empty()) {
        redoStack.pop();
    }
}
