import { toast } from "sonner";

interface NotifyOptions {
  description?: string;
}

const SUCCESS_DURATION_MS = 4000;

/**
 * Single owner of the toast rules (docs/design-system.md, Feedback).
 * Components never import `sonner` directly; ESLint enforces it.
 */
export const notify = {
  /** Transient action success: auto-dismisses. */
  success(message: string, options: NotifyOptions = {}): void {
    toast.success(message, { ...options, duration: SUCCESS_DURATION_MS });
  },
  /** Action or server failure: stays until dismissed. */
  error(message: string, options: NotifyOptions = {}): void {
    toast.error(message, { ...options, duration: Infinity, closeButton: true });
  },
};
