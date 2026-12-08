import { useState } from 'react'
import toast from 'react-hot-toast'
import { EQUIPMENT } from '../../data/appData'
import { SectionHead, StatusBadge, Modal, ProgressBar } from '../ui'

export default function Equipment() {
  const [addModal, setAddModal] = useState(false)

  return (
    <div className="page-wrap">
      <div className="row g-3 mb-4">
        {[
          { label:'Total Equipment', value:'7',  color:'#c9a227' },
          { label:'Operational',     value:'5',  color:'#c9a227' },
          { label:'Due Service',     value:'1',  color:'var(--amber)' },
          { label:'Out of Service',  value:'1',  color:'#dc3545' },
        ].map((s,i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <div className="card fade-up" style={{ borderLeft:`4px solid ${s.color}`,animationDelay:`${i*.05}s` }}>
              <div style={{ fontSize:11,fontWeight:800,textTransform:'uppercase',letterSpacing:.6,color:'var(--muted)' }}>{s.label}</div>
              <div style={{ fontFamily:"'Playfair Display',serif",fontSize:30,color:s.color,marginTop:4 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card fade-up-1">
        <SectionHead
          title="Equipment Inventory"
          subtitle="Manage tools & machinery"
          action={
            <button className="btn-primary" onClick={() => setAddModal(true)}>
              <i className="bi bi-plus-lg"/> Add Equipment
            </button>
          }
        />
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Type</th><th>Serial #</th><th>Last Service</th><th>Next Service</th><th>Condition</th><th>Status</th></tr>
            </thead>
            <tbody>
              {EQUIPMENT.map((e,i) => (
                <tr key={i}>
                  <td style={{ fontWeight:700 }}>{e.name}</td>
                  <td>{e.type}</td>
                  <td style={{ fontFamily:'monospace',fontSize:12.5,color:'var(--muted)' }}>{e.serial}</td>
                  <td>{e.lastService}</td>
                  <td>{e.nextService}</td>
                  <td style={{ minWidth:140 }}>
                    <div className="d-flex align-items-center gap-2">
                      <ProgressBar value={e.condition} height={6}
                        color={e.condition>75?undefined:e.condition>40?'linear-gradient(90deg,var(--amber),var(--gold))':'linear-gradient(90deg,#dc3545,#b02a37)'}/>
                      <span style={{ fontSize:12,fontWeight:700,minWidth:28 }}>{e.condition}%</span>
                    </div>
                  </td>
                  <td>{StatusBadge(e.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={addModal} onClose={() => setAddModal(false)} title="Add Equipment">
        <div className="row g-3">
          {[['Equipment Name','text',6],['Type','text',6],['Serial Number','text',6],['Purchase Date','date',6]].map(([l,t,c])=>(
            <div key={l} className={`col-12 col-md-${c}`}>
              <label className="form-label">{l}</label>
              <input type={t} className="form-input" placeholder={l}/>
            </div>
          ))}
          <div className="col-12 d-flex gap-2 mt-1">
            <button className="btn-primary" onClick={() => { setAddModal(false); toast.success('Equipment added!') }}>Save</button>
            <button className="btn-secondary" onClick={() => setAddModal(false)}>Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}





