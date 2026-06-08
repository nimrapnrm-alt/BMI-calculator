import { bmiToGaugeAngle, bmiCategory } from '../utils/calculations';

const SEGMENTS = [
  { label: 'Underweight', color: '#60a5fa', start: 0,   end: 50 },
  { label: 'Normal',      color: '#34d399', start: 50,  end: 100 },
  { label: 'Overweight',  color: '#fbbf24', start: 100, end: 130 },
  { label: 'Obese',       color: '#f87171', start: 130, end: 180 },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 180) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function arcPath(cx, cy, r, startDeg, endDeg) {
  const s = polarToCartesian(cx, cy, r, startDeg);
  const e = polarToCartesian(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

export default function BMIGauge({ bmi }) {
  const angle = bmiToGaugeAngle(bmi);
  const cat = bmiCategory(bmi);
  const cx = 150, cy = 130, r = 100;
  const needle = polarToCartesian(cx, cy, r - 10, angle);

  return (
    <div className="gauge-wrapper">
      <svg viewBox="0 0 300 160" className="gauge-svg">
        {SEGMENTS.map((seg) => (
          <path
            key={seg.label}
            d={arcPath(cx, cy, r, seg.start, seg.end)}
            stroke={seg.color}
            strokeWidth="22"
            fill="none"
            strokeLinecap="butt"
          />
        ))}
        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needle.x}
          y2={needle.y}
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <circle cx={cx} cy={cy} r="6" fill="#1e293b" />
        {/* BMI value */}
        <text x={cx} y={cy + 28} textAnchor="middle" fontSize="22" fontWeight="700" fill={cat.color}>
          {bmi.toFixed(1)}
        </text>
      </svg>
      <p className="gauge-label" style={{ color: cat.color }}>
        {cat.label}
      </p>
      <div className="gauge-legend">
        {SEGMENTS.map((seg) => (
          <span key={seg.label} className="legend-item">
            <span className="legend-dot" style={{ background: seg.color }} />
            {seg.label}
          </span>
        ))}
      </div>
    </div>
  );
}
