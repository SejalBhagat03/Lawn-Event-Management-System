import { useState, Fragment } from 'react'

const HEADERS = [
  ['Mon','Mar 18'],['Tue','Mar 19'],['Wed','Mar 20'],
  ['Thu','Mar 21'],['Fri','Mar 22'],['Sat','Mar 23'],['Sun','Mar 24'],
]

const ROWS = [
  { label:'Team Alpha', slots:['booked','free','booked','free','partial','free','free'] },
  { label:'Team Beta',  slots:['free','booked','free','booked','free','partial','free'] },
  { label:'Team Gamma', slots:['partial','free','free','partial','booked','free','partial'] },
]

const SLOT_CLS = { booked:'av-booked', free:'av-free', partial:'av-partial' }
const SLOT_LBL = { booked:'Booked', free:'Free', partial:'Partial' }

export default function Availability() {
  return (
    <div className="page-wrap">
      <style>{`
        @media (max-width: 479px) {
          .av-cell { font-size: 10px !important; padding: 6px 3px !important; }
          .av-slot-lbl-full  { display: none !important; }
          .av-slot-lbl-short { display: inline !important; }
          .av-hdr-day  { font-size: 10px !important; }
          .av-hdr-date { display: none !important; }
        }
        @media (min-width: 480px) {
          .av-slot-lbl-short { display: none !important; }
        }
        .av-table-scroll {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border-radius: 8px;
        }
        .av-scroll-hint {
          display: none;
          font-size: 11px;
          color: var(--muted);
          text-align: right;
          margin-bottom: 6px;
        }
        @media (max-width: 767px) {
          .av-scroll-hint { display: block; }
        }
      `}</style>

      <div className="card fade-up">
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-4" style={{ gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20 }}>Lawn Availability</div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>Week of March 18-24, 2026</div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn-secondary btn-sm"><i className="bi bi-chevron-left"/></button>
            <button className="btn-secondary btn-sm"><i className="bi bi-chevron-right"/></button>
          </div>
        </div>

        <div className="av-scroll-hint">
          <i className="bi bi-arrows-expand-horizontal" style={{ marginRight: 4 }}/>
          Scroll to see all days
        </div>

        {/* Grid */}
        <div className="av-table-scroll">
          <div className="avail-grid" style={{ minWidth: 560 }}>
            {/* Header row */}
            <div className="av-cell av-hdr"/>
            {HEADERS.map(([d, dt]) => (
              <div key={d} className="av-cell av-hdr">
                <span className="av-hdr-day">{d}</span>
                <br/>
                <span className="av-hdr-date" style={{ fontSize: 9.5, fontWeight: 400 }}>{dt}</span>
              </div>
            ))}

            {/* Data rows */}
            {ROWS.map(row => (
              <Fragment key={row.label}>
                <div className="av-cell av-time" style={{ whiteSpace: 'nowrap' }}>
                  {row.label}
                </div>
                {row.slots.map((s, i) => (
                  <div key={i} className={`av-cell ${SLOT_CLS[s]}`}>
                    <span className="av-slot-lbl-full">{SLOT_LBL[s]}</span>
                    <span className="av-slot-lbl-short">
                      {s === 'booked' ? 'B' : s === 'free' ? 'F' : 'P'}
                    </span>
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="d-flex gap-3 mt-4 flex-wrap" style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          {[
            ['#f5f0e0','#c9a227','Free'],
            ['#ffd6d6','#842029','Booked'],
            ['#fff3cd','#856404','Partial'],
          ].map(([bg, c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
              <div style={{ width: 14, height: 14, borderRadius: 4, background: bg, border: `1px solid ${c}`, flexShrink: 0 }}/>
              <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}