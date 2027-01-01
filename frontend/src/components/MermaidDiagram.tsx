import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { Maximize2, X } from 'lucide-react';
import { useTrackerStore } from '../store/useTrackerStore';

interface Props {
  chart: string;
  title?: string;
}

export function MermaidDiagram({ chart, title = 'Architecture Diagram' }: Props) {
  const theme = useTrackerStore((s) => s.theme);
  const uid = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [err, setErr] = useState<string>('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function renderChart() {
      if (!chart.trim()) return;
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      const isDark = theme === 'dark';
      const normalizedChart = chart.replace(/<br\s*\/?>/gi, '\n');

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        theme: 'base',
        themeVariables: isDark
          ? {
              darkMode: true,
              background: '#161b22',
              primaryColor: '#1f2937',
              primaryTextColor: '#e6edf3',
              primaryBorderColor: '#58a6ff',
              lineColor: '#8b949e',
              edgeLabelBackground: '#161b22',
              secondaryColor: '#16262e',
              tertiaryColor: '#21262d',
              fontFamily: 'Inter, sans-serif',
              fontSize: '12.5px',
            }
          : {
              darkMode: false,
              background: '#f8fafc',
              primaryColor: '#eaf2ff',
              primaryTextColor: '#1f2328',
              primaryBorderColor: '#0969da',
              lineColor: '#57606a',
              edgeLabelBackground: '#f8fafc',
              secondaryColor: '#e6f4f1',
              tertiaryColor: '#eaeef2',
              fontFamily: 'Inter, sans-serif',
              fontSize: '12.5px',
            },
        flowchart: {
          htmlLabels: false,
          useMaxWidth: true,
          curve: 'basis',
          padding: 24,
          nodeSpacing: 45,
          rankSpacing: 55,
        },
      });

      try {
        const renderId = `mmd_${uid}_${theme}_${Math.random().toString(36).slice(2, 7)}`;
        const result = await mermaid.render(renderId, normalizedChart);
        if (!cancelled) {
          setSvg(result.svg);
          setErr('');
        }
      } catch (e) {
        if (!cancelled) {
          setErr(String(e));
        }
      }
    }
    renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, theme, uid]);

  return (
    <>
      <div className="mermaid-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <span className="kpi-label">{title}</span>
          <button className="btn btn-sm" onClick={() => setExpanded(true)} title="Expand diagram">
            <Maximize2 size={13} /> Expand
          </button>
        </div>
        {err ? (
          <pre className="code-block">
            <code>{chart}</code>
          </pre>
        ) : (
          <div className="mermaid-svg-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
        )}
      </div>

      {expanded && (
        <div className="modal-backdrop" onClick={() => setExpanded(false)}>
          <div
            className="modal-box"
            style={{ maxWidth: 960 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>{title}</strong>
              <button className="icon-btn" onClick={() => setExpanded(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="mermaid-svg-wrap" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </div>
      )}
    </>
  );
}
