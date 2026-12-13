export type AuthReturnTarget = "main" | "companion";

export function readAuthReturnTarget(search: string): AuthReturnTarget | null {
  const value = new URLSearchParams(search).get("auth_return");
  return value === "main" || value === "companion" ? value : null;
}

export function emailConfirmationRedirect(origin: string, target: AuthReturnTarget): string {
  const url = new URL("/", origin);
  url.searchParams.set("auth_return", target);
  return url.toString();
}

export function cleanAuthCallbackUrl(currentUrl: string, target: AuthReturnTarget): string {
  const url = new URL(currentUrl);
  for (const key of ["auth_return", "code", "error", "error_code", "error_description"]) {
    url.searchParams.delete(key);
  }
  url.hash = target === "companion" ? "#companion" : "";
  return `${url.pathname}${url.search}${url.hash}`;
}
