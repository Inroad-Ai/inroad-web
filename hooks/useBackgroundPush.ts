"use client";

/**
 * Fires a browser notification when the tab is hidden and the user has granted permission.
 * Pure helper: no React state, safe during SSR.
 */
export function pushWhenHidden(title: string, body: string, onClickHref: string | null): void {
  if (typeof window === "undefined") return;
  if (!("Notification" in window)) return;
  if (document.visibilityState === "visible") return;
  if (Notification.permission !== "granted") return;
  try {
    const note = new Notification(title, { body, tag: onClickHref ?? undefined });
    if (onClickHref) {
      note.onclick = () => {
        window.focus();
        window.location.assign(onClickHref);
        note.close();
      };
    }
  } catch {
    // Some browsers reject without a service worker on mobile; quietly skip.
  }
}

/** Asks for permission if the user has not answered yet. Returns the final permission. */
export async function requestPushPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) return "denied";
  if (Notification.permission !== "default") return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}
