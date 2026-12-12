/** Environment variable that leaves Pi's built-in Ctrl+B binding untouched. */
export const DISABLE_CTRL_B_ENV = "PI_PATTY_BG_TASKS_DISABLE_CTRL_B";

const TRUE_VALUES = new Set(["1", "true", "yes", "on"]);

/** Resolve whether the extension should skip its Ctrl+B shortcut registration. */
export function isCtrlBShortcutDisabled(
    env: Readonly<Record<string, string | undefined>> = process.env
): boolean {
    const value = env[DISABLE_CTRL_B_ENV];
    return value !== undefined && TRUE_VALUES.has(value.trim().toLowerCase());
}

/** Environment variable that sets the longest a `bash` call may stay in the foreground, in seconds. */
export const MAX_FOREGROUND_SECONDS_ENV = "PI_PATTY_BG_TASKS_MAX_FOREGROUND_SECONDS";

export const DEFAULT_MAX_FOREGROUND_SECONDS = 120;

/** Resolve the longest a `bash` call may stay in the foreground before it is backgrounded. */
export function maxForegroundSeconds(
    env: Readonly<Record<string, string | undefined>> = process.env
): number {
    const value = Number(env[MAX_FOREGROUND_SECONDS_ENV]?.trim() || NaN);
    return Number.isFinite(value) && value > 0 ? value : DEFAULT_MAX_FOREGROUND_SECONDS;
}

/**
 * How long a `bash` call stays in the foreground: the requested `timeout`
 * (or the default), never more than the configured maximum.
 */
export function foregroundTimeoutMs(
    requestedSeconds: number | undefined,
    defaultMs: number,
    env: Readonly<Record<string, string | undefined>> = process.env
): number {
    const requestedMs =
        requestedSeconds && requestedSeconds > 0 ? requestedSeconds * 1000 : defaultMs;
    return Math.min(requestedMs, maxForegroundSeconds(env) * 1000);
}
