/**
 * How long an operation takes in the simulator: its time on the real machine times one factor. Tests use 0, a demo and
 * clickers something small. An operation can also be held: it starts, stands still and goes on when it is released.
 * This is the one file of the simulator that touches a timer.
 */
export type Pace = {
  /** Says how it went: at once, after its time, or held. */
  take(operation: string): Promise<'at once' | 'timed' | 'held'>;
  /** The next such operation that starts stands still. Two holds are for the next two. */
  hold(operation: string): void;
  /** The one that has stood longest goes on. */
  release(operation: string): void;
  /** Resolves when such an operation stands still. */
  reached(operation: string): Promise<void>;
  /** Resolves when any operation stands still from now on. */
  anyReached(): Promise<void>;
};

type Gate = { reached: PromiseWithResolvers<void>; released: PromiseWithResolvers<void>; taken: boolean };

const onTheClock = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

/** `wait` is how time passes; a test hands in its own and says when it is over. */
export function makePace(times: Record<string, number>, factor: number, wait: (ms: number) => Promise<void> = onTheClock): Pace {
  const gates = new Map<string, Gate[]>();
  let any = Promise.withResolvers<void>();
  const gatesOf = (operation: string) => gates.get(operation) ?? gates.set(operation, []).get(operation) as Gate[];
  const oldest = (operation: string) => {
    const gate = gatesOf(operation)[0];
    if (!gate) throw new Error(`nothing holds ${operation}`);
    return gate;
  };
  return {
    async take(operation) {
      const gate = gatesOf(operation).find(({ taken }) => !taken);
      if (gate) {
        gate.taken = true;
        gate.reached.resolve();
        any.resolve();
        any = Promise.withResolvers<void>();
        await gate.released.promise;
        return 'held';
      }
      const ms = (times[operation] ?? 0) * factor;
      if (ms === 0) return 'at once';
      await wait(ms);
      return 'timed';
    },
    hold(operation) { gatesOf(operation).push({ reached: Promise.withResolvers(), released: Promise.withResolvers(), taken: false }); },
    release(operation) { oldest(operation).released.resolve(); gatesOf(operation).shift(); },
    reached: (operation) => oldest(operation).reached.promise,
    anyReached: () => any.promise,
  };
}
