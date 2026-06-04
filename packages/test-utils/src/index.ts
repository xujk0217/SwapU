export function createSmokeTestName(workspace: string): string {
  return `swapu:${workspace}:smoke`;
}

export function expectDefined<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error("Expected value to be defined");
  }

  return value;
}
