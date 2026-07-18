#ifndef TRIE_H
#define TRIE_H

#include <iostream>
#include <vector>
#include <string>
using namespace std;

class TrieNode {
public:
    TrieNode* children[26];
    bool isEnd;

    TrieNode() {
        isEnd = false;
        for (int i = 0; i < 26; i++)
            children[i] = nullptr;
    }
};

class Trie {
private:
    TrieNode* root;

    void collect(TrieNode* node, string word, vector<string>& result) {
        if (!node) return;

        if (node->isEnd)
            result.push_back(word);

        for (int i = 0; i < 26; i++) {
            if (node->children[i]) {
                char ch = 'a' + i;
                collect(node->children[i], word + ch, result);
            }
        }
    }

public:
    Trie() {
        root = new TrieNode();
    }

    void insert(string word) {
        TrieNode* curr = root;

        for (char c : word) {
            if (c < 'a' || c > 'z') continue;

            int idx = c - 'a';

            if (!curr->children[idx])
                curr->children[idx] = new TrieNode();

            curr = curr->children[idx];
        }

        curr->isEnd = true;
    }

    vector<string> getSuggestions(string prefix) {
        TrieNode* curr = root;
        vector<string> result;

        for (char c : prefix) {
            int idx = c - 'a';
            if (!curr->children[idx])
                return result;

            curr = curr->children[idx];
        }

        collect(curr, prefix, result);
        return result;
    }
};

#endif