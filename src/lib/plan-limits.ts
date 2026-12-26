/**
 * Plan limit rules shared by metering, the customer panel, admin and the pricing pages.
 * Pure (no database) so it is safe to import from client components.
 *
 * Widgets: paid plans offer "unlimited" widgets, stored as a fair-use cap (UNLIMITED_WIDGETS),
 * because publishing compares live widgets against `maxWidgets` and 0 would block every publish.
 *
 * Views (F-LIMIT): past `maxMonthlyViews` the jsyxi badge is forced on. Widgets then pause for the
 * rest of the period at the plan's pause point: the limit itself when `hardViewCutoff` is on (the
 * Free plan), otherwise PAID_PAUSE_MULTIPLIER × the limit (a safety stop for paid plans).
 */
export const UNLIMITED_WIDGETS = 1000;
export const PAID_PAUSE_MULTIPLIER = 3;

export function isUnlimitedWidgets(maxWidgets: number): boolean {
  return maxWidgets >= UNLIMITED_WIDGETS;
}

/** "Unlimited" for the fair-use cap, otherwise the number. */
export function formatWidgetLimit(maxWidgets: number): string {
  return isUnlimitedWidgets(maxWidgets) ? "Unlimited" : maxWidgets.toLocaleString("en-IN");
}

/** Views at which widgets stop rendering until the next period; null when the plan sets no view limit. */
export function viewPausePoint(maxMonthlyViews: number, pauseAtLimit: boolean): number | null {
  if (maxMonthlyViews <= 0) return null;
  return pauseAtLimit ? maxMonthlyViews : maxMonthlyViews * PAID_PAUSE_MULTIPLIER;
}

/** Paused once the period's counted views reach the pause point (so Free serves exactly its allowance). */
export function isPaused(used: number, pausePoint: number | null): boolean {
  return pausePoint !== null && used >= pausePoint;
}
