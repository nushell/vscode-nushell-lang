# vscode-nushell-lang

[![vsm-version](https://vsmarketplacebadges.dev/version/TheNuProjectContributors.vscode-nushell-lang.svg?style=flat-square&label=VS%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=TheNuProjectContributors.vscode-nushell-lang)
[![vsm-downloads](https://vsmarketplacebadges.dev/downloads-short/TheNuProjectContributors.vscode-nushell-lang.svg?style=flat-square&label=downloads)](https://marketplace.visualstudio.com/items?itemName=TheNuProjectContributors.vscode-nushell-lang)
[![vsm-installs](https://vsmarketplacebadges.dev/installs-short/TheNuProjectContributors.vscode-nushell-lang.svg?style=flat-square&label=installs)](https://marketplace.visualstudio.com/items?itemName=TheNuProjectContributors.vscode-nushell-lang)

[Nushell](https://www.nushell.sh) support for VS Code. The extension highlights `.nu` files, gets completions, hover help and errors from `nu --lsp`, and debugs scripts with `nu --dap`. All it needs is a `nu` binary, since the language server and the debugger ship inside Nushell.

Install it from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=TheNuProjectContributors.vscode-nushell-lang).

## What you get

- Syntax highlighting for `.nu` files and for ` ```nu ` and ` ```nushell ` code blocks in Markdown. The grammar follows the parser in the [nushell repo](https://github.com/nushell/nushell), so attributes, `match` arms, `try`/`catch`/`finally`, cell paths, operators, durations, file sizes and datetimes each get their own scope.
- Semantic highlighting from the language server, so multi-word commands such as `str trim` and `path join` get the same color as `ls`.
- Completions, hover help, goto definition, inlay type hints and error squiggles from `nu --lsp`.
- A debugger built on `nu --dap`. It needs Nushell 0.116 or newer.
- A Nushell terminal profile.
- Snippets. Press <kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>J</kbd> on macOS or <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>J</kbd> elsewhere to pick one.
- <kbd>Ctrl</kbd>+<kbd>F1</kbd> opens the Nushell documentation.

## Finding `nu`

The language server, the terminal profile and the debugger all run the same `nu`. The extension looks for it in this order:

1. The `nushellLanguageServer.nushellExecutablePath` setting, if you changed it from the default `nu`.
2. `nu` on your `PATH`.

If neither works, it links you to the [installation page](https://www.nushell.sh/book/installation.html) and to the setting.

## Settings

| Setting                                       | Default    | What it does                                                                                                       |
| --------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `nushellLanguageServer.nushellExecutablePath` | `nu`       | Path to the `nu` binary for the language server, the terminal profile and the debugger.                            |
| `nushellLanguageServer.trace.server`          | `messages` | How much of the traffic between VS Code and `nu --lsp` to log in the Output panel: `off`, `messages` or `verbose`. |
| `nushellDebugger.timeTravel`                  | `true`     | Records every line the script runs, so Step Back and Reverse Continue can return to it.                            |
| `nushellDebugger.timeTravelMaxSteps`          | `10000`    | How many recorded steps to keep, as a whole number of 1 or more. Older steps drop off first.                       |
| `nushellDebugger.restartOnSave`               | `false`    | Restarts the debug session when you save the script. Auto-saves don't count.                                       |
| `nushellDebugger.trace`                       | `false`    | Logs every Debug Adapter Protocol message to the "Nushell Debug" output channel. Turn it on when a session hangs.  |

## Debugging

Press <kbd>F5</kbd> in a `.nu` file. Without a `launch.json`, the script runs in the workspace folder. You can add one:

```json
{
  "type": "nushell",
  "request": "launch",
  "name": "Debug nu script",
  "program": "${file}",
  "cwd": "${workspaceFolder}",
  "args": [],
  "stopOnEntry": false
}
```

If you leave out `cwd`, the script runs in its own directory.

What works:

- Breakpoints, conditional breakpoints such as `$total > 4000`, logpoints such as `total {$total}`, and a "Runtime errors" exception breakpoint.
- Step over, into and out, including through the stages of a pipeline. The call stack shows command names.
- Variables at any depth in Locals and Globals, where `$env` and `$nu` live, plus Pipeline, Registers and Process scopes when they have content. Watch, hover and the Debug Console evaluate expressions.
- `def main` receives the launch `args`. A script without `main` asks which command to run, or whether to run the file top to bottom. Set `entryPoint` in `launch.json` to name the command up front.
- `input` and `input list` show up as VS Code prompts.
- Right-click a variable and pick Visualize. Tables open as a grid you can sort and filter, binary data as a hex view, and JSON or XML strings formatted.
- The "Nushell Debug: Show IR" command shows the compiled IR of the current block and follows you as you step.
- Step Back and Reverse Continue replay the recorded timeline.
- Hot restart. With `nushellDebugger.restartOnSave` on, saving the script restarts it too.

Not supported yet: attaching to a running `nu`, interactive stdin for external commands, `input listen`, and editing variables while paused.

The [examples/debug](https://github.com/nushell/vscode-nushell-lang/tree/main/examples/debug) folder has a script for each of these.

## Screenshots

Taken with version 2.1.0, VS Code 1.151 and Nushell 0.117.

Dark 2026 theme

![Nushell script in the Dark 2026 theme](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-dark.png)

Light 2026 theme

![Nushell script in the Light 2026 theme](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-light.png)

Hover help for a built-in command

![Hover on sort-by](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-hover-builtin.png)

Hover help for your own command, built from its signature

![Hover on a custom command](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-hover-custom.png)

Hover on a variable shows its type and whether it is mutable

![Hover on a variable](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-hover-var.png)

Completions

![Completions after str](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-completions.png)

Errors, inline and in the Problems panel

![Errors](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-errors.png)

Peek definition

![Peek definition](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-goto-def.png)

The debugger stopped at a breakpoint

![Debugger paused at a breakpoint](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-debug.png)

Settings

![Extension settings](https://raw.githubusercontent.com/nushell/vscode-nushell-lang/main/assets/210-settings.png)

## Contributing

Report bugs on the [issue tracker](https://github.com/nushell/vscode-nushell-lang/issues). Pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers building the extension, running the tests and regenerating the grammar's command list.
