import type { MonthlyTotals } from '../../api/api.types';
import { buildAxisTicks, formatMonth } from './reports.helpers';

const TEXTS = {
  label: 'Entradas e saídas por mês, em unidades',
  entries: 'Entradas',
  exits: 'Saídas',
};

const WIDTH = 720;
const HEIGHT = 260;
const PLOT = { left: 48, right: 8, top: 12, bottom: 32 };
const PLOT_WIDTH = WIDTH - PLOT.left - PLOT.right;
const PLOT_HEIGHT = HEIGHT - PLOT.top - PLOT.bottom;
const BASELINE = PLOT.top + PLOT_HEIGHT;
const BAR_MAX_WIDTH = 28;
const BAR_GAP = 2;
const BAR_RADIUS = 4;
const SERIES = [
  { key: 'entries', text: TEXTS.entries, className: 'chart-bar entries' },
  { key: 'exits', text: TEXTS.exits, className: 'chart-bar exits' },
] as const;

interface MonthlyChartProps {
  months: MonthlyTotals[];
}

export function MonthlyChart({ months }: MonthlyChartProps) {
  const ticks = buildAxisTicks(
    Math.max(...months.flatMap((month) => [month.entries, month.exits])),
  );
  const top = ticks[ticks.length - 1];
  const band = PLOT_WIDTH / months.length;
  const barWidth = Math.min(BAR_MAX_WIDTH, (band * 0.6 - BAR_GAP) / 2);

  return (
    <figure className="chart">
      <figcaption className="chart-legend">
        {SERIES.map((series) => (
          <span key={series.key} className="chart-legend-item">
            <span className={`chart-swatch ${series.key}`} aria-hidden="true" />
            {series.text}
          </span>
        ))}
      </figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={TEXTS.label}>
        {ticks.map((tick) => {
          const y = BASELINE - (tick / top) * PLOT_HEIGHT;
          return (
            <g key={tick}>
              <line className="chart-grid" x1={PLOT.left} x2={WIDTH - PLOT.right} y1={y} y2={y} />
              <text className="chart-tick" x={PLOT.left - 8} y={y} dy="0.32em" textAnchor="end">
                {tick}
              </text>
            </g>
          );
        })}
        {months.map((month, index) => {
          const center = PLOT.left + band * (index + 0.5);
          return (
            <g key={month.month}>
              {SERIES.map((series, position) => (
                <path
                  key={series.key}
                  className={series.className}
                  d={barPath(
                    center - barWidth - BAR_GAP / 2 + position * (barWidth + BAR_GAP),
                    barWidth,
                    (month[series.key] / top) * PLOT_HEIGHT,
                  )}
                >
                  <title>{`${series.text} em ${formatMonth(month.month)}: ${month[series.key]}`}</title>
                </path>
              ))}
              <text className="chart-tick" x={center} y={BASELINE + 20} textAnchor="middle">
                {formatMonth(month.month)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

function barPath(x: number, width: number, height: number): string {
  const radius = Math.min(BAR_RADIUS, height, width / 2);
  const top = BASELINE - height;
  const right = x + width;
  return [
    `M${x},${BASELINE}`,
    `V${top + radius}`,
    `Q${x},${top} ${x + radius},${top}`,
    `H${right - radius}`,
    `Q${right},${top} ${right},${top + radius}`,
    `V${BASELINE}`,
    'Z',
  ].join(' ');
}
