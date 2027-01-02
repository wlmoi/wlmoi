import { Activity, CheckCircle2, Cpu, Eye, Layers } from 'lucide-react'
import type { ShowcaseProject } from '../../data/exhibition'

type DashSpec = {
  header: string
  status: string
  bars: Array<{ label: string; value: string; pct: number; tone: 'orange' | 'blue' | 'mint' }>
  tiles: Array<{ label: string; value: string }>
}

const DASHBOARDS: Record<ShowcaseProject['id'], DashSpec> = {
  gan: {
    header: 'GF180MCU SILICON TELEMETRY',
    status: 'SIGN-OFF PASS',
    bars: [
      { label: 'Result buffer area saved', value: '77% less', pct: 77, tone: 'orange' },
      { label: 'Die area reduction', value: '24% less', pct: 62, tone: 'blue' },
      { label: 'Power reduction', value: '18% less', pct: 54, tone: 'mint' },
    ],
    tiles: [
      { label: 'Peak throughput', value: '0.8 GOPS @ 25 MHz' },
      { label: 'Physical sign-off', value: '0 violations' },
      { label: 'SRAM macros', value: '11 down to 9' },
    ],
  },
  igor: {
    header: 'CYCLONE V FPGA TELEMETRY',
    status: '50 MHZ LOCKED',
    bars: [
      { label: 'Reference vectors verified', value: '256 of 256', pct: 100, tone: 'mint' },
      { label: 'Live Jetson to FPGA UART', value: '98 of 98', pct: 100, tone: 'blue' },
      { label: 'Deterministic latency budget', value: '138.32 us', pct: 86, tone: 'orange' },
    ],
    tiles: [
      { label: 'FPGA inference', value: '138.32 us' },
      { label: 'Mismatches', value: 'Zero' },
      { label: 'Award', value: '2nd PERURI 2026' },
    ],
  },
  iris: {
    header: 'GDSII PHYSICAL LAYOUT MONITOR',
    status: '20 LAYERS',
    bars: [
      { label: 'Geometry density', value: '82,036 polygons', pct: 92, tone: 'orange' },
      { label: 'Active metal and poly layers', value: '20 layer pairs', pct: 80, tone: 'blue' },
      { label: 'RF-to-DC layout capture', value: 'Full GDSII', pct: 100, tone: 'mint' },
    ],
    tiles: [
      { label: 'Die footprint', value: '287.07 x 290.71 um' },
      { label: 'Top cell', value: 'rf_energy_harvester$1' },
      { label: 'Focus', value: 'RF to DC power' },
    ],
  },
  b200: {
    header: 'PYTHON COMPUTER VISION PIPELINE',
    status: 'LIVE TRACKING',
    bars: [
      { label: 'Vehicle detector accuracy', value: 'YOLO11n', pct: 94, tone: 'blue' },
      { label: 'Multi-object ID persistence', value: 'ByteTrack', pct: 90, tone: 'mint' },
      { label: 'Frame-to-ID audit coverage', value: '3-min street feed', pct: 100, tone: 'orange' },
    ],
    tiles: [
      { label: 'Vision stack', value: 'Python + OpenCV' },
      { label: 'Dashboard UI', value: 'Streamlit + Replay' },
      { label: 'Input modes', value: 'Video and Photos' },
    ],
  },
}

export function ExhibitionDashboard({
  projectId,
  pulseKey,
}: {
  projectId: ShowcaseProject['id']
  pulseKey: number
}) {
  const dash = DASHBOARDS[projectId]

  return (
    <div
      key={`${projectId}-${pulseKey}`}
      className={`xed-board ${pulseKey > 0 ? 'is-pulsed' : ''}`}
      aria-label={`${dash.header} summary dashboard`}
    >
      <div className="xed-head">
        <span className="xed-title">
          {projectId === 'gan' ? (
            <Cpu size={13} aria-hidden="true" />
          ) : projectId === 'igor' ? (
            <Activity size={13} aria-hidden="true" />
          ) : projectId === 'b200' ? (
            <Eye size={13} aria-hidden="true" />
          ) : (
            <Layers size={13} aria-hidden="true" />
          )}
          {dash.header}
        </span>
        <span className="xed-status">
          <CheckCircle2 size={12} aria-hidden="true" />
          {dash.status}
        </span>
      </div>

      <div className="xed-bars">
        {dash.bars.map((bar) => (
          <div key={bar.label} className="xed-bar-row">
            <div className="xed-bar-label">
              <span>{bar.label}</span>
              <strong>{bar.value}</strong>
            </div>
            <div className="xed-track" aria-hidden="true">
              <span className={`xed-fill xed-fill--${bar.tone}`} style={{ width: `${bar.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <dl className="xed-tiles">
        {dash.tiles.map((tile) => (
          <div key={tile.label}>
            <dt>{tile.label}</dt>
            <dd>{tile.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
