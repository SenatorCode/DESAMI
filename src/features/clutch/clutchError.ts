// src/features/clutch/clutchError.ts
import { ErrorCode, parseApiError } from '@/lib/apiError'

/** Turns a failed Clutch fetch into user-facing copy keyed on the backend's error_code. */
export function describeClutchError(error: unknown): { title: string; message: string } {
  const parsed = parseApiError(error)
  switch (parsed.code) {
    case ErrorCode.CLUTCH_GENERATION_FAILED:
      return { title: "We couldn't build your Clutch pack", message: 'Something went wrong while generating it. Please try again.' }
    case ErrorCode.SESSION_NOT_FOUND:
      return { title: 'Session not found', message: 'It may have been deleted.' }
    case ErrorCode.FORBIDDEN_NOT_OWNER:
      return { title: 'No access', message: 'This session belongs to a different account.' }
    default:
      return {
        title: parsed.isNetworkError ? "Can't reach the server" : 'Could not load Clutch Mode',
        message: parsed.message,
      }
  }
}
