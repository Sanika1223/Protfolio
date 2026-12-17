import type { CSSProperties } from 'react';
import './revenueguard-workflow.css';

const inputs = ['Transactions', 'Payments', 'Invoices', 'Refunds', 'Discounts', 'Product costs'];
const stages = [
  ['PostgreSQL', 'Financial data store'],
  ['Automated', 'reconciliation'],
  ['Anomaly detection', '& risk classification'],
  ['AI investigation agent', 'Ollama'],
];
const outputs = [
  ['PDF reports'],
  ['Email alerts'],
  ['Interactive dashboard'],
];

const timing = (step: number) => ({ '--flow-delay': `${step * 0.64}s` }) as CSSProperties;

function Node({ x, y, width, lines, step }: {
  x: number; y: number; width: number; lines: string[]; step: number;
}) {
  const height = lines.length === 1 ? 26 : 42;
  return (
    <g className="revenue-flow-node" style={timing(step)} transform={`translate(${x} ${y})`}>
      <rect width={width} height={height} rx="6" />
      <text x={width / 2} y={height / 2 + 4 - (lines.length - 1) * 7} textAnchor="middle">
        {lines.map((line, i) => <tspan key={line} x={width / 2} dy={i ? 14 : 0}>{line}</tspan>)}
      </text>
    </g>
  );
}

function Edge({ d, step }: { d: string; step: number }) {
  return (
    <g className="revenue-flow-edge" style={timing(step)}>
      <path d={d} />
      <path d={d} pathLength="100" className="revenue-flow-pulse" />
    </g>
  );
}

export default function RevenueGuardWorkflow() {
  return (
    <div className="revenue-workflow-view" tabIndex={0} role="region" aria-label="Scrollable workflow diagram">
      <svg viewBox="0 75 1110 254" role="img" aria-labelledby="revenue-flow-title revenue-flow-desc">
        <title id="revenue-flow-title">RevenueGuard AI financial intelligence pipeline</title>
        <desc id="revenue-flow-desc">
          Financial data sources feed PostgreSQL, followed by automated reconciliation, anomaly detection
          and risk classification, and investigation by the Ollama agent. The workflow produces PDF reports,
          email alerts, and an interactive dashboard.
        </desc>
        {inputs.map((label, index) => {
          const y = 99 + index * 35;
          return <Edge key={label} d={`M134 ${y + 13} C162 ${y + 13}, 151 200, 185 200`} step={0} />;
        })}
        {stages.slice(0, -1).map((lines, index) => {
          const x = 185 + index * 190 + 154;
          return <Edge key={lines[0]} d={`M${x} 200 H${x + 36}`} step={index + 1} />;
        })}
        {outputs.map((lines, index) => {
          const y = 150 + index * 50;
          return <Edge key={lines[0]} d={`M909 200 C942 200 943 ${y}, 963 ${y}`} step={4} />;
        })}
        {inputs.map((label, index) => <Node key={label} x={20} y={99 + index * 35} width={114} lines={[label]} step={0} />)}
        {stages.map((lines, index) => <Node key={lines[0]} x={185 + index * 190} y={179} width={154} lines={lines} step={index + 1} />)}
        {outputs.map((lines, index) => <Node key={lines[0]} x={963} y={137 + index * 50} width={135} lines={lines} step={5} />)}
        <text className="revenue-flow-caption" x="555" y="312" textAnchor="middle">
          Financial data sources → reconciliation → investigation → reports, alerts and dashboard
        </text>
      </svg>
    </div>
  );
}
