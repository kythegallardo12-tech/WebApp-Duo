import { AbsoluteFill, Easing, Interactive, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ease = { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };

/** Seconds: quantity typed, order created, stock moves, ledger records it. */
const TYPED = [1.2, 1.5];
const PRESS = 2.6;
const STOCK = [3.6, 4.8];
const LEDGER = 5.4;

const OrderSheet = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const qty = frame < TYPED[0] * fps ? '' : frame < TYPED[1] * fps ? '1' : '12';
  const saving = frame >= PRESS * fps && frame < STOCK[0] * fps;
  const saved = frame >= STOCK[0] * fps;
  return (
    <Interactive.Div name="Order" className="sheet" style={{ opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], ease) }}>
      <div className="title">New order</div>
      <div className="label">Customer</div>
      <div className="box">Elena Rostova</div>
      <div className="label">Product</div>
      <div className="box">Artisan Coffee Beans</div>
      <div className="label">Quantity</div>
      <div className="box" style={{ width: 120, borderColor: frame >= 0.9 * fps && frame < PRESS * fps ? 'var(--accent)' : undefined }}>
        {qty || ' '}
      </div>
      <Interactive.Div
        name="Create button"
        className="create"
        style={{
          background: saving ? 'var(--accent-press)' : saved ? 'var(--success)' : 'var(--accent)',
          scale: interpolate(frame, [PRESS * fps - 3, PRESS * fps, PRESS * fps + 6], [1, 0.97, 1], ease),
        }}
      >
        {saved ? 'Order saved' : saving ? 'Saving…' : 'Create order'}
      </Interactive.Div>
    </Interactive.Div>
  );
};

const StockLedger = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const units = Math.round(interpolate(frame, [STOCK[0] * fps, STOCK[1] * fps], [18, 6], ease));
  return (
    <Interactive.Div name="Stock" className="sheet" style={{ opacity: interpolate(frame, [0.2 * fps, 0.6 * fps], [0, 1], ease), height: 604, boxSizing: 'border-box' }}>
      <div className="title">Artisan Coffee Beans</div>
      <div className="between" style={{ marginTop: 18 }}>
        <span className="figure" style={{ fontSize: 76, lineHeight: 1, color: units <= 15 ? 'var(--warning)' : 'var(--text)' }}>
          {units} units
        </span>
        <span className="muted">Minimum 15</span>
      </div>
      <div className="meter">
        <div
          style={{
            height: '100%',
            width: `${interpolate(frame, [STOCK[0] * fps, STOCK[1] * fps], [60, 20], ease)}%`,
            background: interpolateColors(frame, [STOCK[0] * fps + 6, STOCK[0] * fps + 12], ['#7089bd', '#b06e00']),
          }}
        />
        <div className="tick" />
      </div>

      <div className="rule" />
      <div style={{ overflow: 'hidden', height: interpolate(frame, [LEDGER * fps, (LEDGER + 0.5) * fps], [0, 106], ease) }}>
        <Interactive.Div name="Ledger row" className="row" style={{ opacity: interpolate(frame, [(LEDGER + 0.2) * fps, (LEDGER + 0.7) * fps], [0, 1], ease) }}>
          <div>
            <div>
              Order <span className="mono">ORD-2026-007</span>
            </div>
            <div className="muted">by Store Admin</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="figure" style={{ fontSize: 34, lineHeight: 1.05, color: 'var(--error)' }}>
              −12
            </div>
            <div className="muted">6 left</div>
          </div>
        </Interactive.Div>
      </div>
      <div className="row">
        <div>
          <div>Adjustment</div>
          <div className="muted">Supplier delivery, by Store Admin</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="figure" style={{ fontSize: 34, lineHeight: 1.05, color: 'var(--success)' }}>
            +18
          </div>
          <div className="muted">18 left</div>
        </div>
      </div>
    </Interactive.Div>
  );
};

export const OrderToLedger = () => (
  <AbsoluteFill className="scene" style={{ display: 'grid' }}>
    <OrderSheet />
    <StockLedger />
  </AbsoluteFill>
);
