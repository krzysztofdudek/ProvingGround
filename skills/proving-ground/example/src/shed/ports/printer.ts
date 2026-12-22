export type Printer = {
  /** Prints the label that hangs on the hook of a tool that is out. */
  print(label: string): Promise<'printed' | 'away'>;
};
