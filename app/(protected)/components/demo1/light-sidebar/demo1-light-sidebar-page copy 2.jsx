import { Fragment, useState } from 'react';
import { Toolbar, ToolbarHeading } from '@/layouts/demo1/components/toolbar';
import { Demo1LightSidebarContent } from './';
import { Container } from '@/components/common/container';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';
import { Check, Clock, X, Users, Store, Trophy, Upload, Eye, AlertTriangle, CalendarDays, Loader2, EyeIcon } from 'lucide-react';
import { format, isAfter, isBefore } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useDashboardStats, useExpiringPartners, useFilteredDashboardStats } from '@/data/dashboard-api';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const P = { purple: '#7AB87A', green: '#C97B5A', red: '#D96A6A', yellow: '#C8A055', blue: '#7A9EB5', pink: '#B88A9E', teal: '#5EA89A', orange: '#C47848', indigo: '#8A88B8' };
const PKG_COLORS = ['#7AB87A', '#C97B5A', '#D96A6A', '#C8A055', '#7A9EB5', '#B88A9E', '#5EA89A', '#C47848'];
function pkgColor(idx) { return PKG_COLORS[idx % PKG_COLORS.length]; }
function formatCurrency(n = 0) {
  if (n >= 10_00_000) return `₹${(n / 10_00_000).toFixed(1)} L`;
  if (n >= 1_000) return `₹${(n / 1_000).toFixed(1)}K`;
  return `₹${n.toFixed(0)}`;
}
const TH = { padding: '11px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#8A7F72', textTransform: 'uppercase', letterSpacing: '.7px', background: '#F5F0E8', borderBottom: '1px solid #E8DFD0', whiteSpace: 'nowrap' };
const TD = { padding: '12px 16px', whiteSpace: 'nowrap', fontSize: 13, color: '#1A1814', verticalAlign: 'middle' };
const baseOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };
const GRID_STYLES = `
  .dash-kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:24px}
  .dash-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:24px}
  .dash-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:24px}
  .dash-cat-chart-grid{display:grid;grid-template-columns:2fr 1fr;gap:16px}
  .dash-payout-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
  @media(max-width:1100px){.dash-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dash-grid3{grid-template-columns:repeat(2,minmax(0,1fr))}.dash-payout-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:768px){.dash-kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dash-grid2{grid-template-columns:1fr}.dash-grid3{grid-template-columns:1fr}.dash-cat-chart-grid{grid-template-columns:1fr}.dash-payout-grid{grid-template-columns:1fr}}
  @media(max-width:480px){.dash-kpi-grid{grid-template-columns:1fr}}
  .cat-scroll::-webkit-scrollbar{width:4px}.cat-scroll::-webkit-scrollbar-track{background:#F5F0E8;border-radius:4px}.cat-scroll::-webkit-scrollbar-thumb{background:#C8B89A;border-radius:4px}
`;

function InjectStyles() { return <style>{GRID_STYLES}</style>; }
function Spinner() { return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 80 }}><Loader2 size={22} color="#4A7A58" style={{ animation: 'spin 1s linear infinite' }} /><style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style></div>; }
function Empty({ text = 'No data.' }) { return <div style={{ textAlign: 'center', color: '#8A7F72', padding: 40, fontSize: 13 }}>{text}</div>; }
function SectionDivider({ children }) { return <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', fontSize: 11, fontWeight: 700, color: '#8A7F72', textTransform: 'uppercase', letterSpacing: 1 }}><div style={{ flex: 1, height: 1, background: '#E8DFD0' }} />{children}<div style={{ flex: 1, height: 1, background: '#E8DFD0' }} /></div>; }
function ChartCard({ children, style = {} }) { return <div style={{ background: '#FFFDF8', borderRadius: 14, padding: 20, boxShadow: '0 2px 20px rgba(74,122,88,0.08)', border: '1px solid #E8DFD0', minWidth: 0, overflow: 'hidden', ...style }}>{children}</div>; }
function SectionHeader({ title, dotColor, right = null }) { return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 8, flexWrap: 'wrap' }}><div style={{ fontSize: 15, fontWeight: 600, color: '#1A1814', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor, flexShrink: 0, display: 'inline-block' }} />{title}</div>{right && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>{right}</div>}</div>; }
function FilterBtn({ label, active, onClick }) { return <button onClick={onClick} style={{ border: `1px solid ${active ? '#4A7A58' : '#E8DFD0'}`, borderRadius: 8, padding: '5px 12px', fontSize: 12, color: active ? '#fff' : '#8A7F72', background: active ? '#4A7A58' : '#FFFDF8', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>{label}</button>; }
function Badge({ children, type }) { const map = { green: { background: '#E6F4EC', color: '#2E6E42' }, red: { background: '#FAE8E8', color: '#B84040' }, yellow: { background: '#F7EDD8', color: '#8C6020' }, blue: { background: '#E3EEF5', color: '#2E5E78' }, purple: { background: '#E8F2E8', color: '#4A7A58' }, orange: { background: '#F5E8DC', color: '#8C4820' }, pink: { background: '#F2E8EE', color: '#7A4860' } }; return <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', ...map[type] }}>{children}</span>; }
function LegendItems({ items }) { return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>{items.map((item, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#8A7F72' }}><div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />{item.label}</div>)}</div>; }
const donutOpts = (pos = 'right') => ({ responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { display: true, position: pos, labels: { boxWidth: 10, padding: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } } } });
const pieOpts = (pos = 'bottom') => ({ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: pos, labels: { boxWidth: 8, padding: 8, font: { size: 10 } } }, tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}` } } } });

// ══════════════════════════════════════════════════════════════════════════════
export function Demo1LightSidebarPage() {
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  console.log(firstOfMonth);

  const [startDate, setStartDate] = useState(firstOfMonth);
  const [endDate, setEndDate] = useState(today);
  const [appliedFrom, setAppliedFrom] = useState(firstOfMonth);
  const [appliedTo, setAppliedTo] = useState(today);

  const [expiryFilter, setExpiryFilter] = useState('all');

  const { data: staticData, isLoading: staticLoading } = useDashboardStats();
  const { data: expiringData, isLoading: expiringLoading } = useExpiringPartners(14);
  const { data: filteredData, isLoading: filteredLoading } = useFilteredDashboardStats({ from: appliedFrom, to: appliedTo });

  const handleApply = () => { setAppliedFrom(startDate); setAppliedTo(endDate); };
  const handleClear = () => { setStartDate(null); setEndDate(null); setAppliedFrom(null); setAppliedTo(null); };

  // Static
  const totalRevenue = staticData?.totalRevenue ?? 0;
  const totalPartners = staticData?.totalPartners ?? 0;
  const activePartners = staticData?.activePartners ?? 0;
  const todaysLeads = staticData?.todaysLeads ?? {};
  const payoutData = staticData?.payoutCommissions ?? {};
  const topCategories = staticData?.topCategoriesRevenue ?? [];
  const todayApproved = todaysLeads?.Approved ?? 0;
  const todayPending = todaysLeads?.Pending ?? 0;
  const todayInReview = todaysLeads?.['In Review'] ?? 0;
  const todayRejected = todaysLeads?.Rejected ?? 0;
  const todayTotal = todayApproved + todayPending + todayInReview + (todaysLeads?.Rejected ?? 0);
  const payoutBreakdown = payoutData?.breakdown ?? { class: {}, event: {}, user_package: {}, discovery_usage: {} };

  // Filtered
  const dailyLeads = filteredData?.dailyPartnerLeads ?? [];
  const approvalBreak = filteredData?.approvalStatusBreakdown ?? {};
  const pkgBreakdown = filteredData?.packageStatusBreakdown ?? [];
  const catPkgPerf = filteredData?.categoryPackagePerformance ?? [];
  const discoveryData = filteredData?.discoveryPassPartners ?? {};
  const funnelRaw = filteredData?.packageLifecycleFunnel ?? [];
  const distPackages = filteredData?.packageDistribution?.packages ?? [];

  // Expiry
  const expiryList = expiringData?.list ?? [];
  const criticalCount = expiryList.filter(p => !p.isExpired && p.daysLeft <= 5).length;
  const filteredExpiry = expiryFilter === 'expired' ? expiryList.filter(p => p.isExpired)
    : expiryFilter === 'expiring' ? expiryList.filter(p => !p.isExpired)
      : expiryList;

  // Chart data
  const dailyChartData = { labels: dailyLeads.map(d => d.date), datasets: [{ label: 'Pending', data: dailyLeads.map(d => d.Pending), backgroundColor: P.green, borderRadius: 4, stack: 'a' }, { label: 'Approved', data: dailyLeads.map(d => d.Approved), backgroundColor: P.purple, borderRadius: 4, stack: 'a' }, { label: 'In Review', data: dailyLeads.map(d => d['In Review']), backgroundColor: P.yellow, borderRadius: 4, stack: 'a' }, { label: 'Rejected', data: dailyLeads.map(d => d.Rejected), backgroundColor: P.red, borderRadius: 4, stack: 'a' }] };
  const dailyOpts = { ...baseOpts, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 45, minRotation: 45 } }, y: { grid: { color: '#EDE5D8' }, beginAtZero: true } } };
  const approvalChartData = { labels: ['Pending', 'Approved', 'In Review', 'Rejected'], datasets: [{ data: [approvalBreak.Pending ?? 0, approvalBreak.Approved ?? 0, approvalBreak['In Review'] ?? 0, approvalBreak.Rejected ?? 0], backgroundColor: [P.green, P.purple, P.yellow, P.red], borderWidth: 0, hoverOffset: 6 }] };
  const PKG_STATUS_COLOR = { 'Free Lead': P.yellow, 'Free Trial': P.green, 'Paid': P.purple, 'Expired': P.red };
  const pkgBreakdownFiltered = pkgBreakdown.filter(d => d.count > 0);
  const pkgStatusChartData = {
    labels: pkgBreakdownFiltered.map(d => d.status || 'Unknown'),
    datasets: [{
      data: pkgBreakdownFiltered.map(d => d.count),
      backgroundColor: pkgBreakdownFiltered.map(d => PKG_STATUS_COLOR[d.status] ?? P.blue),
      borderWidth: 0, hoverOffset: 6,
    }]
  };
  const catPerfCategories = [...new Set(catPkgPerf.map(d => d.category))];
  const catPerfPackages = [...new Set(catPkgPerf.map(d => d.packageName))];
  const catPerfColors = [P.purple, P.green, P.red, P.yellow, P.blue, P.pink];
  const catPerfChartData = {
    labels: catPerfCategories,
    datasets: catPerfPackages.map((pkg, i) => ({
      label: pkg,
      data: catPerfCategories.map(cat => catPkgPerf.find(d => d.category === cat && d.packageName === pkg)?.count ?? 0),
      borderColor: catPerfColors[i % catPerfColors.length],
      backgroundColor: catPerfColors[i % catPerfColors.length] + '20',
      fill: true, tension: 0.4, pointRadius: 4, borderWidth: 2.5,
    }))
  };
  const catPerfOpts = { ...baseOpts, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: '#EDE5D8' } } } };
  const discSummary = discoveryData?.summary ?? { total: 0, discoveryPass: 0, withoutPass: 0 };
  const discCategories = discoveryData?.categories ?? [];
  const discBarData = { labels: discCategories.map(d => d.category), datasets: [{ label: 'Discovery Pass', data: discCategories.map(d => d.discoveryPass), backgroundColor: P.purple, borderRadius: 6 }, { label: 'Without Pass', data: discCategories.map(d => d.withoutPass), backgroundColor: P.green, borderRadius: 6 }] };
  const discPieData = { labels: ['With Discovery Pass', 'Without Pass'], datasets: [{ data: [discSummary.discoveryPass, discSummary.withoutPass], backgroundColor: [P.purple, P.green], borderWidth: 0, hoverOffset: 8 }] };
  const funnelChartData = {
    labels: funnelRaw.map(d => d.packageName),
    datasets: [
      {
        label: 'Revenue',
        data: funnelRaw.map(d => d.totalRevenue ?? 0),
        backgroundColor: funnelRaw.map((_, i) => pkgColor(i)),
        borderRadius: 6,
      },
    ],
  };
  const funnelOpts = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => {
            const d = funnelRaw[ctx.dataIndex];
            return [
              `Revenue: ${formatCurrency(d?.totalRevenue ?? 0)}`,
              `Partners: ${d?.partnerCount ?? 0}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: '#EDE5D8' },
        ticks: { callback: val => formatCurrency(val) },
      },
      y: { grid: { display: false } },
    },
  };
  const distPieData = { labels: distPackages.map(d => `${d.packageName} (${d.percentage}%)`), datasets: [{ data: distPackages.map(d => d.partnerCount), backgroundColor: distPackages.map((_, i) => pkgColor(i)), borderWidth: 0, hoverOffset: 8 }] };

  const s = {
    content: { padding: '24px 28px', flex: 1, overflowX: 'hidden', boxSizing: 'border-box', minWidth: 0, maxWidth: '100%' },
    headerBand: { background: 'radial-gradient(circle at 85% 0%, rgba(74,122,88,0.45), rgba(20,18,14,0.97))', borderRadius: 14, padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
    kpiCard: { background: '#FFFDF8', borderRadius: 14, padding: '18px 20px', boxShadow: '0 2px 20px rgba(74,122,88,0.08)', border: '1px solid #E8DFD0', display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', overflow: 'hidden', minWidth: 0 },
    mb24: { marginBottom: 24 },
  };

  const kpiCards = [
    { label: "Approved Today", value: todayApproved, Icon: Users, color: '#7AB87A', pastel: '#E8F2E8', textColor: '#2E6E42' },
    { label: 'Pending Approval', value: todayPending, Icon: Clock, color: '#7A9EB5', pastel: '#E3EEF5', textColor: '#2E5E78' },
    { label: 'In Review', value: todayInReview, Icon: EyeIcon, color: '#D96A6A', pastel: '#FAE8E8', textColor: '#B84040' },
    { label: 'Rejected Today', value: todayRejected, Icon: X, color: '#C97B5A', pastel: '#F5E8DC', textColor: '#8C4820' },
  ];

  return (
    <Fragment>
      <InjectStyles />
      <Container>
        <Toolbar><ToolbarHeading title="Dashboard" description="" /></Toolbar>
        <div style={{ overflowX: 'hidden', maxWidth: '100%' }}>
          <div style={s.content}>

            {/* Header Band */}
            <div style={s.headerBand}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <Store size={20} color="#fff" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Somewhr — Somewhr to be–always</h3>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, margin: '4px 0 0' }}>
                    {appliedFrom && appliedTo ? `${format(new Date(appliedFrom), 'dd MMM yyyy')} – ${format(new Date(appliedTo), 'dd MMM yyyy')}` : `Real-time as of ${format(new Date(), 'dd MMM yyyy, hh:mm a')} IST`}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                {[{ val: staticLoading ? '…' : formatCurrency(totalRevenue), label: 'Total Revenue' }, { val: staticLoading ? '…' : totalPartners, label: 'Total Partners' }, { val: staticLoading ? '…' : activePartners, label: 'Active Partners' }].map((item, i) => (
                  <div key={i} style={{ textAlign: 'right' }}>
                    <div style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>{item.val}</div>
                    <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* KPI Cards */}
            <div className="dash-kpi-grid">
              {kpiCards.map((card, i) => (
                <div key={i} style={s.kpiCard}>
                  <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, borderRadius: '50%', background: card.color, opacity: .12, transform: 'translate(20px,-20px)', pointerEvents: 'none' }} />
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: card.pastel, color: card.textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <card.Icon size={18} />
                  </div>
                  {staticLoading ? <Spinner /> : <><div style={{ fontSize: 24, fontWeight: 700, color: '#1A1814', marginTop: 2 }}>{card.value}</div><div style={{ fontSize: 12, color: '#574e42', fontWeight: 500 }}>{card.label}</div></>}
                </div>
              ))}
            </div>

            {/* Expiry Table */}
            <SectionDivider>Expiring &amp; Expired Partners</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Partner Package Expiry Tracker" dotColor={P.red}
                right={<>
                  <FilterBtn label="All" active={expiryFilter === 'all'} onClick={() => setExpiryFilter('all')} />
                  <FilterBtn label="Expiring" active={expiryFilter === 'expiring'} onClick={() => setExpiryFilter('expiring')} />
                  <FilterBtn label="Expired" active={expiryFilter === 'expired'} onClick={() => setExpiryFilter('expired')} />
                  <button style={{ background: '#4A7A58', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}><Upload size={13} /> Export</button>
                </>}
              />
              {!expiringLoading && criticalCount > 0 && (
                <div style={{ background: '#FAE8E8', border: '1px solid #F0C0C0', borderRadius: 10, padding: '10px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 500, color: '#B84040', flexWrap: 'wrap' }}>
                  <AlertTriangle size={14} /><strong>{criticalCount} partner{criticalCount !== 1 ? 's' : ''}</strong>&nbsp;expiring within 5 days — send renewal reminders now.
                </div>
              )}
              {expiringLoading ? <Spinner /> : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', minWidth: 900, borderCollapse: 'collapse' }}>
                    <thead><tr>{['Business Name', 'Display Name', 'Category', 'Package', 'Status', 'Expiry Date', 'Days Left', 'Action'].map(h => <th key={h} style={TH}>{h}</th>)}</tr></thead>
                    <tbody>
                      {filteredExpiry.length === 0
                        ? <tr><td colSpan={8} style={{ ...TD, textAlign: 'center', color: '#8A7F72', padding: 32 }}>No records found.</td></tr>
                        : filteredExpiry.map((row, i) => {
                          const isExp = row.isExpired; const isCrit = !isExp && row.daysLeft <= 5;
                          return (
                            <tr key={i} style={{ borderBottom: '1px solid #E8DFD0', background: isExp ? '#FFF8F8' : isCrit ? '#FFFBF5' : 'transparent' }}>
                              <td style={TD}><div style={{ fontWeight: 600 }}>{row.businessName || '—'}</div><div style={{ fontSize: 11, color: '#8A7F72' }}>{row.registrationType}</div></td>
                              <td style={TD}>{row.displayName || '—'}</td>
                              <td style={TD}><Badge type="blue">{row.category || 'N/A'}</Badge></td>
                              <td style={TD}><div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><Badge type="purple">{row.packageName || '—'}</Badge><span style={{ fontSize: 11, fontWeight: 700, color: row.paymentType === 'free' ? '#8C4820' : '#2E6E42' }}>{row.paymentType === 'free' ? 'Free Trial' : 'Paid'}</span></div></td>
                              <td style={TD}><Badge type={isExp ? 'red' : isCrit ? 'orange' : 'green'}>{isExp ? 'Expired' : 'Active'}</Badge></td>
                              <td style={TD}>{row.endDate ? format(new Date(row.endDate), 'dd MMM yyyy') : '—'}</td>
                              <td style={TD}>{isExp ? <span style={{ fontSize: 12, fontWeight: 700, color: '#B84040' }}>Expired</span> : <span style={{ fontSize: 12, fontWeight: 700, color: isCrit ? '#C47848' : '#2E6E42' }}>{row.daysLeft}d</span>}</td>
                              <td style={TD}><button style={{ background: isExp ? '#FAE8E8' : isCrit ? '#F5E8DC' : '#E8F2E8', color: isExp ? '#B84040' : isCrit ? '#8C4820' : '#2E6E42', border: 'none', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>{isExp ? 'Renew Now' : isCrit ? 'Remind Now' : 'Send Reminder'}</button></td>
                            </tr>
                          );
                        })
                      }
                    </tbody>
                  </table>
                </div>
              )}
            </ChartCard>

            {/* Date Filter */}
            <div style={s.mb24}>
              <SectionHeader title="Date Range Filter" dotColor={P.teal}
                right={
                  <div className="flex items-center gap-3 flex-wrap justify-end">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">From</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="h-9 w-[145px] justify-start text-left font-normal text-xs">
                            <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                            {startDate ? format(startDate, 'dd MMM yyyy') : <span className="text-muted-foreground">Start date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={startDate ?? undefined} onSelect={d => { setStartDate(d ?? null); if (d && endDate && isAfter(d, endDate)) setEndDate(null); }} initialFocus disabled={d => endDate ? isAfter(d, endDate) : false} />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">To</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="h-9 w-[145px] justify-start text-left font-normal text-xs">
                            <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
                            {endDate ? format(endDate, 'dd MMM yyyy') : <span className="text-muted-foreground">End date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                          <Calendar mode="single" selected={endDate ?? undefined} onSelect={d => setEndDate(d ?? null)} initialFocus disabled={d => startDate ? isBefore(d, startDate) : false} />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <Button className="h-9 px-6 text-xs" disabled={!startDate || !endDate} onClick={handleApply}>Apply</Button>
                    {(startDate || endDate) && <Button variant="ghost" className="h-9 px-4 text-xs" onClick={handleClear}>Clear</Button>}
                  </div>
                }
              />
            </div>

            {/* Daily Leads */}
            <SectionDivider>Partner Activity</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Daily Partner Leads" dotColor={P.teal} />
              {filteredLoading ? <Spinner /> : dailyLeads.length === 0 ? <Empty text="No data for selected range." /> : (
                <><div style={{ height: 280 }}><Bar data={dailyChartData} options={dailyOpts} /></div>
                  <LegendItems items={[{ color: P.purple, label: 'Approved' }, { color: P.green, label: 'Pending' }, { color: P.yellow, label: 'In Review' }, { color: P.red, label: 'Rejected' }]} /></>
              )}
            </ChartCard>

            {/* Status Analysis */}
            <SectionDivider>Status Analysis</SectionDivider>
            <div className="dash-grid2">
              <ChartCard><SectionHeader title="Approval Status Breakdown" dotColor={P.teal} />{filteredLoading ? <Spinner /> : <div style={{ height: 220 }}><Doughnut data={approvalChartData} options={donutOpts()} /></div>}</ChartCard>
              <ChartCard><SectionHeader title="Package Status Breakdown" dotColor={P.orange} />{filteredLoading ? <Spinner /> : pkgBreakdown.length === 0 ? <Empty /> : <div style={{ height: 220 }}><Doughnut data={pkgStatusChartData} options={donutOpts()} /></div>}</ChartCard>
            </div>

            {/* Payout */}
            <SectionDivider>Payout &amp; Commissions</SectionDivider>
            <ChartCard style={s.mb24}>
              {staticLoading ? <Spinner /> : (
                <div className="dash-payout-grid">
                  {[
                    { key: 'class', label: 'Class Payout', desc: 'Earnings from booked classes.', color: '#C47848', pastel: '#FBF5EE', border: '#EDD8C0', btnBg: '#F5E8DC', btnColor: '#8C4820' },
                    { key: 'event', label: 'Event Payout', desc: 'Revenue from hosted events.', color: '#B88A9E', pastel: '#FBF4F8', border: '#EDD5E5', btnBg: '#F2E8EE', btnColor: '#7A4860' },
                    { key: 'user_package', label: 'Package Payout', desc: 'Subscription & package earnings.', color: '#C47848', pastel: '#FBF5EE', border: '#EDD8C0', btnBg: '#F5E8DC', btnColor: '#8C4820' },
                    { key: 'discovery_usage', label: 'Discovery Pass', desc: 'Visibility & discovery revenue.', color: '#4A7A58', pastel: '#F4F8F4', border: '#D0E4D4', btnBg: '#E8F2E8', btnColor: '#2E6E42' },
                  ].map((item, i) => {
                    const d = payoutBreakdown[item.key] ?? {}; const amt = d.totalSomewhrCommission ?? 0; const pct = d.totalBaseAmount > 0 ? Math.min(100, (amt / d.totalBaseAmount) * 100) : 0;
                    return (
                      <div key={i} style={{ background: item.pastel, borderRadius: 12, padding: 16, border: `1px solid ${item.border}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1814' }}>{item.label}</div>
                        <div style={{ fontSize: 11, color: '#8A7F72', lineHeight: 1.5 }}>{item.desc}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                          <div><div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{formatCurrency(amt)}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Total Commission</div></div>
                          <div style={{ textAlign: 'right' }}><div style={{ fontSize: 16, fontWeight: 700, color: item.color }}>{d.count ?? 0}</div><div style={{ fontSize: 10, color: '#8A7F72' }}>Transactions</div></div>
                        </div>
                        <div style={{ height: 5, background: '#EDE5D8', borderRadius: 10, overflow: 'hidden' }}><div style={{ width: `${pct.toFixed(0)}%`, height: '100%', background: item.color, borderRadius: 10 }} /></div>
                        <button style={{ background: item.btnBg, color: item.btnColor, border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content' }}><Eye size={12} /> View Details</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </ChartCard>

            {/* Category Analytics */}
            <SectionDivider>Category Analytics</SectionDivider>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Category Package Performance" dotColor={P.teal} />
              {filteredLoading ? <Spinner /> : catPerfCategories.length === 0 ? <Empty /> : (
                <><div style={{ height: 260 }}><Line data={catPerfChartData} options={catPerfOpts} /></div>
                  <LegendItems items={catPerfPackages.map((pkg, i) => ({ color: catPerfColors[i % catPerfColors.length], label: pkg }))} />
                </>
              )}
            </ChartCard>
            <ChartCard style={s.mb24}>
              <SectionHeader title="Category Wise Discovery Pass Partners" dotColor={P.teal} />
              {filteredLoading ? <Spinner /> : (
                <><div className="dash-cat-chart-grid">
                  <div style={{ height: 280 }}><Bar data={discBarData} options={{ ...baseOpts, scales: { x: { grid: { display: false }, stacked: true }, y: { grid: { color: '#EDE5D8' }, stacked: true } }, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } } }} /></div>
                  <div style={{ height: 280 }}><Pie data={discPieData} options={pieOpts('bottom')} /></div>
                </div>
                  <LegendItems items={[{ color: P.purple, label: 'With Discovery Pass' }, { color: P.green, label: 'Without Pass' }]} /></>
              )}
            </ChartCard>

            {/* Package Analytics */}
            <SectionDivider>Package Analytics</SectionDivider>
            <div className="dash-grid3">
              <ChartCard>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14, fontWeight: 600 }}><Trophy size={15} color="#C8A055" /> Top Categories by Revenue</div>
                {staticLoading ? <Spinner /> : topCategories.length === 0 ? <Empty /> : (
                  <div className="cat-scroll" style={{ overflowY: 'auto', maxHeight: 224 }}>
                    {topCategories.map((cat, i) => {
                      const rc = ['#E8F2E8/#4A7A58', '#E3EEF5/#2E5E78', '#EEF5F0/#2E6E42', '#F7EDD8/#8C6020', '#F2E8EE/#7A4860', '#F5E8DC/#8C4820', '#F2E8EE/#7A4860', '#FDECE8/#B84040'];
                      const [bg, col] = (rc[i] || '#F5F0E8/#8A7F72').split('/');
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < topCategories.length - 1 ? '1px solid #E8DFD0' : 'none' }}>
                          <div style={{ width: 26, height: 26, background: bg, color: col, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.category}</div><div style={{ fontSize: 11, color: '#8A7F72' }}>{cat.count} transactions</div></div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#4A7A58', flexShrink: 0 }}>{formatCurrency(cat.revenue)}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ChartCard>
              <ChartCard>
                <SectionHeader title="Package Revenue" dotColor={P.teal} />
                {filteredLoading ? <Spinner /> : funnelRaw.length === 0 ? <Empty /> : <div style={{ height: 220 }}><Bar data={funnelChartData} options={funnelOpts} /></div>}
              </ChartCard>
              <ChartCard>
                <SectionHeader title="Partner Package Distribution" dotColor={P.teal} />
                {filteredLoading ? <Spinner /> : distPackages.length === 0 ? <Empty /> : <div style={{ height: 280 }}><Pie data={distPieData} options={pieOpts('bottom')} /></div>}
              </ChartCard>
            </div>

          </div>
        </div>
      </Container>
      <Container><Demo1LightSidebarContent /></Container>
    </Fragment>
  );
}