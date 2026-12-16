import * as vscode from 'vscode';

/**
 * The adapter reads time travel from the launch arguments; the `nushellDebugger.timeTravel*`
 * settings supply the defaults for whatever the launch config leaves out.
 * Registered as its own configuration provider so the launch slice does not
 * need to know the feature exists.
 */
export class TimeTravelDefaults implements vscode.DebugConfigurationProvider {
  resolveDebugConfigurationWithSubstitutedVariables(
    _folder: vscode.WorkspaceFolder | undefined,
    config: vscode.DebugConfiguration,
  ): vscode.ProviderResult<vscode.DebugConfiguration> {
    const settings = vscode.workspace.getConfiguration('nushellDebugger');
    if (config.noDebug) {
      // Run Without Debugging has no use for a recorded history.
      config.timeTravel = false;
    } else if (config.timeTravel === undefined) {
      config.timeTravel = settings.get<boolean>('timeTravel', true);
    }

    // nu-dap reads this as an unsigned integer: a fraction, a negative number
    // or a string fails the whole launch with "bad launch args".
    const maxSteps = Number(
      config.timeTravelMaxSteps ??
        settings.get<number>('timeTravelMaxSteps', 10000),
    );
    config.timeTravelMaxSteps = Number.isFinite(maxSteps)
      ? Math.max(1, Math.floor(maxSteps))
      : 10000;

    return config;
  }
}
