'use client'

import {
  ArrowTrendingUpIcon,
  ChartBarSquareIcon,
  CheckCircleIcon,
  CursorArrowRaysIcon,
  FlagIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  PresentationChartLineIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { overview } from '@/lib/mockData'

const nav = [
  ['Przegląd', HomeIcon],
  ['Konwersje', CursorArrowRaysIcon],
  ['Widoczność SEO', PresentationChartLineIcon],
  ['Słowa kluczowe', MagnifyingGlassIcon],
  ['Cele', FlagIcon],
  ['Wykonane prace', CheckCircleIcon]
] as const

function MetricCard({ label, value, change, hint }: { label: string; value: string; change: string; hint: string }) {
  return (
    <div className="card metric-card">
      <div className="metric-label">{label}</div>
      <div className="metric-row">
        <strong>{value}</strong>
        <span className="positive"><ArrowTrendingUpIcon /> {change}</span>
      </div>
      <div className="metric-hint">{hint}</div>
    </div>
  )
}

export default function Dashboard() {
  const progress = Math.min(100, Math.round((overview.goal.current / overview.goal.target) * 100))

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <strong>SEO Panel</strong>
            <span>panel klienta</span>
          </div>
        </div>
        <nav>
          {nav.map(([label, Icon], index) => (
            <button key={label} className={index === 0 ? 'nav-item active' : 'nav-item'}>
              <Icon />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="client-dot" />
          <div>
            <strong>{overview.clientName}</strong>
            <span>konto klienta</span>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <p className="eyebrow">Panel wyników</p>
            <h1>{overview.clientName}</h1>
          </div>
          <button className="period-button">{overview.period}</button>
        </header>

        <section className="metrics-grid">
          {overview.metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
        </section>

        <section className="content-grid two-thirds">
          <div className="card chart-card">
            <div className="card-header">
              <div>
                <span className="section-kicker">Trend</span>
                <h2>Ruch organiczny i konwersje</h2>
              </div>
              <span className="subtle">ostatnie 6 miesięcy</span>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.monthly}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip />
                  <Area type="monotone" dataKey="traffic" fillOpacity={0.12} strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card goal-card">
            <span className="section-kicker">Cel miesiąca</span>
            <h2>{overview.goal.label}</h2>
            <div className="goal-number"><strong>{overview.goal.current}</strong><span>/ {overview.goal.target}</span></div>
            <div className="progress"><div style={{ width: `${progress}%` }} /></div>
            <div className="goal-footer"><span>{progress}% celu</span><span>pozostało {overview.goal.target - overview.goal.current}</span></div>
          </div>
        </section>

        <section className="content-grid equal">
          <div className="card">
            <div className="card-header">
              <div>
                <span className="section-kicker">Konwersje</span>
                <h2>Skąd biorą się leady</h2>
              </div>
              <CursorArrowRaysIcon className="header-icon" />
            </div>
            <div className="breakdown-list">
              {overview.conversionBreakdown.map((item, index) => (
                <div className="breakdown-row" key={item.label}>
                  <div className="breakdown-index">0{index + 1}</div>
                  <div className="breakdown-copy"><strong>{item.label}</strong><span>ruch organiczny</span></div>
                  <div className="breakdown-value">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card chart-card">
            <div className="card-header">
              <div>
                <span className="section-kicker">Efektywność</span>
                <h2>Konwersje miesiąc do miesiąca</h2>
              </div>
              <ChartBarSquareIcon className="header-icon" />
            </div>
            <div className="chart-wrap small">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overview.monthly}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip />
                  <Line type="monotone" dataKey="conversions" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="content-grid two-thirds lower-grid">
          <div className="card table-card">
            <div className="card-header">
              <div>
                <span className="section-kicker">Najlepsze podstrony</span>
                <h2>Ruch i konwersje z Google</h2>
              </div>
              <button className="text-button">Zobacz wszystkie</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Podstrona</th><th>Kliknięcia</th><th>Zmiana</th><th>Konwersje</th></tr></thead>
                <tbody>
                  {overview.landingPages.map((row) => (
                    <tr key={row.page}><td>{row.page}</td><td>{row.clicks}</td><td><span className="positive plain">{row.change}</span></td><td><strong>{row.conversions}</strong></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card work-card">
            <span className="section-kicker">Sierpień 2026</span>
            <h2>Wykonane prace</h2>
            <div className="work-list">
              {overview.work.map((item) => <div key={item}><CheckCircleIcon /><span>{item}</span></div>)}
            </div>
            <button className="secondary-button">Pełny raport miesiąca</button>
          </div>
        </section>
      </main>
    </div>
  )
}
