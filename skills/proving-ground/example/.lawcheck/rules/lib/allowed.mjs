/** Packages without any contact with the outside that the inner rings may import, such as a library for decimals. */
export const PURE_PACKAGES = [];

/** What the screens are drawn with, such as a component library. */
export const SCREEN_PACKAGES = [];

/** What a test of behaviour may import from outside the repository. */
export const TEST_PACKAGES = ['node:test', 'node:assert', 'node:assert/strict'];

/**
 * Ports with no simulated side, as '<area>/<port>': 'why its real side does no harm in a simulator'. The simulator
 * takes the real one, through sim/real-sets.ts. Every entry is a decision of the person who owns the project.
 */
export const REAL_ONLY = {};
