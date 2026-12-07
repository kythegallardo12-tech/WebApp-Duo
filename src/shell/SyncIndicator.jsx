import { Check, CloudOff, WifiOff, ShieldAlert } from 'lucide-react';
import useStore from '../store/useStore';

const errors = {
  network: [WifiOff, 'Offline, not saved'],
  conflict: [ShieldAlert, 'Conflict, refreshed'],
  forbidden: [CloudOff, 'Not allowed'],
};

/**
 * Save status for optimistic changes.
 * "All changes saved" appears only after the server has confirmed every pending change.
 */
const SyncIndicator = () => {
  const sync = useStore((s) => s.sync);
  const clear = useStore((s) => s.clearSyncError);
  const shared = { role: 'status', 'aria-live': 'polite', 'data-testid': 'sync-status' };

  if (sync.inFlight > 0) {
    return (
      <p className="text-xs text-masthead-muted" {...shared}>
        Saving…
      </p>
    );
  }
  if (sync.error) {
    const [Icon, label] = errors[sync.error.kind] || [CloudOff, 'Not saved'];
    return (
      <button type="button" onClick={clear} title={`${sync.error.message} (click to dismiss)`} className="tag tag-error min-h-9 gap-1.5 pointer-coarse:min-h-11" {...shared}>
        <Icon size={14} aria-hidden="true" />
        {label}
      </button>
    );
  }
  if (sync.lastSavedAt) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-masthead-muted" {...shared}>
        <Check size={14} className="shrink-0 text-masthead-mark" aria-hidden="true" />
        All changes saved
      </p>
    );
  }
  return null;
};

export default SyncIndicator;
