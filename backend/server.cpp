#include "crow_all.h"
#include "TextEditor.h"

TextEditor editor;

int main()
{
    crow::App<crow::CORSHandler> app;

    // ✅ CORS
    app.get_middleware<crow::CORSHandler>()
        .global()
        .headers("Content-Type")
        .methods("POST"_method, "GET"_method)
        .origin("*");

    // -----------------------------
    // 🔥 HEALTH CHECK
    // -----------------------------
    CROW_ROUTE(app, "/ping")([]()
                             {
        crow::json::wvalue res;
        res["msg"] = "Server is working";
        return crow::response(res); });

    // -----------------------------
    // 🔥 INSERT
    // -----------------------------
    CROW_ROUTE(app, "/insert").methods("POST"_method)([](const crow::request &req)
                                                      {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        std::string s = body["char"].s();
        editor.insertChar(s[0]);

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔥 DELETE
    // -----------------------------
    CROW_ROUTE(app, "/delete").methods("POST"_method)([](const crow::request &req)
                                                      {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        editor.deleteChar();

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔥 NEW LINE
    // -----------------------------
    CROW_ROUTE(app, "/newline").methods("POST"_method)([](const crow::request &req)
                                                       {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        editor.insertNewLine();

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔥 MOVE CURSOR
    // -----------------------------
    CROW_ROUTE(app, "/move").methods("POST"_method)([](const crow::request &req)
                                                    {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        std::string dir = body["dir"].s();

        if (dir == "left") editor.moveLeft();
        else if (dir == "right") editor.moveRight();
        else if (dir == "up") editor.moveUp();
        else if (dir == "down") editor.moveDown();

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔁 UNDO
    // -----------------------------
    CROW_ROUTE(app, "/undo")([]()
                             {
        editor.undo();

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔁 REDO
    // -----------------------------
    CROW_ROUTE(app, "/redo")([]()
                             {
        editor.redo();

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 📄 GET TEXT
    // -----------------------------
    CROW_ROUTE(app, "/getText")([]()
                                {
        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🎯 SET CURSOR
    // -----------------------------
    CROW_ROUTE(app, "/setCursor").methods("POST"_method)([](const crow::request &req)
                                                         {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        int row = body["row"].i();
        int col = body["col"].i();

        editor.setCursor(row, col);

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    // -----------------------------
    // 🔍 AUTOCOMPLETE
    // -----------------------------
    CROW_ROUTE(app, "/autocomplete").methods("POST"_method)([](const crow::request &req)
                                                            {
        auto body = crow::json::load(req.body);

        crow::json::wvalue res;

        if (!body) {
            res["suggestions"] = crow::json::wvalue::list();
            return crow::response(res);
        }

        std::string prefix = body["prefix"].s();

        if (prefix.empty()) {
            res["suggestions"] = crow::json::wvalue::list();
            return crow::response(res);
        }

        editor.buildTrie();
        vector<string> suggestions = editor.getRankedSuggestions(prefix);

        for (int i = 0; i < suggestions.size(); i++) {
            res["suggestions"][i] = suggestions[i];
        }

        return crow::response(res); });

    // -----------------------------
    // 🔁 REPLACE WORD
    // -----------------------------
    CROW_ROUTE(app, "/replaceWord").methods("POST"_method)([](const crow::request &req)
                                                           {
        auto body = crow::json::load(req.body);

        if (!body) {
            crow::json::wvalue res;
            res["error"] = "Invalid JSON";
            return crow::response(res);
        }

        std::string word = body["word"].s();
        editor.replaceCurrentWord(word);SS

        crow::json::wvalue res;
        res["text"] = editor.getText();
        res["row"]  = editor.getCursorRow();
        res["col"]  = editor.getCursorCol();

        return crow::response(res); });

    CROW_ROUTE(app, "/copy")([]()
                             {
    editor.copyLine();

    crow::json::wvalue res;
    res["text"] = editor.getText();
    res["row"]  = editor.getCursorRow();
    res["col"]  = editor.getCursorCol();

    return crow::response(res); });

    CROW_ROUTE(app, "/paste")([]()
                              {
    editor.paste();

    crow::json::wvalue res;
    res["text"] = editor.getText();
    res["row"]  = editor.getCursorRow();
    res["col"]  = editor.getCursorCol();

    return crow::response(res); });

    CROW_ROUTE(app, "/search").methods("POST"_method)([](const crow::request &req)
                                                      {
    auto body = crow::json::load(req.body);

    crow::json::wvalue res;

    if (!body) {
        res["error"] = "Invalid JSON";
        return crow::response(res);
    }

    string word = body["word"].s();

    editor.searchWord(word);

    res["text"] = editor.getText();
    res["row"]  = editor.getCursorRow();
    res["col"]  = editor.getCursorCol();

    return crow::response(res); });

    CROW_ROUTE(app, "/replace").methods("POST"_method)([](const crow::request &req)
                                                       {
    auto body = crow::json::load(req.body);

    crow::json::wvalue res;

    if (!body) {
        res["error"] = "Invalid JSON";
        return crow::response(res);
    }

    string oldWord = body["oldWord"].s();
    string newWord = body["newWord"].s();

    editor.replaceWord(oldWord, newWord);

    res["text"] = editor.getText();
    res["row"]  = editor.getCursorRow();
    res["col"]  = editor.getCursorCol();

    return crow::response(res); });

    app.port(18080).run();
}