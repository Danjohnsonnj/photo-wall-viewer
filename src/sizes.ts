export type SizeChoice = "small" | "standard" | "original";

export const defaultSizeChoice: SizeChoice = "standard";

export function resizeLongEdge(choice: SizeChoice): number | null {
  if (choice === "small") {
    return 1280;
  }
  if (choice === "standard") {
    return 2048;
  }
  return null;
}
