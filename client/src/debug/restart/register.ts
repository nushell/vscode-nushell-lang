import * as vscode from 'vscode';

import {
  noteSaveReason,
  restartIfDebuggingNuScript,
  trackSentBreakpoints,
} from './restart-on-save';

export function register(): vscode.Disposable[] {
  return [
    trackSentBreakpoints(),
    vscode.workspace.onWillSaveTextDocument(noteSaveReason),
    vscode.workspace.onDidSaveTextDocument(restartIfDebuggingNuScript),
  ];
}
