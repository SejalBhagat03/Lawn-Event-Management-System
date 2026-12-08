import { useState, useEffect, useContext } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { SectionHead, ProgressBar, Icon } from '../ui'
import { AuthContext } from '../../context/AuthContext'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'

const MONTHLY_BOOKINGS = [
  { month:'Sep', wedding:8,  birthday:12, corporate:6,  other:18 },
  { month:'Oct', wedding:10, birthday:14, corporate:8,  other:20 },
  { month:'Nov', wedding:9,  birthday:11, corporate:7,  other:18 },
  { month:'Dec', wedding:7,  birthday:9,  corporate:5,  other:15 },
  { month:'Jan', wedding:12, birthday:15, corporate:9,  other:22 },
  { month:'Feb', wedding:14, birthday:18, corporate:11, other:24 },
  { month:'Mar', wedding:16, birthday:21, corporate:13, other:28 },
]

const PIE_DATA = [
  { name:'Lawn Mowing',   value:28, color:'#c9a227' },
  { name:'Event Pkgs',    value:26, color:'#0d2461' },
  { name:'Fertilization', value:18, color:'#1a3a8f' },
  { name:'Aeration',      value:16, color:'#e07b3a' },
  { name:'Other',         value:12, color:'#f0c950' },
]

const CLIENT_DATA = [
  { name:'Ravi Sharma',    email:'ravi@example.com',    phone:'9876543210', service:'Lawn Mowing',   since:'Jan 2024', status:'Active'   },
  { name:'Priya Mehta',    email:'priya@example.com',   phone:'9812345678', service:'Event Pkgs',    since:'Mar 2024', status:'Active'   },
  { name:'Arjun Nair',     email:'arjun@example.com',   phone:'9823456789', service:'Fertilization', since:'Jun 2023', status:'Inactive' },
  { name:'Sneha Joshi',    email:'sneha@example.com',   phone:'9834567890', service:'Aeration',      since:'Aug 2024', status:'Active'   },
  { name:'Rahul Verma',    email:'rahul@example.com',   phone:'9845678901', service:'Hedge Trimming',since:'Feb 2024', status:'Active'   },
  { name:'Meena Pillai',   email:'meena@example.com',   phone:'9856789012', service:'Lawn Mowing',   since:'Oct 2023', status:'Active'   },
  { name:'Karthik Reddy',  email:'karthik@example.com', phone:'9867890123', service:'Event Pkgs',    since:'Jan 2025', status:'Active'   },
  { name:'Divya Iyer',     email:'divya@example.com',   phone:'9878901234', service:'Fertilization', since:'Apr 2024', status:'Inactive' },
]

const serviceBreakdown = [
  { name:'Lawn Mowing',    revenue:'₹8,230', revenueNum:8230,  jobs:96,  pct:85 },
  { name:'Event Pkgs',     revenue:'₹7,600', revenueNum:7600,  jobs:18,  pct:79 },
  { name:'Fertilization',  revenue:'₹5,400', revenueNum:5400,  jobs:57,  pct:56 },
  { name:'Aeration',       revenue:'₹4,875', revenueNum:4875,  jobs:32,  pct:50 },
  { name:'Hedge Trimming', revenue:'₹3,100', revenueNum:3100,  jobs:41,  pct:32 },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a   = document.createElement('a')
  a.href    = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}


// ── PDF helpers ───────────────────────────────────────────────────────────────

function pdfHeader(doc, title, subtitle) {
  // Dark header bar
  doc.setFillColor(13, 36, 97)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(201, 162, 39)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(title, 14, 11)
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(subtitle, 14, 19)
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}`, 196, 19, { align:'right' })
  doc.setTextColor(50, 50, 50)
}

function pdfSectionTitle(doc, text, y) {
  doc.setFillColor(245, 240, 224)
  doc.rect(10, y - 5, 190, 9, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(13, 36, 97)
  doc.text(text, 14, y + 1)
  doc.setTextColor(50, 50, 50)
  return y + 10
}

function pdfTable(doc, headers, rows, startY, colWidths) {
  const rowH  = 8
  const left  = 14

  // Header row
  doc.setFillColor(13, 36, 97)
  doc.rect(left, startY, 182, rowH, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8.5)
  doc.setFont('helvetica', 'bold')
  let x = left + 2
  headers.forEach((h, i) => { doc.text(h, x, startY + 5.5); x += colWidths[i] })

  // Data rows
  doc.setFont('helvetica', 'normal')
  let y = startY + rowH
  rows.forEach((row, ri) => {
    if (ri % 2 === 0) { doc.setFillColor(250, 247, 238); doc.rect(left, y, 182, rowH, 'F') }
    doc.setTextColor(50, 50, 50)
    x = left + 2
    row.forEach((cell, i) => { doc.text(String(cell), x, y + 5.5); x += colWidths[i] })
    y += rowH
  })
  doc.setTextColor(50, 50, 50)
  return y + 4
}

// ── Export functions ──────────────────────────────────────────────────────────

async function exportRevenuePDF(stats) {
  const doc   = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' })
  const { summary, monthlyTrend } = stats

  pdfHeader(doc, 'Finance & Revenue Report', 'Confidential Business Summary · Utopia Lawn Management')

  let y = 36

  // ── KPI boxes ──
  y = pdfSectionTitle(doc, 'Financial Key Metrics', y)
  const kpis = [
    ['Total Billing',   fmtPDF(summary.totalRevenue), 'Total value of all bookings'],
    ['Cash Collected',  fmtPDF(summary.totalCollected), 'Actual payments received'],
    ['Outstanding',     fmtPDF(summary.totalOutstanding), 'Total money pending'],
    ['Projected (30D)', fmtPDF(summary.projectedRevenue), 'Expected cash flow next 30 days'],
    ['Overdue',         fmtPDF(summary.overdueRevenue), 'Balance from past events'],
    ['Total GST',       fmtPDF(summary.totalGST), 'GST liability tracking'],
  ]
  const kpiCols = 3
  kpis.forEach((kpi, i) => {
    const col = i % kpiCols
    const row = Math.floor(i / kpiCols)
    const bx  = 14 + col * 62
    const by  = y  + row * 20
    doc.setFillColor(253, 246, 216)
    doc.roundedRect(bx, by, 58, 16, 2, 2, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(100,100,100)
    doc.text(kpi[0].toUpperCase(), bx + 3, by + 5)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(201, 162, 39)
    doc.text(kpi[1], bx + 3, by + 12)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(120,120,120)
    doc.text(kpi[2], bx + 3, by + 15.2)
  })
  y += 46

  // ── Monthly revenue table ──
  y = pdfSectionTitle(doc, 'Monthly Performance History', y)
  const revenueRows = monthlyTrend.map(r => [
    r.month, 
    fmtPDF(r.revenue), 
    fmtPDF(r.collected), 
    r.bookings
  ])
  y = pdfTable(doc, ['Month', 'Total Billed', 'Collected', 'Bookings'], revenueRows, y, [40, 55, 55, 30])

  // Footer
  doc.setFontSize(8); doc.setTextColor(150,150,150)
  doc.text('Generated by Utopia Management System · Private', 105, 290, { align:'center' })

  // Open in new tab for preview
  window.open(doc.output('bloburl'), '_blank');
}

const fmtPDF = (val) => `INR ${Number(val || 0).toLocaleString('en-IN')}`

async function exportBookingsXLSX(stats) {
  const { summary, monthlyTrend, eventTypeData, resourceData } = stats
  const wb = XLSX.utils.book_new()

  // Sheet 1 - Monthly Financials
  const monthlyData = monthlyTrend.map(r => ({
    Month:     r.month,
    'Total Billing (₹)': r.revenue,
    'Collected (₹)': r.collected,
    'Outstanding (₹)': r.revenue - r.collected,
    Bookings:  r.bookings,
    'Avg Per Booking (₹)': Math.round(r.revenue / (r.bookings || 1))
  }))
  const ws1 = XLSX.utils.json_to_sheet(monthlyData)
  ws1['!cols'] = [{ wch:15 }, { wch:18 }, { wch:18 }, { wch:18 }, { wch:12 }, { wch:20 }]
  XLSX.utils.book_append_sheet(wb, ws1, 'Financial History')

  // Sheet 2 - Event Category Split
  const ws2 = XLSX.utils.json_to_sheet(eventTypeData.map(d => ({
    'Event Category': d.name,
    'Revenue Generated (₹)': d.value
  })))
  ws2['!cols'] = [{ wch:25 }, { wch:20 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Revenue by Category')

  // Sheet 3 - Venue Performance
  const ws3 = XLSX.utils.json_to_sheet((resourceData || []).map(d => ({
    'Venue / Resource': d.name,
    'Total Revenue Contribution (₹)': d.value
  })))
  ws3['!cols'] = [{ wch:25 }, { wch:25 }]
  XLSX.utils.book_append_sheet(wb, ws3, 'Venue Performance')
  
  // Sheet 4 - Summary
  const ws4 = XLSX.utils.json_to_sheet([{
    'Total Revenue': summary.totalRevenue,
    'Total Collected': summary.totalCollected,
    'Outstanding': summary.totalOutstanding,
    'Projected (30D)': summary.projectedRevenue,
    'Overdue': summary.overdueRevenue,
    'GST': summary.totalGST
  }])
  XLSX.utils.book_append_sheet(wb, ws4, 'KPI Summary')

  XLSX.writeFile(wb, `Finance_Export_${new Date().toISOString().split('T')[0]}.xlsx`)
}

async function exportAnalyticsPDF(stats) {
  const doc   = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' })
  const { summary, eventTypeData, resourceData } = stats

  pdfHeader(doc, 'Business Analytics Overview', 'Finance & Operations Metrics · Utopia')

  let y = 36

  // ── Revenue mix ──
  y = pdfSectionTitle(doc, 'Revenue Mix by Event Category', y)
  const total = summary.totalRevenue || 1
  const pieRows = eventTypeData.map(d => [d.name, fmtPDF(d.value), `${Math.round((d.value/total)*100)}%`])
  y = pdfTable(doc, ['Category', 'Revenue Contribution', 'Market Share'], pieRows, y, [80, 60, 40])

  // ── Collection metrics ──
  y = pdfSectionTitle(doc, 'Financial Efficiency Metrics', y)
  const perfRows = [
    ['Collection Rate', `${Math.round((summary.totalCollected/total)*100)}%`, 'Target: 95%', summary.totalCollected >= total*0.95 ? '✓ On Track' : '⚠ Below Target'],
    ['Pending Ratio', `${Math.round((summary.totalOutstanding/total)*100)}%`, 'Target: <10%', summary.totalOutstanding <= total*0.1 ? '✓ Optimal' : '⚠ Warning'],
    ['GST Contribution', `${Math.round((summary.totalGST/total)*100)}%`, 'N/A', 'Tax Tracking'],
  ]
  y = pdfTable(doc, ['Metric','Real-time Value','Benchmark','Status'], perfRows, y, [55,40,45,40])

  // ── Venue Performance ──
  y = pdfSectionTitle(doc, 'Venue / Resource Revenue Contribution', y)
  const venueRows = (resourceData || []).map(d => [d.name, fmtPDF(d.value), `${Math.round((d.value/total)*100)}%`])
  y = pdfTable(doc, ['Venue Name', 'Revenue Generated', 'Utilization %'], venueRows, y, [80, 60, 40])

  doc.setFontSize(8); doc.setTextColor(150,150,150)
  doc.text('Utopia Management System · Confidential', 105, 290, { align:'center' })

  // Open in new tab for preview
  window.open(doc.output('bloburl'), '_blank');
}

function exportClientCSV() {
  const headers = ['Name', 'Email', 'Phone', 'Service', 'Client Since', 'Status']
  const rows    = CLIENT_DATA.map(c => [c.name, c.email, c.phone, c.service, c.since, c.status])
  const csv     = [headers, ...rows].map(row => row.map(v => `"${v}"`).join(',')).join('\n')
  const blob    = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, 'Client_List_Mar2025.csv')
}

// ── Tooltip components ────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#fff', border:'1.5px solid var(--border)', borderRadius:10, padding:'10px 14px', boxShadow:'var(--sh-md)', fontFamily:"'Nunito',sans-serif", fontSize:12 }}>
      <div style={{ fontWeight:800, color:'var(--muted)', marginBottom:6, textTransform:'uppercase', letterSpacing:.5, fontSize:11 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:3 }}>
          <div style={{ width:8,height:8,borderRadius:'50%',background:p.color }}/>
          <span style={{ color:'var(--muted)' }}>{p.name}:</span>
          <span style={{ fontWeight:800 }}>{typeof p.value === 'number' && p.name.includes('₹') ? `$${p.value.toLocaleString()}` : p.value}</span>
        </div>
      ))}
    </div>
  )
}

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#fff', border:'1.5px solid var(--border)', borderRadius:10, padding:'10px 14px', boxShadow:'var(--sh-md)', fontFamily:"'Nunito',sans-serif" }}>
      <div style={{ fontSize:11,fontWeight:800,color:'var(--muted)',textTransform:'uppercase',letterSpacing:.5,marginBottom:4 }}>{label}</div>
      <div style={{ fontSize:18,fontWeight:800,color:'#c9a227' }}>${payload[0]?.value?.toLocaleString()}</div>
      <div style={{ fontSize:12,color:'var(--muted)',marginTop:2 }}>{payload[1]?.value} bookings</div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

// ── Main component ────────────────────────────────────────────────────────────
const fmtINR = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`

export default function Reports() {
  const { user } = useContext(AuthContext)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('all') // all, 1m, 2m, 6m, custom
  const [customDates, setCustomDates] = useState({ start: '', end: '' })

  const fetchStats = async () => {
    setLoading(true)
    try {
      let url = '/finance/stats'
      const params = new URLSearchParams()
      
      if (range !== 'all') {
        let start = new Date()
        if (range === '1m') start.setMonth(start.getMonth() - 1)
        else if (range === '2m') start.setMonth(start.getMonth() - 2)
        else if (range === '6m') start.setMonth(start.getMonth() - 6)
        else if (range === 'custom' && customDates.start) start = new Date(customDates.start)
        
        if (range !== 'custom' || customDates.start) {
          params.append('startDate', start.toISOString())
        }
        if (range === 'custom' && customDates.end) {
          params.append('endDate', new Date(customDates.end).toISOString())
        }
      }

      const queryString = params.toString()
      const { data } = await api.get(queryString ? `${url}?${queryString}` : url)
      setStats(data)
    } catch (err) {
      console.error('Finance stats error:', err)
      toast.error('Failed to load financial data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [range, customDates.start, customDates.end])

  if (loading) return (
    <div className="page-wrap d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <div className="spinner-border text-primary mb-3" style={{ width: 40, height: 40, color: '#c9a227' }} />
        <div style={{ fontWeight: 800, color: '#0d2461' }}>Analyzing Financial Data...</div>
      </div>
    </div>
  )

  const { summary, monthlyTrend, eventTypeData } = stats || { 
    summary: {}, monthlyTrend: [], eventTypeData: [] 
  }

  const summaryKPIs = [
    { label:'Total Revenue',     value: fmtINR(summary.totalRevenue),   sub:'Overall business value', color:'#c9a227',  bg:'#fdf6d8', icon: 'wallet' },
    { label:'Actual Collected',  value: fmtINR(summary.totalCollected), sub:'Cash in hand',           color:'#16a34a',  bg:'#f0fdf4', icon: 'checkCircle' },
    { label:'Outstanding',       value: fmtINR(summary.totalOutstanding), sub:'Total pending payments',color:'#dc2626',  bg:'#fef2f2', icon: 'alertCircle' },
    { label:'Projected (30D)',   value: fmtINR(summary.projectedRevenue), sub:'Expected next 30 days', color:'#0d2461',  bg:'#f0f4ff', icon: 'trending' },
    { label:'Overdue Collection',value: fmtINR(summary.overdueRevenue),   sub:'Pending from past events',color:'#9a3412', bg:'#fff7ed', icon: 'clock' },
    { label:'GST Liability',     value: fmtINR(summary.totalGST),         sub:'Tax tracking (Pakka)',  color:'#4338ca',  bg:'#eef2ff', icon: 'fileText' },
  ]

  const exportActions = [
    {
      icon:'bi-file-earmark-pdf',
      label:'Revenue Report',
      sub:'PDF · Monthly summary',
      color:'#dc3545',
      fn: async () => {
        const t = toast.loading('Generating Revenue Report…')
        try   { await exportRevenuePDF(stats);   toast.success('Revenue Report downloaded!',   { id:t }) }
        catch (err) { console.error(err); toast.error('Export failed - please try again', { id:t }) }
      },
    },
    {
      icon:'bi-file-earmark-spreadsheet',
      label:'Finance Export',
      sub:'Excel · All transactions',
      color:'#0d2461',
      fn: async () => {
        const t = toast.loading('Generating Finance Export…')
        try   { await exportBookingsXLSX(stats); toast.success('Finance Export downloaded!',  { id:t }) }
        catch (err) { console.error(err); toast.error('Export failed - please try again', { id:t }) }
      },
    },
    {
      icon:'bi-file-earmark-bar-graph',
      label:'Analytics Report',
      sub:'PDF · Full analytics',
      color:'#4338ca',
      fn: async () => {
        const t = toast.loading('Generating Analytics Report…')
        try   { await exportAnalyticsPDF(stats); toast.success('Analytics Report downloaded!', { id:t }) }
        catch (err) { console.error(err); toast.error('Export failed - please try again', { id:t }) }
      },
    },
  ]

  return (
    <div className="page-wrap">
      {/* Finance Filters */}
      <div className="card mb-4" style={{ padding: '12px 20px', borderRadius: 16 }}>
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div className="d-flex align-items-center gap-2">
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fdf6d8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="calendarCheck" size={18} color="#c9a227" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0d2461' }}>Finance Timeframe</div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>Filter revenue by date range</div>
            </div>
          </div>
          
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {['all', '1m', '2m', '6m', 'custom'].map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                style={{
                  padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 800,
                  border: '1.5px solid',
                  borderColor: range === r ? '#c9a227' : '#e2e8f0',
                  background: range === r ? '#fdf6d8' : '#fff',
                  color: range === r ? '#c9a227' : '#64748b',
                  transition: 'all 0.2s',
                  textTransform: 'uppercase'
                }}
              >
                {r === 'all' ? 'All Time' : r === '1m' ? 'Last Month' : r === '2m' ? 'Last 2M' : r === '6m' ? 'Last 6M' : 'Custom'}
              </button>
            ))}
          </div>
        </div>

        {range === 'custom' && (
          <div className="mt-3 pt-3 border-top d-flex align-items-center gap-3 flex-wrap animate-fade-in">
            <div className="d-flex align-items-center gap-2">
              <label style={{ fontSize: 11, fontWeight: 800, color: '#64748b' }}>FROM</label>
              <input 
                type="date" 
                className="form-control form-control-sm" 
                style={{ width: 140, borderRadius: 8, fontSize: 12 }}
                value={customDates.start}
                onChange={e => setCustomDates(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <label style={{ fontSize: 11, fontWeight: 800, color: '#64748b' }}>TO</label>
              <input 
                type="date" 
                className="form-control form-control-sm" 
                style={{ width: 140, borderRadius: 8, fontSize: 12 }}
                value={customDates.end}
                onChange={e => setCustomDates(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
            <button 
              onClick={fetchStats}
              style={{ padding: '5px 15px', borderRadius: 8, background: '#0d2461', color: '#fff', fontSize: 12, fontWeight: 700, border: 'none' }}
            >
              Apply Custom Range
            </button>
          </div>
        )}
      </div>

      {/* KPI Summary */}
      <div className="row g-3 mb-4">
        {summaryKPIs.map((k,i) => (
          <div key={i} className="col-12 col-md-6 col-xl-4 fade-up" style={{ animationDelay:`${i*.04}s` }}>
            <div className="card h-100" style={{ background:k.bg, border:'none', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', right: -10, top: -10, opacity: 0.05 }}>
                <Icon name={k.icon} size={80} color={k.color} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' }}>
                  <Icon name={k.icon} size={16} color={k.color} />
                </div>
                <div style={{ fontSize:11,fontWeight:800,textTransform:'uppercase',letterSpacing:.6,color:'var(--muted)' }}>{k.label}</div>
              </div>
              <div style={{ fontFamily:"'Playfair Display',serif",fontSize:26,color:k.color,lineHeight:1, fontWeight: 900 }}>{k.value}</div>
              <div style={{ fontSize:12,color:'var(--muted)',marginTop:8,fontWeight:600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: k.color }} />
                {k.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-8">
          <div className="card fade-up-1">
            <SectionHead title="Financial Growth Trend" subtitle="Revenue vs Collection"/>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyTrend} margin={{ top:5, right:5, bottom:0, left:-10 }}>
                <defs>
                  <linearGradient id="rptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#c9a227" stopOpacity={.28}/>
                    <stop offset="95%" stopColor="#c9a227" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="month" tick={{ fontSize:12,fill:'var(--muted)',fontFamily:'Nunito' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11,fill:'var(--muted)',fontFamily:'Nunito' }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={<RevenueTooltip/>}/>
                <Area type="monotone" dataKey="revenue"  stroke="#c9a227" strokeWidth={2.5} fill="url(#rptGrad)" dot={{ r:3,fill:'#c9a227' }} activeDot={{ r:5 }} name="Total Billing"/>
                <Area type="monotone" dataKey="collected" stroke="#16a34a" strokeWidth={2} fill="none" strokeDasharray="4 3" dot={false} name="Actual Cash"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart - Revenue Split */}
        <div className="col-12 col-lg-4">
          <div className="card fade-up-2 h-100">
            <SectionHead title="Revenue Composition" subtitle="Pakka (GST) vs Kaccha"/>
            {(() => {
              const splitData = [
                { name: 'Pakka (GST)', value: summary.pakkaRevenue, color: '#0d2461' },
                { name: 'Kaccha (Non-GST)', value: summary.kacchaRevenue, color: '#c9a227' }
              ]
              const total = summary.totalRevenue || 1
              return (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={splitData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {splitData.map((entry,i) => <Cell key={i} fill={entry.color}/>)}
                      </Pie>
                      <Tooltip formatter={(v) => [fmtINR(v), 'Revenue']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="d-flex flex-column gap-2 mt-2">
                    {splitData.map((d,i) => (
                      <div key={i} className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <div style={{ width:10,height:10,borderRadius:'50%',background:d.color,flexShrink:0 }}/>
                          <span style={{ fontSize:12.5,color:'var(--muted)' }}>{d.name}</span>
                        </div>
                        <div className="text-end">
                          <div style={{ fontWeight:800,fontSize:13 }}>{fmtINR(d.value)}</div>
                          <div style={{ fontSize:10, color: 'var(--muted)' }}>{Math.round((d.value/total)*100)}% share</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      </div>

      {/* Venue Performance & Market Demand */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-6">
          <div className="card fade-up-1 h-100">
            <SectionHead title="Venue Performance" subtitle="Revenue breakdown by lawn/area"/>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats?.resourceData || []} layout="vertical" margin={{ top:5,right:30,bottom:0,left:40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false}/>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" tick={{ fontSize:12,fill:'var(--muted)',fontWeight:700 }} axisLine={false} tickLine={false}/>
                <Tooltip formatter={(v) => [fmtINR(v), 'Revenue']} />
                <Bar dataKey="value" fill="#0d2461" radius={[0,5,5,0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card fade-up-2 h-100">
            <SectionHead title="Event Demand" subtitle="Market share by category"/>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={eventTypeData} margin={{ top:5,right:5,bottom:0,left:-10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="name" tick={{ fontSize:12,fill:'var(--muted)',fontFamily:'Nunito' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11,fill:'var(--muted)',fontFamily:'Nunito' }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v/1000}k`}/>
                <Tooltip formatter={(v) => [fmtINR(v), 'Revenue']} />
                <Bar dataKey="value" name="Revenue" fill="#c9a227" radius={[5,5,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Financial Health Stats */}
      <div className="row g-3 mb-4">
        <div className="col-12">
          <div className="card fade-up-2">
            <SectionHead title="Financial Health Metrics" subtitle="Critical business performance indicators"/>
            <div className="row g-4">
              {[
                { label: 'Collection Efficiency', value: Math.round((summary.totalCollected/summary.totalRevenue)*100) || 0, color: '#16a34a', desc: 'Ratio of cash collected vs billed' },
                { label: 'Bad Debt Ratio (Overdue)', value: Math.round((summary.overdueRevenue/summary.totalRevenue)*100) || 0, color: '#dc2626', desc: 'Money owed from past events' },
                { label: 'Upcoming Fill Rate', value: Math.round((summary.projectedRevenue/summary.totalRevenue)*100) || 0, color: '#0d2461', desc: 'Revenue coming in next 30 days' },
              ].map((m,i) => (
                <div key={i} className="col-12 col-md-4">
                  <div className="d-flex justify-content-between mb-2">
                    <div>
                      <div style={{ fontSize:14,fontWeight:800, color: '#374151' }}>{m.label}</div>
                      <div style={{ fontSize:11, color: '#64748b' }}>{m.desc}</div>
                    </div>
                    <span style={{ fontSize:18, fontWeight:900,color:m.color }}>{m.value}%</span>
                  </div>
                  <ProgressBar value={m.value} height={8} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Export Row */}
      <div className="card fade-up-3">
        <SectionHead title="Export Reports" subtitle="Download reports in various formats"/>
        <div className="row g-3">
          {exportActions.map((r,i) => (
            <div key={i} className="col-12 col-sm-6 col-lg-3">
              <button
                className="card-hover"
                style={{ width:'100%',background:'#faf7ee',border:'1.5px solid var(--border)',borderRadius:12,padding:'16px 18px',textAlign:'left',cursor:'pointer',transition:'all .18s' }}
                onClick={r.fn}
              >
                <i className={`bi ${r.icon}`} style={{ fontSize:24,color:r.color,marginBottom:8,display:'block' }}/>
                <div style={{ fontWeight:800,fontSize:13.5 }}>{r.label}</div>
                <div style={{ fontSize:11.5,color:'var(--muted)',marginTop:3 }}>{r.sub}</div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}