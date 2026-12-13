// The narrow database interface the data layer receives by injection, like
// callClaude. The app passes node-postgres; tests pass PGlite.
export type Db = {
  query: <Row = Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ) => Promise<{ rows: Row[] }>;
  // Runs a script of one or more statements without parameters.
  exec: (sql: string) => Promise<void>;
};
