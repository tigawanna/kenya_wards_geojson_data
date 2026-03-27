export function setupLog(...args: unknown[]): void {
  if (process.env.SQLITE_SETUP_VERBOSE === "0") {
    return;
  }
  if (process.env.SQLITE_SETUP_VERBOSE === "1") {
    console.log(...args);
    return;
  }
  if (process.env.VITEST === "true") {
    return;
  }
  console.log(...args);
}
