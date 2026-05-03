import type { ConfirmationResult } from "firebase/auth";

let _confirmation: ConfirmationResult | null = null;

export function setPendingConfirmation(c: ConfirmationResult): void {
  _confirmation = c;
}

export function getPendingConfirmation(): ConfirmationResult | null {
  return _confirmation;
}

export function clearPendingConfirmation(): void {
  _confirmation = null;
}
