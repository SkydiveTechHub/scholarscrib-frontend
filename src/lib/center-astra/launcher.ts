/** Off on the Astra page itself, and where there may be no center yet. */
const WITHOUT = ["/center/astra", "/center/onboarding", "/center/join-team"];

export function centerAstraLauncherVisible(pathname: string): boolean {
  return !WITHOUT.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
