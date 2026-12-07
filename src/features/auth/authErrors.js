/** Plain-language message for a failed sign-in or sign-up request. */
export function authErrorMessage(err, action) {
  if (err?.kind === 'network') return 'Can’t reach the StockFlow server. Check your connection and try again.';
  if (err?.kind === 'server') return `The server could not ${action} right now. Try again in a moment.`;
  return err?.message || 'Something went wrong. Try again.';
}

export const EMAIL_HELP = 'Enter a valid email address, like name@company.com.';
