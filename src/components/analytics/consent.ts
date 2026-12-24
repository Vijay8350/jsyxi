/** localStorage key holding the visitor's analytics choice: "granted" | "denied". */
export const CONSENT_STORAGE_KEY = "jsyxi-consent";

/** Same-tab change signal (the `storage` event only fires in other tabs). */
export const CONSENT_CHANGE_EVENT = "jsyxi-consent-change";

export type ConsentChoice = "granted" | "denied";
