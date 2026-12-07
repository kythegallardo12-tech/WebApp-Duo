import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

const icons = { info: Info, warning: AlertTriangle, error: AlertCircle };

/** Inline message. Errors interrupt a screen reader; the rest wait their turn. */
const Notice = ({ tone = 'info', children, ...props }) => {
  const Icon = icons[tone];
  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'} {...props}>
      <Icon size={16} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
};

export default Notice;
