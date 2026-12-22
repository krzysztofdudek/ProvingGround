// What the rules have to know of this project. One with a law of its own writes its own names and places here.

/** The types of law.yaml that a rule asks for by name. Lawcheck stops a rule that asks for a type the law does not have. */
export const TYPES = {
  screen: 'screen',
  composition: 'composition',
  port: 'port',
  adapters: ['adapter', 'adapter-of-time-and-chance'],
  simulatedSide: 'simulated-side',
  contract: 'contract',
  simulator: 'simulator',
  realOnly: 'real-only',
  /** Only these may read the environment, such as the key of a test account. Any other type under invented-only is the simulator. */
  tests: ['behaviour-test', 'contract', 'whole-test', 'driver', 'on-demand', 'saved-world'],
};

/** Where the four parts of a port lie. A place that ends with a slash is a folder. A project without areas leaves <area> out. */
export const PLACES = {
  port: 'src/<area>/ports/<port>.ts',
  real: 'src/<area>/adapters/<port>/',
  simulated: 'sim/ports/<area>/<port>.ts',
  contract: 'test/contracts/<area>/<port>.test.ts',
};
