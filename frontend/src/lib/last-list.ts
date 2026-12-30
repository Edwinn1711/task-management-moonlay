// Remembered while the app is open, so "Back to Tasks" returns to the same view and filters.
let lastListUrl = "/tasks";

export function rememberList(url: string) {
  lastListUrl = url;
}

export function lastList(): string {
  return lastListUrl;
}
