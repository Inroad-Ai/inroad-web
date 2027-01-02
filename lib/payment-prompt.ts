/** Any request can be refused for payment, from any screen, so the API client announces it
 * here and one dialog in the dashboard answers. */

const CODES = ["out_of_credits", "pro_required"];
const listeners = new Set<(message: string) => void>();

export function announceRefusal(code: unknown, message: unknown): void {
  if (!CODES.includes(String(code)) || typeof message !== "string") return;
  listeners.forEach((listener) => listener(message));
}

export function onRefusal(listener: (message: string) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
