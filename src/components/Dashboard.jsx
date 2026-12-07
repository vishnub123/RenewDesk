import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { CARD, Btn, Tag } from './ui/Atoms';
import { getDaysLeft, statusOf } from '../utils/helpers';
export default function Dashboard({ clients, alerts, onOpenNote, onAddFirst, onViewAll }) {
  const [selectedStatus, setSelectedStatus] = useState(null);
  const clientGroups = {
    Active: clients.filter(c=>getDaysLeft(c.expiryDate)>7),
    Expiring: clients.filter(c=>{const d=getDaysLeft(c.expiryDate);return d>=0&&d<=7;}),
    Expired: clients.filter(c=>getDaysLeft(c.expiryDate)<0)
  };
  const selectedClients = selectedStatus ? clientGroups[selectedStatus] : [];
  return (<>
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:20, marginTop:6 }}>
      {[{l:'Active',c:'#10b981'},{l:'Expiring',c:'#eab308'},{l:'Expired',c:'#ef4444'}].map(s=>(
        <button key={s.l} type="button" aria-pressed={selectedStatus===s.l} onClick={()=>setSelectedStatus(current=>current===s.l?null:s.l)} style={{ background:s.c+'15', border:`1px solid ${selectedStatus===s.l?s.c:s.c+'30'}`, borderRadius:14, padding:'14px 8px', textAlign:'center', cursor:'pointer', fontFamily:'inherit', boxShadow:selectedStatus===s.l?`0 0 0 2px ${s.c}35`:'none' }}>
          <div style={{ color:s.c, fontSize:28, fontWeight:800, lineHeight:1 }}>{clientGroups[s.l].length}</div>
          <div style={{ color:'#94a3b8', fontSize:11, marginTop:4 }}>{s.l}</div>
        </button>
      ))}
    </div>
    {selectedStatus&&<div style={{ marginBottom:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
        <h3 style={{ color:'#fff', fontSize:14, fontWeight:800, margin:0 }}>{selectedStatus} Clients ({selectedClients.length})</h3>
        <button type="button" onClick={()=>setSelectedStatus(null)} style={{ background:'none', border:'none', color:'#10b981', fontSize:12, cursor:'pointer', fontFamily:'inherit' }}>Clear</button>
      </div>
      {selectedClients.length===0
        ? <p style={{ color:'#64748b', fontSize:13, textAlign:'center', padding:'18px 0' }}>No {selectedStatus.toLowerCase()} clients.</p>
        : selectedClients.map(c=>{
          const days=getDaysLeft(c.expiryDate);
          const status=statusOf(days);
          const expiryText=days<0?`Expired ${Math.abs(days)} day(s) ago`:`Expires in ${days} day(s)`;
          return <div key={c.id} style={CARD}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:10 }}>
              <div>
                <div style={{ color:'#fff', fontWeight:700, fontSize:14 }}>{c.name}</div>
                <div style={{ color:'#64748b', fontSize:12, marginTop:3 }}>{c.mobile}</div>
              </div>
              <Tag color={status.color} bg={status.bg}>{status.label}</Tag>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
              <span style={{ color:'#94a3b8', fontSize:12 }}>Rs.{c.amount} · {expiryText}</span>
              {selectedStatus!=='Active'&&<button type="button" onClick={()=>onOpenNote(c)} aria-label={`Send WhatsApp reminder to ${c.name}`} style={{ background:'#25D366', borderRadius:8, padding:'7px 10px', color:'#fff', border:'none', fontSize:11, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit' }}><MessageCircle size={13}/> WA</button>}
            </div>
          </div>;
        })}
    </div>}
    {!selectedStatus&&alerts.length>0&&<><h3 style={{ color:'#fff', fontSize:14, fontWeight:800, margin:'0 0 10px' }}>⚠️ Needs Attention ({alerts.length})</h3>
      {alerts.map(c=>{const days=getDaysLeft(c.expiryDate);const st=statusOf(days);return(
        <div key={c.id} style={{ ...CARD, borderColor:st.color+'40', background:st.bg }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div><div style={{ color:'#fff', fontWeight:700, fontSize:15 }}>{c.name}</div><div style={{ color:'#94a3b8', fontSize:12, marginTop:2 }}>{days<0?`Expired ${Math.abs(days)}d ago`:`Expires in ${days}d`} · Rs.{c.amount}</div></div>
            <button onClick={()=>onOpenNote(c)} style={{ background:'#25D366', borderRadius:9, padding:'8px 12px', color:'#fff', border:'none', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:5, fontFamily:'inherit' }}><MessageCircle size={13}/> WA</button>
          </div>
          <Tag color={st.color} bg={st.color+'20'}>{st.label}</Tag>
        </div>
      );})}
    </>}
    {!selectedStatus&&clients.length===0?(<div style={{ textAlign:'center', padding:'48px 0' }}><div style={{ fontSize:52, marginBottom:14 }}>👥</div><div style={{ color:'#fff', fontWeight:700, marginBottom:6 }}>No clients yet</div><p style={{ color:'#64748b', fontSize:14, margin:'0 0 20px' }}>Add your first client to get started</p><Btn onClick={onAddFirst} sx={{ width:'auto', padding:'12px 28px' }}>+ Add First Client</Btn></div>
    ):!selectedStatus&&(
      <>
      <h3 style={{ color:'#fff', fontSize:14, fontWeight:800, margin:'20px 0 10px' }}>📋 Recent Clients</h3>
      {[...clients].reverse().slice(0,4).map(c=>{const st=statusOf(getDaysLeft(c.expiryDate));return(<div key={c.id} style={CARD}><div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}><div><div style={{ color:'#fff', fontWeight:600, fontSize:14 }}>{c.name}</div><div style={{ color:'#64748b', fontSize:12, marginTop:2 }}>Rs.{c.amount} · Expires {c.expiryDate}</div></div><Tag color={st.color} bg={st.bg}>{st.label}</Tag></div></div>);})}
      {clients.length>4&&<p style={{ color:'#10b981', textAlign:'center', cursor:'pointer', fontSize:13, fontWeight:600, marginTop:6 }} onClick={onViewAll}>View all {clients.length} clients →</p>}
      </>
    )}
  </>);
}