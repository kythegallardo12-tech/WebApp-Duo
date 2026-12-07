import Notice from './Notice';

/**
 * Tiered loading for real requests (see hooks/useSmartLoader).
 * Under 1 s: nothing | 1–10 s: content-shaped skeleton | over 10 s: progress, or an honest
 * indeterminate bar. Errors show a retry; there is no silent fallback to sample data.
 */
const Bone = ({ className }) => <div className={`skeleton ${className}`} />;
const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i));

const skeletons = {
  figures: (
    <div className="figures">
      {repeat(4, (i) => (
        <div key={i} className="space-y-3">
          <Bone className="h-3 w-2/5" />
          <Bone className="h-7 w-3/5" />
        </div>
      ))}
    </div>
  ),
  rows: (
    <div className="ledger">
      {repeat(6, (i) => (
        <div key={i} className="flex items-center gap-4 py-4">
          <Bone className="size-11" />
          <Bone className="h-4 flex-1" />
          <Bone className="h-4 w-1/4" />
        </div>
      ))}
    </div>
  ),
  tags: (
    <div className="tag-grid">
      {repeat(8, (i) => (
        <div key={i} className="shelf-tag">
          <Bone className="aspect-[4/3]" />
          <div className="space-y-3 p-4">
            <Bone className="h-4 w-3/4" />
            <Bone className="h-7 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  ),
};

const formatTime = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

const Progress = ({ progress, timeLeft, message }) => {
  const known = Number.isFinite(progress);
  return (
    <div className="max-w-md py-12" role="status" aria-live="polite">
      <p className="font-semibold">{message}</p>
      <p className="mt-1 mb-4 text-sm text-muted">
        {known && timeLeft > 0 ? `About ${formatTime(timeLeft)} remaining` : 'This is taking longer than usual. Time remaining is unknown; still waiting for the server.'}
      </p>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={known ? progress : undefined} aria-label={known ? `${progress}% complete` : 'Loading, progress unknown'}>
        {known ? <div style={{ width: `${progress}%` }} /> : <div className="indeterminate" />}
      </div>
    </div>
  );
};

const LoadError = ({ error, onRetry }) => (
  <Notice tone="error">
    <h2 className="text-lg">{error?.kind === 'network' ? 'Cannot reach the server' : 'Could not load this data'}</h2>
    <p className="mt-1">{error?.kind === 'network' ? 'Check your connection, then try again.' : error?.message || 'Something went wrong.'}</p>
    <button type="button" onClick={onRetry} className="btn btn-secondary mt-4">
      Try again
    </button>
  </Notice>
);

/** `loader` is what useSmartLoader returns. */
const Loading = ({ loader, skeleton = 'rows', message = 'Loading…', children }) => {
  const { loadingState, error, refetch, progress, timeLeft } = loader;
  if (loadingState === 'done') return children;
  if (loadingState === 'error') return <LoadError error={error} onRetry={refetch} />;
  if (loadingState === 'idle') return <div className="min-h-48" aria-busy="true" />;
  if (loadingState === 'progress') return <Progress progress={progress} timeLeft={timeLeft} message={message} />;
  return (
    <div aria-busy="true" aria-label="Loading" data-testid="skeleton">
      {skeletons[skeleton]}
    </div>
  );
};

export default Loading;
