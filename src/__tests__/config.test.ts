import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    DISABLE_CTRL_B_ENV,
    MAX_FOREGROUND_SECONDS_ENV,
    foregroundTimeoutMs,
    maxForegroundSeconds,
    isCtrlBShortcutDisabled,
} from "../config.ts";

void describe("Ctrl+B configuration", () => {
    void it("is enabled by default", () => {
        assert.equal(isCtrlBShortcutDisabled({}), false);
    });

    void it("accepts conventional true values", () => {
        for (const value of ["1", "true", "TRUE", " yes ", "on"]) {
            assert.equal(
                isCtrlBShortcutDisabled({ [DISABLE_CTRL_B_ENV]: value }),
                true,
                value
            );
        }
    });

    void it("does not disable Ctrl+B for false or unknown values", () => {
        for (const value of ["", "0", "false", "no", "off", "enabled"]) {
            assert.equal(
                isCtrlBShortcutDisabled({ [DISABLE_CTRL_B_ENV]: value }),
                false,
                value
            );
        }
    });
});

void describe("bash foreground limit", () => {
    const env = (value: string) => ({ [MAX_FOREGROUND_SECONDS_ENV]: value });

    void it("uses the default when no timeout is requested", () => {
        assert.equal(foregroundTimeoutMs(undefined, 120_000, {}), 120_000);
    });

    void it("honours a shorter requested timeout", () => {
        assert.equal(foregroundTimeoutMs(30, 120_000, {}), 30_000);
    });

    void it("lowers a longer requested timeout to 120 seconds by default", () => {
        assert.equal(foregroundTimeoutMs(900, 120_000, {}), 120_000);
    });

    void it("uses the configured maximum", () => {
        assert.equal(foregroundTimeoutMs(900, 120_000, env("600")), 600_000);
        assert.equal(foregroundTimeoutMs(undefined, 120_000, env("60")), 60_000);
    });

    void it("ignores an invalid maximum", () => {
        for (const value of ["", "0", "-5", "abc"]) {
            assert.equal(maxForegroundSeconds(env(value)), 120, value);
        }
    });
});
