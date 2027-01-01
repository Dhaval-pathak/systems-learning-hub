import { useState } from 'react';
import { Activity, Cpu, Layers } from 'lucide-react';

const MEMORY_TIERS = [
  { name: 'L1 Cache (SRAM)', latencyNs: 1, size: '32–64 KB', note: 'Sits directly on CPU core' },
  { name: 'L3 Cache (SRAM)', latencyNs: 15, size: '8–64 MB', note: 'Shared across CPU cores' },
  { name: 'Main RAM (DRAM)', latencyNs: 100, size: '8 GB – 1 TB', note: '~100× slower than L1' },
  { name: 'NVMe SSD (Flash)', latencyNs: 100_000, size: '512 GB – 16 TB', note: '~1,000× slower than DRAM (100 µs)' },
  { name: 'Cross-AZ / Network RTT', latencyNs: 1_500_000, size: 'Network', note: '~1.5 ms inside region' },
];

const EVENT_LOOP_STEPS = [
  {
    phase: '1. Call Stack (Sync)',
    code: 'console.log("1: sync start");',
    detail: 'All synchronous code runs immediately to completion before yielding.',
  },
  {
    phase: '2. Microtasks (Promises)',
    code: 'Promise.resolve().then(() => console.log("2: microtask"));',
    detail: 'ALL queued microtasks drain completely right after the Call Stack clears.',
  },
  {
    phase: '3. Render Frame (16.6ms)',
    code: 'requestAnimationFrame(() => paint());',
    detail: 'Browser runs rAF -> Layout -> Paint -> GPU Composite before picking the next macrotask.',
  },
  {
    phase: '4. Macrotask (1 task)',
    code: 'setTimeout(() => console.log("4: macrotask"), 0);',
    detail: 'Picks ONE macrotask, then loops back to drain all Microtasks again.',
  },
];

export function SimulatorsPanel() {
  const [fanoutN, setFanoutN] = useState(20);
  const [tailProbPct, setTailProbPct] = useState(1);
  const [utilizationPct, setUtilizationPct] = useState(75);
  const [eventStep, setEventStep] = useState(0);

  const pSlowOne = tailProbPct / 100;
  const pSlowAny = (1 - Math.pow(1 - pSlowOne, fanoutN)) * 100;
  const rho = Math.min(0.98, utilizationPct / 100);
  const queueWaitMultiplier = (rho / (1 - rho)).toFixed(1);

  return (
    <div className="page-wide">
      <div className="section-header">
        <div>
          <div className="eyebrow">OPTIONAL CALCULATORS</div>
          <h1 className="page-title">Interactive Systems Calculators</h1>
          <p className="page-subtitle">
            Queueing math, memory latency scales, and event-loop execution order.
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem' }}>
          <Activity size={17} color="var(--status-learning)" /> Tail Latency &amp; 80% Utilization Cliff
        </h3>
        <div className="grid-2">
          <div>
            <label style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Parallel Fan-Out Calls (N): <strong>{fanoutN}</strong>
            </label>
            <input
              type="range"
              min={1}
              max={60}
              value={fanoutN}
              onChange={(e) => setFanoutN(Number(e.target.value))}
              style={{ width: '100%', margin: '8px 0 14px' }}
            />

            <label style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Single-Service Slow Probability: <strong>{tailProbPct}%</strong>
            </label>
            <input
              type="range"
              min={0.5}
              max={5}
              step={0.5}
              value={tailProbPct}
              onChange={(e) => setTailProbPct(Number(e.target.value))}
              style={{ width: '100%', margin: '8px 0' }}
            />

            <div className="card" style={{ marginTop: 12, borderColor: 'var(--status-forgot)' }}>
              <div className="kpi-label">Slow Page Probability: 1 - (1 - p)^N</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--status-forgot)' }}>
                {pSlowAny.toFixed(1)}%
              </div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Utilization (ρ): <strong>{utilizationPct}%</strong>
            </label>
            <input
              type="range"
              min={10}
              max={98}
              value={utilizationPct}
              onChange={(e) => setUtilizationPct(Number(e.target.value))}
              style={{ width: '100%', margin: '8px 0 14px' }}
            />

            <div
              className="card"
              style={{ borderColor: utilizationPct >= 80 ? 'var(--status-forgot)' : 'var(--accent-teal)' }}
            >
              <div className="kpi-label">M/M/1 Queue Wait Factor: ρ / (1 - ρ)</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{queueWaitMultiplier}×</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                {utilizationPct >= 80
                  ? 'Past the ~80% utilization cliff — queue wait explodes exponentially.'
                  : 'Healthy headroom below the cliff.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem' }}>
          <Cpu size={17} color="var(--accent)" /> Memory Hierarchy Latency Scale
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {MEMORY_TIERS.map((tier) => {
            const logWidth = Math.min(100, Math.max(6, (Math.log10(tier.latencyNs + 1) / 6.3) * 100));
            return (
              <div key={tier.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: 4 }}>
                  <span>
                    <strong>{tier.name}</strong> · <span style={{ color: 'var(--text-muted)' }}>{tier.size}</span>
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-dim)' }}>{tier.note}</span>
                </div>
                <div className="progress-track" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${logWidth}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem' }}>
          <Layers size={17} color="var(--accent-teal)" /> Browser Event Loop Order
        </h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {EVENT_LOOP_STEPS.map((s, idx) => (
            <button
              key={s.phase}
              className={`btn btn-sm ${eventStep === idx ? 'btn-primary' : ''}`}
              onClick={() => setEventStep(idx)}
            >
              {s.phase}
            </button>
          ))}
        </div>
        <div className="card" style={{ background: 'var(--bg-canvas)' }}>
          <strong>{EVENT_LOOP_STEPS[eventStep].phase}</strong>
          <pre className="code-block">
            <code>{EVENT_LOOP_STEPS[eventStep].code}</code>
          </pre>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 8 }}>
            {EVENT_LOOP_STEPS[eventStep].detail}
          </div>
        </div>
      </div>
    </div>
  );
}
