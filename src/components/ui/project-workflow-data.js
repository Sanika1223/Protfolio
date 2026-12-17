const blue = '#5267a5';
const green = '#287c74';
const amber = '#956631';
const violet = '#7564a8';
const pink = '#9c5279';

const adidasTopics = [
  'Campaign analysis', 'Customer behavior', 'Shipping operations', 'Sales and products',
  'Payment analysis', 'Business performance', 'Returns analysis', 'Inventory health',
];

export const projectWorkflows = {
  adidas: {
    title: 'Adidas Sales Architecture',
    description: 'Raw data is cleaned and feeds the Power BI dashboard, PostgreSQL and exploratory analysis. SQL and exploratory analysis inform the business findings.',
    height: 372,
    lanes: [
      { title: 'Data preparation', x: 6, width: 888, bottom: 89, color: blue, nodes: [
        [18, 40, 210, 'Raw datasets', 'raw_data/'],
        [269, 40, 210, 'Data cleaning', 'data_cleaning.ipynb'],
        [520, 40, 210, 'Cleaned datasets', 'cleaned_data/'],
      ] },
      { title: 'Reporting', x: 6, y: 103, width: 434, bottom: 184, color: green, nodes: [
        [18, 135, 182, 'Relational data model', 'Adidas_Sales_Analysis.pbix'],
        [240, 135, 184, 'Interactive dashboard', 'Adidas_Sales_Analysis.pbix'],
      ] },
      { title: 'Dashboard user', x: 710, y: 103, width: 184, bottom: 184, color: violet, nodes: [
        [722, 135, 160, 'Business analyst', ''],
      ] },
      { title: 'Business analysis', x: 6, y: 196, width: 888, bottom: 321, color: amber, nodes: [
        [18, 222, 200, 'Exploratory analysis', 'exploratory_data_analysis.ipynb'],
        [520, 108, 120, 'PostgreSQL', ''],
        [675, 222, 205, 'SQL analysis', 'adidas_sales_analysis.sql'],
        ...adidasTopics.map((topic, index) => [18 + index * 108, 280, 102, topic, '']),
      ] },
      { title: 'Findings', x: 6, y: 329, width: 888, bottom: 370, color: pink, nodes: [
        [348, 333, 210, 'Business findings', 'business_insights.md'],
      ] },
    ],
    connections: [
      ['M228 61 H269', '', 0, 0, 0], ['M479 61 H520', '', 0, 0, 1],
      ['M625 81 V94 H109 V135', '', 0, 0, 2], ['M200 153 H240', '', 0, 0, 3], ['M722 156 H424', 'explores', 647, 149, 4],
      ['M625 81 V99 H580 V108', '', 0, 0, 2],
      ['M580 149 V208 H778 V222', '', 0, 0, 4],
      ['M690 81 V189 H118 V222', '', 0, 0, 3],
      ...adidasTopics.map((_, index) => [`M118 263 V271 H${69 + index * 108} V280`, '', 0, 0, 4]),
      ['M69 321 V349 H348', '', 0, 0, 6], ['M880 243 H889 V349 H558', '', 0, 0, 6],
    ],
  },
  loan: {
    title: 'Loan Default Risk Architecture',
    description: 'The loan dataset and data-understanding notebook prepare the Power BI report. The analyst explores the dashboard, which includes a loan overview, borrower risk and loan characteristics.',
    height: 310,
    lanes: [
      { title: 'Loan analysis', x: 6, width: 181, bottom: 101, color: amber, nodes: [
        [18, 43, 157, 'SQL analysis', 'loan_analysis.sql'],
      ] },
      { title: 'Data preparation', x: 202, width: 520, bottom: 101, color: blue, nodes: [
        [214, 43, 160, 'Cleaned dataset', 'loan_default_cleaned.csv'],
        [386, 43, 146, 'Loan dataset', 'loan_default.csv'],
        [544, 43, 166, 'Data understanding', '01_data_understanding.ipynb'],
      ] },
      { title: 'Analyst', x: 738, width: 154, bottom: 101, color: violet, nodes: [
        [750, 43, 130, 'Analyst', ''],
      ] },
      { title: 'Power BI report', x: 202, y: 127, width: 690, bottom: 303, color: green, nodes: [
        [422, 162, 250, 'Interactive dashboard', 'Loan Default Analysis.pbix'],
        [214, 252, 204, 'Loan overview', ''],
        [446, 252, 204, 'Borrower risk', ''],
        [678, 252, 202, 'Loan characteristics', ''],
      ] },
    ],
    connections: [
      ['M627 84 V112 H521 V162', 'prepares analysis', 536, 110, 1],
      ['M815 84 V112 H583 V162', 'explores', 748, 110, 2],
      ['M482 203 V228 H316 V252', 'includes', 326, 224, 4],
      ['M547 203 V252', 'includes', 555, 224, 4],
      ['M613 203 V228 H779 V252', 'includes', 732, 224, 4],
    ],
  },
  healthcare: {
    title: 'Healthcare Operations Workflow',
    description: 'Python generates and cleans hospital CSVs, preserving rejected records and writing validation audits. SQL scripts create the warehouse, load the cleaned data into PostgreSQL and run analytical queries. The Power BI dashboard uses PostgreSQL and DAX measures.',
    height: 330,
    lanes: [
      { title: 'Data preparation', x: 6, width: 206, bottom: 318, color: blue, nodes: [
        [18, 43, 182, 'Generate raw CSVs', 'generate_raw_data.py'],
        [18, 111, 182, 'Python cleaning pipeline', 'clean_data.py'],
        [18, 179, 182, 'Cleaned tables', 'cleaned/'],
      ] },
      { title: 'Validation and audit', x: 247, width: 175, bottom: 318, color: pink, nodes: [
        [258, 43, 152, 'Validation checks', 'clean_data.py'],
        [258, 111, 152, 'Rejected records', 'rejected/'],
        [258, 247, 152, 'Audit outputs', 'docs/'],
      ] },
      { title: 'SQL analytics', x: 456, width: 195, bottom: 318, color: amber, nodes: [
        [467, 43, 173, 'SQL runner and schema', '00_run_all.sql · 01_schema.sql'],
        [467, 111, 173, 'CSV loader', '02_load.sql'],
        [467, 179, 173, 'PostgreSQL warehouse', ''],
        [467, 247, 173, 'Analytical queries', '03_analysis.sql · query_results/'],
      ] },
      { title: 'Power BI reporting', x: 686, width: 208, bottom: 318, color: green, nodes: [
        [698, 43, 184, 'Report build guide', 'BUILD_GUIDE.md'],
        [698, 111, 184, 'DAX measures', 'measures.dax'],
        [698, 179, 184, 'Power BI dashboard', 'Operations and financial KPIs'],
        [698, 247, 184, 'Layout reference', 'dashboard_preview.html'],
      ] },
    ],
    connections: [
      ['M109 84 V111', '', 0, 0, 0],
      ['M109 152 V179', '', 0, 0, 1],
      ['M200 122 H226 V63 H258', '', 0, 0, 1],
      ['M200 136 H258', '', 0, 0, 2],
      ['M334 152 V247', '', 0, 0, 3],
      ['M200 199 H438 V132 H467', '', 0, 0, 3],
      ['M554 84 V111', '', 0, 0, 3],
      ['M554 152 V179', '', 0, 0, 4],
      ['M554 220 V247', '', 0, 0, 5],
      ['M640 199 H698', '', 0, 0, 5],
      ['M790 84 V111', '', 0, 0, 4],
      ['M790 152 V179', '', 0, 0, 5],
      ['M882 267 H888 V70 H882', '', 0, 0, 4],
    ],
  },
};
