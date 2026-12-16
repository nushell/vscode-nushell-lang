import * as vscode from 'vscode';

import { DEBUG_TYPE } from '../shared/debug-type';
import { activeNuSession } from '../shared/session';

/**
 * Documents being saved by the user (Ctrl+S), as opposed to auto-save or
 * focus changes. Only `onWillSaveTextDocument` reports why a save happens,
 * so it is recorded here and checked once the save is done.
 */
const manualSaves = new Set<string>();

/** Breakpoint lines last sent to the adapter, per script path. */
const sentLines = new Map<string, string>();
const breakpointsSent = new vscode.EventEmitter<string>();

/** How long a restart waits for VS Code to re-send moved breakpoints. */
const BREAKPOINT_SYNC_TIMEOUT_MS = 2000;

interface SetBreakpointsRequest {
  command?: string;
  arguments?: { source?: { path?: string }; breakpoints?: { line: number }[] };
}

/** Watch outgoing `setBreakpoints`, so a restart can wait for VS Code's resend. */
export function trackSentBreakpoints(): vscode.Disposable {
  return vscode.debug.registerDebugAdapterTrackerFactory(DEBUG_TYPE, {
    createDebugAdapterTracker: () => ({
      onWillReceiveMessage(message: unknown): void {
        const request = message as SetBreakpointsRequest;
        const file = request.arguments?.source?.path;
        if (request.command !== 'setBreakpoints' || !file) {
          return;
        }

        const fsPath = vscode.Uri.file(file).fsPath;
        const lines = (request.arguments?.breakpoints ?? []).map(
          (bp) => bp.line,
        );
        sentLines.set(fsPath, linesKey(lines));
        breakpointsSent.fire(fsPath);
      },
    }),
  });
}

export function noteSaveReason(event: vscode.TextDocumentWillSaveEvent): void {
  const key = event.document.uri.toString();
  if (event.reason === vscode.TextDocumentSaveReason.Manual) {
    manualSaves.add(key);
  } else {
    manualSaves.delete(key);
  }
}

/**
 * Hot restart: manually saving the debugged script during an active nushell
 * debug session restarts the session, so the adapter re-reads it from disk.
 * Auto-saves and other files are ignored — each restart re-runs the script's
 * side effects.
 */
export function restartIfDebuggingNuScript(doc: vscode.TextDocument): void {
  const wasManual = manualSaves.delete(doc.uri.toString());
  if (!wasManual) {
    return;
  }

  if (!isRestartOnSaveEnabled()) {
    return;
  }

  const session = activeNuSession();
  if (!session) {
    return;
  }

  if (!isSessionProgram(session, doc)) {
    return;
  }

  void breakpointsInSync(doc).then(async () => {
    // The script may have ended, or another session taken focus, while
    // waiting; the restart command acts on whatever session has focus.
    if (vscode.debug.activeDebugSession !== session) {
      return;
    }
    await vscode.commands.executeCommand('workbench.action.debug.restart');
  });
}

/**
 * VS Code re-sends the breakpoints an edit moved only when its file watcher
 * reports the save, which lands after `onDidSaveTextDocument`. Restarting
 * before that runs the edited script against the old breakpoint lines.
 */
function breakpointsInSync(doc: vscode.TextDocument): Promise<void> {
  const file = doc.uri.fsPath;
  const current = linesKey(
    vscode.debug.breakpoints
      .filter(
        (bp): bp is vscode.SourceBreakpoint =>
          bp instanceof vscode.SourceBreakpoint &&
          bp.enabled &&
          bp.location.uri.fsPath === file,
      )
      .map((bp) => bp.location.range.start.line + 1),
  );
  if ((sentLines.get(file) ?? '') === current) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const done = (): void => {
      clearTimeout(timer);
      subscription.dispose();
      resolve();
    };
    const timer = setTimeout(done, BREAKPOINT_SYNC_TIMEOUT_MS);
    const subscription = breakpointsSent.event((sent) => {
      if (sent === file) {
        done();
      }
    });
  });
}

function linesKey(lines: number[]): string {
  return [...lines].sort((a, b) => a - b).join(',');
}

function isSessionProgram(
  session: vscode.DebugSession,
  doc: vscode.TextDocument,
): boolean {
  const program: unknown = session.configuration.program;
  if (typeof program !== 'string') {
    return false;
  }

  // Uri.file normalizes the path the same way the document's uri is (e.g. the
  // drive letter case on Windows).
  return vscode.Uri.file(program).fsPath === doc.uri.fsPath;
}

function isRestartOnSaveEnabled(): boolean {
  return vscode.workspace
    .getConfiguration('nushellDebugger')
    .get<boolean>('restartOnSave', false);
}
