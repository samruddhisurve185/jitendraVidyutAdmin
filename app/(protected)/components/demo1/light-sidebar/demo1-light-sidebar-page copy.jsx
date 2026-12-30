import { Fragment, useState } from 'react';
import {
  Toolbar,
  ToolbarHeading,
  ToolbarActions,
} from '@/layouts/demo1/components/toolbar';
import { Demo1LightSidebarContent } from './';
import { Container } from '@/components/common/container';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';
import {
  Check, Clock, X, Users, Store, Trophy, Upload,
  Eye, AlertTriangle, CalendarDays,
} from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

// ─── Color Palette ───────────────────────────
const P = {
  purple: '#7AB87A',   // Sage Green      — primary brand accent
  green: '#C97B5A',   // Terracotta      — secondary warm
  red: '#D96A6A',   // Muted Red       — alerts / RTO
  yellow: '#C8A055',   // Warm Gold       — warnings
  blue: '#7A9EB5',   // Slate Blue      — info
  pink: '#B88A9E',   // Dusty Mauve     — wishlist
  teal: '#5EA89A',   // Sage Teal       — progress
  orange: '#C47848',   // Warm Ochre      — return / reorder
  indigo: '#8A88B8',   // Muted Slate     — filler
};

const categories = ['Yoga', 'Pilates', 'Recovery', 'Spin', 'Run Clubs', 'Sound Healing', 'Wellness Event', 'Multi Studios'];
const marchDays = Array.from({ length: 19 }, (_, i) => `Mar ${i + 1}`);

// ─── Shared table styles ──────────────────────────────────────
const TH = {
  padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600,
  color: '#8A7F72', textTransform: 'uppercase', letterSpacing: '.7px',
  background: '#F5F0E8', borderBottom: '1px solid #E8DFD0', whiteSpace: 'nowrap',
};
const TD = { padding: '12px 16px', whiteSpace: 'nowrap', fontSize: 13, color: '#1A1814', verticalAlign: 'middle' };

// ─── Expiring Partners Data ───────────────────────────────────
const expiringPartners = [
  { regType: 'Studio', business: 'Flow Studio Mumbai', display: 'Flow Studio', category: 'Yoga', package: 'Premium', planType: 'Paid', status: 'Active', expiry: '28 Mar 2026', daysLeft: 2 },
  { regType: 'Freelancer', business: 'Reform Pilates BKC', display: 'Reform Pilates', category: 'Pilates', package: 'Growth', planType: 'Free Trial', status: 'Active', expiry: '30 Mar 2026', daysLeft: 4 },
  { regType: 'Studio', business: 'Chill Recovery Lounge', display: 'Chill Recovery', category: 'Recovery', package: 'Premium', planType: 'Paid', status: 'Active', expiry: '31 Mar 2026', daysLeft: 5 },
  { regType: 'Freelancer', business: 'SpinHub Lower Parel', display: 'SpinHub', category: 'Spin', package: 'Basic', planType: 'Free Trial', status: 'Active', expiry: '02 Apr 2026', daysLeft: 7 },
  { regType: 'Studio', business: 'Mumbai Trail Runners', display: 'MTR Club', category: 'Run Clubs', package: 'Growth', planType: 'Paid', status: 'Active', expiry: '05 Apr 2026', daysLeft: 10 },
  { regType: 'Freelancer', business: 'Resonance Sound Bar', display: 'Resonance', category: 'Sound Healing', package: 'Premium', planType: 'Paid', status: 'Active', expiry: '08 Apr 2026', daysLeft: 13 },
  { regType: 'Community', business: 'Zen Wellness Collective', display: 'Zen Collective', category: 'Wellness Event', package: 'Basic', planType: 'Free Trial', status: 'Expired', expiry: '20 Mar 2026', daysLeft: 0 },
  { regType: 'Studio', business: 'The Space Bandra', display: 'The Space', category: 'Multi Studios', package: 'Growth', planType: 'Paid', status: 'Expired', expiry: '15 Mar 2026', daysLeft: 0 },
];

// ─── Reusable Components ──────────────────────────────────────
function SectionDivider({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', fontSize: 11, fontWeight: 700, color: '#8A7F72', textTransform: 'uppercase', letterSpacing: 1 }}>
      <div style={{ flex: 1, height: 1, background: '#E8DFD0' }} />{children}<div style={{ flex: 1, height: 1, background: '#E8DFD0' }} />
    </div>
  );
}

function ChartCard({ children, style = {} }) {
  return (
    <div style={{ background: '#FFFDF8', borderRadius: 14, padding: 20, boxShadow: '0 2px 20px rgba(74,122,88,0.08)', border: '1px solid #E8DFD0', minWidth: 0, overflow: 'hidden', ...style }}>
      {children}
    </div>
  );
}

function SectionHeader({ title, dotColor, right = null }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}>
      <div style={{ fontSize: 15, fontWeight: 600, color: '#1A1814', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor, flexShrink: 0, display: 'inline-block' }} />
        {title}
      </div>
      {right && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>{right}</div>}
    </div>
  );
}

function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ border: `1px solid ${active ? '#4A7A58' : '#E8DFD0'}`, borderRadius: 8, padding: '5px 12px', fontSize: 12, color: active ? '#fff' : '#8A7F72', background: active ? '#4A7A58' : '#FFFDF8', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
      {label}
    </button>
  );
}

function FilterSelect({ options, value, onChange }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{ border: '1px solid #E8DFD0', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: '#1A1814', background: '#FFFDF8', cursor: 'pointer', fontFamily: 'inherit' }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Badge({ children, type }) {
  const map = {
    green: { background: '#E6F4EC', color: '#2E6E42' },
    red: { background: '#FAE8E8', color: '#B84040' },
    yellow: { background: '#F7EDD8', color: '#8C6020' },
    blue: { background: '#E3EEF5', color: '#2E5E78' },
    purple: { background: '#E8F2E8', color: '#4A7A58' },
    orange: { background: '#F5E8DC', color: '#8C4820' },
    pink: { background: '#F2E8EE', color: '#7A4860' },
  };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', ...map[type] }}>
      {children}
    </span>
  );
}

// ─── Grid CSS ─────────────────────────────────────────────────
const GRID_STYLES = `
  .dash-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .dash-grid2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .dash-grid3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .dash-cat-chart-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 16px;
  }
  .dash-payout-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px;
  }
  @media (max-width: 1100px) {
    .dash-kpi-grid    { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dash-grid3       { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dash-payout-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 768px) {
    .dash-kpi-grid       { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dash-grid2          { grid-template-columns: 1fr; }
    .dash-grid3          { grid-template-columns: 1fr; }
    .dash-cat-chart-grid { grid-template-columns: 1fr; }
    .dash-payout-grid    { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .dash-kpi-grid { grid-template-columns: 1fr; }
  }
  /* Thin scrollbar for category list */
  .cat-scroll::-webkit-scrollbar { width: 4px; }
  .cat-scroll::-webkit-scrollbar-track { background: #F5F0E8; border-radius: 4px; }
  .cat-scroll::-webkit-scrollbar-thumb { background: #C8B89A; border-radius: 4px; }
`;

function InjectStyles() {
  return <style>{GRID_STYLES}</style>;
}

// ─── Main Component ───────────────────────────────────────────
export function Demo1LightSidebarPage() {
  const [monthlyMonth, setMonthlyMonth] = useState('3');
  const [expiryFilter, setExpiryFilter] = useState('all');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const handleStartDateSelect = (date) => {
    setStartDate(date ?? null);
    if (date && endDate && isAfter(date, endDate)) setEndDate(null);
  };
  const handleEndDateSelect = (date) => setEndDate(date ?? null);

  // ── Consistent summary numbers ────────────────────────────
  const totalPartners = 200;
  const pendingCount = 80;
  const inReviewCount = 20;
  const approvedCount = 100;
  // Payouts: 2.4 + 3.2 + 1.8 + 3.2 = 10.6 L
  const classPayoutAmt = '₹2.4 L';
  const eventPayoutAmt = '₹3.2 L';
  const packagePayoutAmt = '₹1.8 L';
  const discoveryAmt = '₹1.2 L';
  const totalRevDisplay = '₹10.6 L';

  // ── Chart data ────────────────────────────────────────────
  // Daily bars — proportional to KPI totals (sum ≈ 200 total leads over march)
  const approvedData = [8, 7, 10, 9, 12, 11, 13, 10, 12, 14, 11, 13, 12, 13, 14, 15, 13, 15, 16];
  const pendingData = [3, 4, 2, 5, 3, 4, 5, 3, 4, 6, 4, 5, 5, 4, 3, 4, 5, 4, 5];
  const inreviewData = [1, 1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1];
  const rejectedData = [0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1];

  const premiumRev = [8, 6, 5, 3, 2, 7, 8, 3];
  const growthRev = [6, 5, 4, 3, 2, 5, 6, 2];
  const basicRev = [3, 3, 2, 1, 1, 2, 3, 1];

  const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

  const monthlyChartData = {
    labels: marchDays,
    datasets: [
      { label: 'Pending', data: pendingData, backgroundColor: P.green, borderRadius: 4, stack: 'a' },
      { label: 'Approved', data: approvedData, backgroundColor: P.purple, borderRadius: 4, stack: 'a' },
      { label: 'In Review', data: inreviewData, backgroundColor: P.yellow, borderRadius: 4, stack: 'a' },
      { label: 'Rejected', data: rejectedData, backgroundColor: P.red, borderRadius: 4, stack: 'a' },
    ],
  };
  const monthlyOpts = { ...base, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 45, minRotation: 45 } }, y: { grid: { color: '#EDE5D8' }, beginAtZero: true } } };

  const approvalStatusData = {
    labels: ['Pending', 'Approved', 'In Review', 'Rejected'],
    datasets: [{ data: [pendingCount, approvedCount, inReviewCount, totalPartners - pendingCount - approvedCount - inReviewCount], backgroundColor: [P.green, P.purple, P.yellow, P.red], borderWidth: 0, hoverOffset: 6 }],
  };
  const donutOpts = { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } } } };

  const packageStatusData = {
    labels: ['Free Lead', 'Free Trial', 'Paid', 'Expired'],
    datasets: [{ data: [60, 20, 100, 20], backgroundColor: [P.yellow, P.green, P.purple, P.red], borderWidth: 0, hoverOffset: 6 }],
  };
  const packageDonutOpts = { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 10, padding: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } } } };

  const catSalesData = {
    labels: categories,
    datasets: [{ label: 'Partners', data: [8, 6, 4, 3, 2, 7, 8, 3], backgroundColor: [P.purple, P.green, P.red, P.yellow, P.blue, P.indigo, P.pink, P.orange], borderRadius: 6 }],
  };
  const catSalesOpts = { ...base, scales: { x: { grid: { display: false } }, y: { grid: { color: '#EDE5D8' } } } };

  const catPieData = {
    labels: ['With Discovery Pass', 'Without Pass'],
    datasets: [{ data: [41, 59], backgroundColor: [P.purple, P.green], borderWidth: 0, hoverOffset: 8 }],
  };
  const pieOpts = (pos) => ({ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: pos, labels: { boxWidth: 8, padding: 8, font: { size: 10 } } }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}%` } } } });

  const categoryPackageData = {
    labels: categories,
    datasets: [
      { label: 'Premium', data: premiumRev, borderColor: P.purple, backgroundColor: 'rgba(122,184,122,0.1)', fill: true, tension: 0.4, pointRadius: 4, borderWidth: 2.5 },
      { label: 'Growth', data: growthRev, borderColor: P.green, backgroundColor: 'rgba(201,123,90,0.1)', fill: true, tension: 0.4, pointRadius: 4, borderWidth: 2.5 },
      { label: 'Basic', data: basicRev, borderColor: P.red, backgroundColor: 'rgba(217,106,106,0.1)', fill: true, tension: 0.4, pointRadius: 4, borderWidth: 2.5 },
    ],
  };
  const categoryPackageOpts = { ...base, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: '#EDE5D8' } } } };

  const funnelData = {
    labels: ['Premium', 'Growth', 'Basic'],
    datasets: [{ label: 'Partners', data: [40, 50, 10], backgroundColor: [P.purple, P.blue, P.green], borderRadius: 6 }],
  };
  const funnelOpts = { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.parsed.x} partners` } } }, scales: { x: { grid: { color: '#EDE5D8' } }, y: { grid: { display: false } } } };

  const partnerPackagePieData = {
    labels: ['Premium', 'Growth', 'Basic'],
    datasets: [{ data: [40, 50, 10], backgroundColor: [P.purple, P.green, P.red], borderWidth: 0, hoverOffset: 8 }],
  };

  // ── Layout ────────────────────────────────────────────────
  const s = {
    content: { padding: '24px 28px', flex: 1, overflowX: 'hidden', boxSizing: 'border-box', minWidth: 0, maxWidth: '100%' },
    headerBand: {
      background: 'radial-gradient(circle at 85% 0%, rgba(74, 122, 88, 0.45), rgba(20, 18, 14, 0.97))',
      borderRadius: 14, padding: '20px 24px', marginBottom: 24,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
    },
    kpiCard: {
      background: '#FFFDF8', borderRadius: 14, padding: '18px 20px',
      boxShadow: '0 2px 20px rgba(74,122,88,0.08)', border: '1px solid #E8DFD0',
      display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', overflow: 'hidden', minWidth: 0,
    },
    mb24: { marginBottom: 24 },
  };

  const kpiCards = [
    { label: "Today's Partners", value: totalPartners, sub: '↑ 50 vs yesterday', trend: '+33.3%', trendUp: true, Icon: Users, color: '#7AB87A', pastel: '#E8F2E8', textColor: '#2E6E42' },
    { label: 'Pending Approval', value: pendingCount, sub: '↓ 40 vs yesterday', trend: '-33.3%', trendUp: false, Icon: Clock, color: '#7A9EB5', pastel: '#E3EEF5', textColor: '#2E5E78' },
    { label: 'In Review', value: inReviewCount, sub: '↑ 10 vs yesterday', trend: '+100%', trendUp: true, Icon: X, color: '#D96A6A', pastel: '#FAE8E8', textColor: '#B84040' },
    { label: 'Approved Partners', value: approvedCount, sub: '↑ 10 vs yesterday', trend: '+11.1%', trendUp: true, Icon: Check, color: '#C97B5A', pastel: '#F5E8DC', textColor: '#8C4820' },
  ];

  const legendItems = (items) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#8A7F72' }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
          {item.label}
        </div>
      ))}
    </div>
  );

  const KpiRow = ({ cards }) => (
    <div className="dash-kpi-grid">
      {cards.map((card, i) => (
        <div key={i} style={s.kpiCard}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, borderRadius: '50%', background: card.color, opacity: 0.12, transform: 'translate(20px,-20px)', pointerEvents: 'none' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: card.pastel, color: card.textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <card.Icon size={18} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, background: card.trendUp ? '#E8F2E8' : '#FAE8E8', color: card.trendUp ? '#2E6E42' : '#B84040', whiteSpace: 'nowrap' }}>
              {card.trendUp ? '↑' : '↓'} {card.trend}
            </span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#1A1814', marginTop: 2 }}>{card.value}</div>
          <div style={{ fontSize: 12, color: '#574e42', fontWeight: 500 }}>{card.label}</div>
          <div style={{ fontSize: 11, color: '#8A7F72' }}>{card.sub}</div>
        </div>
      ))}
    </div>
  );

  // Filtered expiry list
  const filteredPartners = expiryFilter === 'expired'
    ? expiringPartners.filter(p => p.status === 'Expired')
    : expiryFilter === 'expiring'
      ? expiringPartners.filter(p => p.status === 'Active')
      : expiringPartners;

  return (
    <Fragment>
      <InjectStyles />
      <Container>

        {/* Toolbar */}
        <Toolbar>
          <ToolbarHeading title="Dashboard" description="" />
          {/* <ToolbarActions>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">From</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-[150px] justify-start text-left font-normal text-xs">
                      <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                      {startDate ? format(startDate, 'dd MMM yyyy') : <span className="text-muted-foreground">Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={startDate ?? undefined} onSelect={handleStartDateSelect} initialFocus disabled={(date) => endDate ? isAfter(date, endDate) : false} />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">To</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 w-[150px] justify-start text-left font-normal text-xs">
                      <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                      {endDate ? format(endDate, 'dd MMM yyyy') : <span className="text-muted-foreground">Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar mode="single" selected={endDate ?? undefined} onSelect={handleEndDateSelect} initialFocus disabled={(date) => startDate ? isBefore(date, startDate) : false} />
                  </PopoverContent>
                </Popover>
              </div>
              <Button className="h-9 px-6 text-xs" disabled={!startDate || !endDate}>Find</Button>
            </div>
          </ToolbarActions> */}
        </Toolbar>

        <div style={{ overflowX: 'hidden', maxWidth: '100%' }}>
          <div style={s.content}>

            {/* ── Header Band ─────────────────────────────── */}
            <div style={s.headerBand}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <Store size={20} color="#fff" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Somewhr — Somewhr to be–always</h3>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, margin: '4px 0 0' }}>
                    {startDate && endDate
                      ? `${format(startDate, 'dd MMM yyyy')} – ${format(endDate, 'dd MMM yyyy')} | FY 2025–26`
                      : 'Real-time data as of 25 Mar 2026, 10:42 AM IST | FY 2025–26'}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                {[
                  { val: totalRevDisplay, label: 'Total Revenue' },
                  { val: totalPartners, label: 'Total Partners' },
                  { val: `${approvedCount}`, label: 'Active Partners' },
                ].map((item, i) => (
                  <div key={i} style={{ textAlign: 'right' }}>
                    <div style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>{item.val}</div>
                    <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── KPI Row ──────────────────────────────────── */}
            <KpiRow cards={kpiCards} />

            {/* ── Expiring & Expired Partners ──────────────── */}
            <SectionDivider>Expiring &amp; Expired Partners</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Partner Package Expiry Tracker" dotColor={P.red}
                right={<>
                  <input type="text" placeholder="Search partner..." style={{ border: '1px solid #E8DFD0', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontFamily: 'inherit', width: 160, background: '#FFFDF8', color: '#1A1814' }} />
                  <FilterBtn label="All" active={expiryFilter === 'all'} onClick={() => setExpiryFilter('all')} />
                  <FilterBtn label="Expiring" active={expiryFilter === 'expiring'} onClick={() => setExpiryFilter('expiring')} />
                  <FilterBtn label="Expired" active={expiryFilter === 'expired'} onClick={() => setExpiryFilter('expired')} />
                  <button style={{ background: '#4A7A58', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                    <Upload size={13} /> Export
                  </button>
                </>}
              />

              {/* Critical alert strip */}
              <div style={{ background: '#FAE8E8', border: '1px solid #F0C0C0', borderRadius: 10, padding: '10px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 500, color: '#B84040', flexWrap: 'wrap' }}>
                <AlertTriangle size={14} />
                <span><strong>3 partners</strong> have packages expiring within 5 days — send renewal reminders now.</span>
              </div>

              <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <table style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Business Name', 'Display Name', 'Category', 'Package', 'Status', 'Expiry Date', 'Days Left', 'Action'].map(h => (
                        <th key={h} style={TH}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPartners.map((row, i) => {
                      const isExpired = row.status === 'Expired';
                      const isCritical = row.daysLeft <= 5 && !isExpired;
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #E8DFD0', background: isExpired ? '#FFF8F8' : isCritical ? '#FFFBF5' : 'transparent' }}>
                          <td style={TD}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <span style={{ fontWeight: 600 }}>{row.business}</span>
                              {row.regType}
                            </div>
                          </td>
                          <td style={TD}>{row.display}</td>
                          <td style={TD}><Badge type="blue">{row.category}</Badge></td>
                          <td style={TD}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <Badge type={row.package === 'Premium' ? 'purple' : row.package === 'Growth' ? 'green' : 'yellow'}>
                                {row.package}
                              </Badge>
                              <span style={{ fontSize: 12, fontWeight: 700, color: row.planType === 'Free Trial' ? '#8C4820' : '#2E6E42' }}>{row.planType}</span>
                            </div>
                          </td>
                          <td style={TD}>
                            <Badge type={isExpired ? 'red' : isCritical ? 'orange' : 'green'}>
                              {isExpired ? 'Expired' : 'Active'}
                            </Badge>
                          </td>
                          <td style={TD}>{row.expiry}</td>
                          <td style={TD}>
                            {isExpired
                              ? <span style={{ fontSize: 12, fontWeight: 700, color: '#B84040' }}>Expired</span>
                              : <span style={{ fontSize: 12, fontWeight: 700, color: isCritical ? '#C47848' : '#2E6E42' }}>{row.daysLeft} day{row.daysLeft !== 1 ? 's' : ''}</span>
                            }
                          </td>
                          <td style={TD}>
                            <button style={{ background: isExpired ? '#FAE8E8' : isCritical ? '#F5E8DC' : '#E8F2E8', color: isExpired ? '#B84040' : isCritical ? '#8C4820' : '#2E6E42', border: 'none', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                              {isExpired ? 'Renew Now' : isCritical ? 'Remind Now' : 'Send Reminder'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </ChartCard>

            {/* ── Date Range Filter  ──────────────── */}
            <div style={{ marginBottom: 32 }}>
              <SectionHeader
                title="Date Range Filter"
                dotColor={P.teal}
                right={
                  <div className="flex items-center gap-3 flex-wrap justify-end">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">From</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="h-9 w-[145px] justify-start text-left font-normal text-xs">
                            <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                            {startDate ? format(startDate, 'dd MMM yyyy') : <span className="text-muted-foreground">Start date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={startDate ?? undefined}
                            onSelect={handleStartDateSelect}
                            initialFocus
                            disabled={(date) => endDate ? isAfter(date, endDate) : false}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">To</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="h-9 w-[145px] justify-start text-left font-normal text-xs">
                            <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                            {endDate ? format(endDate, 'dd MMM yyyy') : <span className="text-muted-foreground">End date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                          <Calendar
                            mode="single"
                            selected={endDate ?? undefined}
                            onSelect={handleEndDateSelect}
                            initialFocus
                            disabled={(date) => startDate ? isBefore(date, startDate) : false}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <Button
                      className="h-9 px-6 text-xs"
                      disabled={!startDate || !endDate}
                      onClick={() => console.log('Date filter applied:', startDate, endDate)}
                    >
                      Apply
                    </Button>

                    {(startDate || endDate) && (
                      <Button
                        variant="ghost"
                        className="h-9 px-4 text-xs"
                        onClick={() => {
                          setStartDate(null);
                          setEndDate(null);
                        }}
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                }
              />
            </div>

            {/* ── Monthly Partner Activity ─────────────────── */}
            <SectionDivider>Monthly Partner Activity</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Daily Partner Leads" dotColor={P.teal}
              // right={
              //   <FilterSelect value={monthlyMonth} onChange={setMonthlyMonth} options={[{ value: '3', label: 'March 2026' }, { value: '2', label: 'February 2026' }, { value: '1', label: 'January 2026' }]} />
              // }
              />
              <div style={{ height: 280 }}><Bar data={monthlyChartData} options={monthlyOpts} /></div>
              {legendItems([{ color: P.purple, label: 'Approved' }, { color: P.green, label: 'Pending' }, { color: P.yellow, label: 'In Review' }, { color: P.red, label: 'Rejected' }])}
            </ChartCard>

            {/* ── Status Analysis ──────────────────────────── */}
            <SectionDivider>Status Analysis</SectionDivider>
            <div className="dash-grid2">
              <ChartCard>
                <SectionHeader title="Approval Status Breakdown" dotColor={P.teal} />
                <div style={{ height: 220 }}><Doughnut data={approvalStatusData} options={donutOpts} /></div>
              </ChartCard>
              <ChartCard>
                <SectionHeader title="Package Status Breakdown" dotColor={P.orange} />
                <div style={{ height: 220 }}><Doughnut data={packageStatusData} options={packageDonutOpts} /></div>
              </ChartCard>
            </div>

            {/* ── Payout & Commissions ─────────────────────── */}
            <SectionDivider>Payout &amp; Commissions</SectionDivider>
            <ChartCard style={s.mb24}>
              <div className="dash-payout-grid">
                {/* Class Payout */}
                <div style={{ background: '#FBF5EE', borderRadius: 12, padding: 16, border: '1px solid #EDD8C0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1814' }}>Class Payout</div>
                  <div style={{ fontSize: 11, color: '#8A7F72', lineHeight: 1.5 }}>Earnings from booked classes.</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div><div style={{ fontSize: 20, fontWeight: 700, color: '#C47848' }}>{classPayoutAmt}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Total Payout</div></div>
                    <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#C47848' }}>18%</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Commission</div></div>
                  </div>
                  <div style={{ height: 5, background: '#EDE5D8', borderRadius: 10, overflow: 'hidden' }}>
                    <div style={{ width: '55%', height: '100%', background: '#C47848', borderRadius: 10 }} />
                  </div>
                  <button style={{ background: '#F5E8DC', color: '#8C4820', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content' }}>
                    <Eye size={12} /> View Details
                  </button>
                </div>
                {/* Event Payout */}
                <div style={{ background: '#FBF4F8', borderRadius: 12, padding: 16, border: '1px solid #EDD5E5', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1814' }}>Event Payout</div>
                  <div style={{ fontSize: 11, color: '#8A7F72', lineHeight: 1.5 }}>Revenue from hosted events.</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div><div style={{ fontSize: 20, fontWeight: 700, color: '#B88A9E' }}>{eventPayoutAmt}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Total Payout</div></div>
                    <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#B88A9E' }}>22%</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Commission</div></div>
                  </div>
                  <div style={{ height: 5, background: '#EDE5D8', borderRadius: 10, overflow: 'hidden' }}>
                    <div style={{ width: '75%', height: '100%', background: '#B88A9E', borderRadius: 10 }} />
                  </div>
                  <button style={{ background: '#F2E8EE', color: '#7A4860', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content' }}>
                    <Eye size={12} /> View Details
                  </button>
                </div>
                {/* Package Payout */}
                <div style={{ background: '#FBF5EE', borderRadius: 12, padding: 16, border: '1px solid #EDD8C0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1814' }}>Package Payout</div>
                  <div style={{ fontSize: 11, color: '#8A7F72', lineHeight: 1.5 }}>Subscription &amp; package earnings.</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div><div style={{ fontSize: 20, fontWeight: 700, color: '#C47848' }}>{packagePayoutAmt}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Total Payout</div></div>
                    <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#C47848' }}>15%</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Commission</div></div>
                  </div>
                  <div style={{ height: 5, background: '#EDE5D8', borderRadius: 10, overflow: 'hidden' }}>
                    <div style={{ width: '42%', height: '100%', background: '#C47848', borderRadius: 10 }} />
                  </div>
                  <button style={{ background: '#F5E8DC', color: '#8C4820', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content' }}>
                    <Eye size={12} /> View Details
                  </button>
                </div>
                {/* Discovery Pass */}
                <div style={{ background: '#F4F8F4', borderRadius: 12, padding: 16, border: '1px solid #D0E4D4', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1814' }}>Discovery Pass</div>
                  <div style={{ fontSize: 11, color: '#8A7F72', lineHeight: 1.5 }}>Visibility &amp; discovery revenue.</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div><div style={{ fontSize: 20, fontWeight: 700, color: '#4A7A58' }}>{discoveryAmt}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Total Payout</div></div>
                    <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#4A7A58' }}>12%</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Commission</div></div>
                  </div>
                  <div style={{ height: 5, background: '#EDE5D8', borderRadius: 10, overflow: 'hidden' }}>
                    <div style={{ width: '75%', height: '100%', background: '#4A7A58', borderRadius: 10 }} />
                  </div>
                  <button style={{ background: '#E8F2E8', color: '#2E6E42', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content' }}>
                    <Eye size={12} /> View Details
                  </button>
                </div>
              </div>
            </ChartCard>

            {/* ── Category Analytics ───────────────────────── */}
            <SectionDivider>Category Analytics</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Category Package Performance" dotColor={P.teal}
                right={
                  <FilterSelect options={[{ value: 'all', label: 'All Packages' }, { value: 'premium', label: 'Premium' }, { value: 'growth', label: 'Growth' }, { value: 'basic', label: 'Basic' }]} value="all" onChange={() => { }} />
                }
              />
              <div style={{ height: 260 }}><Line data={categoryPackageData} options={categoryPackageOpts} /></div>
              {legendItems([{ color: P.purple, label: 'Premium' }, { color: P.green, label: 'Growth' }, { color: P.red, label: 'Basic' }])}
            </ChartCard>

            <ChartCard style={s.mb24}>
              <SectionHeader title="Category Wise Discovery Pass Partners" dotColor={P.teal}
                // right={
                //   <FilterSelect options={[{ value: 'mar', label: 'March 2026' }, { value: 'q1', label: 'Q1 FY26' }, { value: 'fy', label: 'FY 2025–26' }]} value="mar" onChange={() => { }} />
                // }
              />
              <div className="dash-cat-chart-grid">
                <div style={{ height: 280 }}><Bar data={catSalesData} options={catSalesOpts} /></div>
                <div style={{ height: 280 }}><Pie data={catPieData} options={pieOpts('bottom')} /></div>
              </div>
              {legendItems([{ color: P.purple, label: 'Yoga' }, { color: P.green, label: 'Pilates' }, { color: P.red, label: 'Recovery' }, { color: P.yellow, label: 'Spin' }, { color: P.blue, label: 'Run Clubs' }, { color: P.indigo, label: 'Sound Healing' }, { color: P.pink, label: 'Wellness Event' }, { color: P.orange, label: 'Multi Studios' }])}
            </ChartCard>

            {/* ── Package Analytics ────────────────────────── */}
            <SectionDivider>Package Analytics</SectionDivider>
            <div className="dash-grid3">

              {/* Top Categories — 4 rows visible, rest scroll */}
              <ChartCard>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Trophy size={15} color="#C8A055" /> Top Categories by Revenue
                  </div>
                  {/* <Badge type="yellow">This Month</Badge> */}
                </div>
                <div className="cat-scroll" style={{ overflowY: 'auto', maxHeight: 224 }}>
                  {[
                    { rank: '1', rankBg: '#E8F2E8', rankColor: '#4A7A58', name: 'Yoga', rev: '₹8.4 L' },
                    { rank: '2', rankBg: '#E3EEF5', rankColor: '#2E5E78', name: 'Pilates', rev: '₹6.2 L' },
                    { rank: '3', rankBg: '#EEF5F0', rankColor: '#2E6E42', name: 'Recovery', rev: '₹4.8 L' },
                    { rank: '4', rankBg: '#F7EDD8', rankColor: '#8C6020', name: 'Spin', rev: '₹3.6 L' },
                    { rank: '5', rankBg: '#F2E8EE', rankColor: '#7A4860', name: 'Run Clubs', rev: '₹2.9 L' },
                    { rank: '6', rankBg: '#F5E8DC', rankColor: '#8C4820', name: 'Sound Healing', rev: '₹2.4 L' },
                    { rank: '7', rankBg: '#F2E8EE', rankColor: '#7A4860', name: 'Wellness Event', rev: '₹1.8 L' },
                    { rank: '8', rankBg: '#FDECE8', rankColor: '#B84040', name: 'Multi Studios', rev: '₹1.2 L' },
                  ].map((p, i, arr) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid #E8DFD0' : 'none' }}>
                      <div style={{ width: 26, height: 26, background: p.rankBg, color: p.rankColor, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{p.rank}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                        <div style={{ fontSize: 11, color: '#8A7F72' }}>Wellness</div>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#4A7A58', flexShrink: 0 }}>{p.rev}</div>
                    </div>
                  ))}
                </div>
              </ChartCard>

              <ChartCard>
                <SectionHeader title="Package Lifecycle Funnel" dotColor={P.teal} />
                <div style={{ height: 220 }}><Bar data={funnelData} options={funnelOpts} /></div>
              </ChartCard>

              <ChartCard>
                <SectionHeader title="Partner Package Distribution" dotColor={P.teal} />
                <div style={{ height: 280 }}><Pie data={partnerPackagePieData} options={pieOpts('bottom')} /></div>
              </ChartCard>
            </div>

          </div>
        </div>
      </Container>

      <Container>
        <Demo1LightSidebarContent />
      </Container>
    </Fragment>
  );
}