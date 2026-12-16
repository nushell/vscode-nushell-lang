# Contributing

Thank you for considering contributing!

## Regex Engine

VSCode uses a regular expressions engine that is based on Ruby for syntax highlighting.
[This Rubular site is good site](https://rubular.com/) to test and try out these regular expressions because it uses Ruby which supports `oniguruma` flavor of regular expressions.

## Original Build Process

We pretty much followed [these instructions](https://code.visualstudio.com/api/get-started/your-first-extension) for building this extension.
And [this link](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) for packaging the extension.

To summarize, the steps were:

1. `npm install -g yo generator-code`
2. `yo code`
3. choose "New Language Support" and fill out the rest of the questions
4. `npm install -g vsce`
5. update the `README.md` and `package.json`
6. `vsce package`
7. `code --install-extension vscode-nushell-lang-0.0.2.vsix`<br/>
   (Alternatively, you can do <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>-<kbd>Shift</kbd>-<kbd>P</kbd> and type "Extensions:Install From VSIX...")

If you have all these tools already installed, you should be able to clone this repo and just run `vsce package` to get a `.vsix` file that you can install in vscode.

## Build for Development

1. Clone this repo
2. In repo folder `npm install`
3. Hit F5 to start debugging (or Run->Start Debugging menu item)
4. Go to settings with `Ctrl ,` or `Cmd ,`
5. In the settings tree on the left, go to Extensions->Nushell IDE Support and make sure `Nushell Executable Path` is pointing at where you have nu/nu.exe installed. (The extension talks to `nu --lsp`, so it must be a version that supports it; a current release is recommended.)
6. Open a nushell script and in a moment you should see inlays and see the full functionality
7. To see the Language Server debug messages hit `Ctrl ~`
8. Go to the output tab
9. In the combo box on the right, choose `Nushell Language Server`. You should now see debug messaging as the client and server communicate

Instead of using VS Code, you can run `npm run compile` manually.

### Debugger

The debugger code lives in `client/src/debug/`, one folder per feature (a folder imports only from `shared/` and itself). The debug adapter itself is `nu --dap`, which is part of Nushell (crate `nu-dap`). To work against an unreleased Nushell, build it (`cargo build --release -p nu` in a nushell checkout) and point `nushellLanguageServer.nushellExecutablePath` at `target/release/nu`. Then press F5, open a script from `examples/debug/` in the Extension Development Host and press F5 again.

The webview pages (`*.html`) are copied to `out/debug/` and the visualizer's webview script is bundled separately (`npm run esbuild-webview`); `npm run compile` does both.

### Tests

Requires Node 20 LTS or newer (see `engines.node` in `package.json`).

- `npm run test:unit`: `node:test` unit tests (`client/src/**/*.test.ts`, excluding the VS Code e2e tests in `client/src/test/`)
- `npm test`: end-to-end tests against `nu --lsp` in a real VS Code. The first run downloads about 340 MB of VS Code into `.vscode-test/`.
- `npm run test:grammar`: grammar snapshot tests, see [Grammar tests](#grammar-tests)
- `npm run typecheck:webview`: type-checks the visualizer's browser code
- `npm run lint`: ESLint over `client/src`

## Regex Engine

TIL - VSCode uses regexes for language syntax highlighting in \*.tmLanguage.json files. Those regexes and json are based on Textmate, which uses (and here is the secret-sauce) `oniguruma` flavor of syntax. See the cheat-sheet for the [syntax here](https://github.com/kkos/oniguruma/blob/master/doc/RE). Also there's a rust-crate called `onig` or `rust-onig` if we wanted to write something to help create compatible regular expressions.

## list-to-tree

glcraft wrote a fancy program to create regexes for the extension. Here's the steps to use it.

1. clone and cargo install the tool. https://github.com/glcraft/list-to-tree
2. on windows create a set of commands. `scope commands | where type == built-in or type == keyword or type == plugin | get name | to text | save win-cmds_20240923.txt`
3. on linux create a set of commands. `scope commands | where type == built-in or type == keyword or type == plugin | get name | to text | save lin-cmds_20240923.txt`
4. combine these two files, sort, and uniq them. `open win-cmds_20240923.txt | lines | append (open lin-cmds_20240923.txt | lines) | sort | uniq | save cmds_20240923.txt`
5. run list-to-tree `list-to-tree --input cmds_20240923.txt --format regex`
6. copy-n-paste the results to the `nushell.tmLanguage.json` file in the appropriate place (search for "list-to-tree"). Be careful, this can be tricky.
7. test out the changes with F5 and viewing some scripts.

The `generate-patterns.nu` script does steps 5 and 6 for you: `nu generate-patterns.nu --input cmds_20240923.txt` writes the regex into the grammar, and `--dry-run` prints it instead. Without `--input` it uses the commands of the `nu` that runs it, which includes whatever plugins you have registered.

## Grammar tests

`npm run test:grammar` checks the grammar against the snapshots in `tests/cases`. After an intentional grammar change, refresh a snapshot with `npx vscode-tmgrammar-snap --updateSnapshot tests/cases/<file>.nu` and review the diff.
