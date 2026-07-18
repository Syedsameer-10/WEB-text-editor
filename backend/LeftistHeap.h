#ifndef LEFTIST_HEAP_H
#define LEFTIST_HEAP_H

#include <iostream>
#include <string>
using namespace std;

struct HeapNode {
    string word;
    int freq;
    HeapNode* left;
    HeapNode* right;
    int npl; // null path length

    HeapNode(string w, int f) {
        word = w;
        freq = f;
        left = right = nullptr;
        npl = 0;
    }
};

class LeftistHeap {
private:
    HeapNode* root;

    HeapNode* merge(HeapNode* h1, HeapNode* h2) {
        if (!h1) return h2;
        if (!h2) return h1;

        // MAX HEAP (higher freq first)
        if (h1->freq < h2->freq)
            swap(h1, h2);

        h1->right = merge(h1->right, h2);

        if (!h1->left || (h1->left->npl < h1->right->npl))
            swap(h1->left, h1->right);

        h1->npl = (h1->right ? h1->right->npl : 0) + 1;

        return h1;
    }

public:
    LeftistHeap() {
        root = nullptr;
    }

    void insert(string word, int freq) {
        HeapNode* newNode = new HeapNode(word, freq);
        root = merge(root, newNode);
    }

    string extractMax() {
        if (!root) return "";

        string res = root->word;
        root = merge(root->left, root->right);

        return res;
    }

    bool isEmpty() {
        return root == nullptr;
    }
};

#endif