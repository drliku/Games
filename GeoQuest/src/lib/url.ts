/** Small URL helpers so quiz settings can be passed in the query string (?d=hard&n=20&start=1). */
export function currentSearchParams(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

/** Removes ?start=1 from the address bar so a refresh returns to the setup screen. */
export function clearStartParam() {
  const params = currentSearchParams();
  if (!params.has("start")) return;
  params.delete("start");
  const qs = params.toString();
  window.history.replaceState(window.history.state, "", window.location.pathname + (qs ? `?${qs}` : ""));
}
