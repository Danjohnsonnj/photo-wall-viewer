export const pagesBase = "/photo-wall-viewer/";

export function resolveBuildId(
  envSha: string | undefined,
  gitSha: string,
): string {
  const trimmedEnv = envSha?.trim() ?? "";
  if (trimmedEnv !== "") {
    return trimmedEnv;
  }
  return gitSha.trim();
}
