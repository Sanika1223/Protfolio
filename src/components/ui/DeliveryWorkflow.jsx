import React, { useId } from 'react';
import { projectWorkflows } from './project-workflow-data';

const lanes = [
  { title: 'Data preparation', x: 6, width: 184, color: '#7564a8', nodes: [
    [18, 56, 160, 'Logistics CSV', 'Delivery_Logistics.csv'],
    [18, 150, 160, 'Quality checks', '01_data_quality_check.py'],
    [18, 244, 160, 'Cleaned records', 'delivery_data_stage2.csv'],
  ] },
  { title: 'Database loading', x: 214, width: 184, color: '#956631', nodes: [
    [226, 56, 160, 'SQL schema and analysis', 'sql/'],
    [226, 150, 160, 'PostgreSQL store', ''],
    [226, 244, 160, 'CSV importer', 'import_to_neon.py'],
  ] },
  { title: 'Analytics service', x: 422, width: 178, color: '#287c74', nodes: [
    [434, 56, 154, 'Analytics API', 'main.py'],
    [434, 244, 154, 'DB connection', 'database.py'],
  ] },
  { title: 'Dashboard', x: 624, width: 270, color: '#9c5279', nodes: [
    [636, 56, 246, 'Dashboard user', ''],
    [636, 150, 246, 'Interactive dashboard', 'App.jsx'],
    [636, 244, 116, 'Charts and insights', 'App.jsx'],
    [764, 244, 118, 'Filtered CSV export', 'App.jsx'],
  ] },
];

const connections = [
  ['M98 106 V150', 'reads', 107, 130, 0],
  ['M98 200 V244', 'writes', 107, 224, 1],
  ['M178 269 H226', 'loads', 183, 261, 2],
  ['M306 106 V150', 'defines analysis', 315, 130, 1],
  ['M306 244 V200', 'imports', 315, 224, 3],
  ['M386 269 H434', 'connects', 390, 261, 3],
  ['M511 244 V106', 'queries', 519, 226, 4],
  ['M434 286 H409 V175 H386', 'opens DB', 400, 220, 4],
  ['M759 106 V150', 'filters', 768, 130, 5],
  ['M636 164 H615 V81 H588', 'requests', 597, 71, 5],
  ['M588 96 H606 V189 H636', 'returns data', 553, 216, 6],
  ['M694 200 V244', 'renders', 702, 225, 6],
  ['M823 200 V244', 'exports', 831, 225, 7],
  ['M823 294 V309 H597 V108 H588', 'requests CSV', 711, 306, 7],
];

export default function DeliveryWorkflow({ project }) {
  const custom = projectWorkflows[project];
  const columns = custom?.lanes ?? lanes;
  const edges = custom?.connections ?? connections;
  const boxHeight = custom ? 41 : 50;
  const title = custom?.title ?? 'Delivery Performance Architecture';
  const description = custom?.description ?? 'Delivery records go through quality checks and CSV import into PostgreSQL. The analytics API serves the interactive dashboard, charts and filtered CSV exports.';
  const arrow = useId();
  return (
    <span className={`delivery-workflow${custom ? " project-architecture-map" : ""}`}>
      <span className="delivery-workflow-title">{title}</span>
      <svg className="delivery-workflow-map" viewBox={`0 0 900 ${custom?.height ?? 324}`} role="img" aria-label={description}>
        <defs>
          <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="#7564a8" />
          </marker>
        </defs>
        {columns.map(({ title, x, y = 8, width, bottom = 318, color }) => (
          <g key={title} style={{ '--lane-color': color }}>
            <rect className="delivery-lane" x={x} y={y} width={width} height={bottom - y} rx="11" />
            <text className="delivery-lane-title" x={x + 12} y={y + (custom ? 17 : 23)}>{title.toUpperCase()}</text>
          </g>
        ))}
        {edges.map(([path, label, x, y, order]) => (
          <g key={path} style={{ '--delivery-delay': `${order * .68}s` }}>
            <path className="delivery-edge" d={path} markerEnd={`url(#${arrow})`} />
            <path className="delivery-pulse" d={path} pathLength="100" />
            <text className="delivery-edge-label" x={x} y={y}>{label}</text>
          </g>
        ))}
        {columns.flatMap(({ color, nodes }, index) => nodes.map(([x, y, width, title, detail]) => (
          <g key={title} className="delivery-node" style={{ '--lane-color': color, '--delivery-delay': `${index * 1.35}s` }}>
            <rect x={x} y={y} width={width} height={boxHeight} rx="9" />
            <text x={x + 7} y={y + (detail ? 17 : custom ? 24 : 30)}>{custom && width < 110 && title.length > 16 ? <><tspan x={x + 7} dy="-5">{title.slice(0, title.lastIndexOf(" "))}</tspan><tspan x={x + 7} dy="13">{title.slice(title.lastIndexOf(" ") + 1)}</tspan></> : title}</text>
            {detail && <text className="delivery-node-detail" x={x + 7} y={y + (custom ? 29 : 37)}>{detail}</text>}
          </g>
        )))}
      </svg>
      <span className="delivery-workflow-mobile">
        {columns.map(({ title, color, nodes }, index) => (
          <span key={title} style={{ '--lane-color': color, '--delivery-delay': `${index * 1.35}s` }}>
            <strong>{title}</strong>
            <span>{nodes.map((node) => node[3]).join(' → ')}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
