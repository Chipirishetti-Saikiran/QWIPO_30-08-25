import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

export default function AddressList(){
  const { id } = useParams(); // customer id
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ line1:'', line2:'', city:'', state:'', pincode:'', country:'India' });

  async function load(){
    const data = await api('/api/addresses/customer/'+id);
    setList(data);
  }
  useEffect(()=>{ load().catch(e=>setMsg(e.message)) }, [id]);

  function clearForm(){ setForm({ line1:'', line2:'', city:'', state:'', pincode:'', country:'India' }); }

  async function addAddress(e){
    e.preventDefault();
    try{
      const res = await api('/api/addresses/customer/'+id, { method:'POST', body: JSON.stringify(form) });
      setMsg(res.message);
      clearForm();
      load();
    }catch(e){ setMsg(e.message); }
  }

  async function updateAddress(a){
    const newLine1 = prompt('Line1', a.line1); if(newLine1==null) return;
    const newCity = prompt('City', a.city); if(newCity==null) return;
    const newState = prompt('State', a.state); if(newState==null) return;
    const newPin = prompt('Pincode', a.pincode); if(newPin==null) return;
    try{
      const res = await api('/api/addresses/'+a.id, { method:'PUT', body: JSON.stringify({ ...a, line1:newLine1, city:newCity, state:newState, pincode:newPin }) });
      setMsg(res.message);
      load();
    }catch(e){ setMsg(e.message); }
  }

  async function removeAddress(aid){
    if(!confirm('Delete this address?')) return;
    try{
      const res = await api('/api/addresses/'+aid, { method:'DELETE' });
      setMsg(res.message);
      load();
    }catch(e){ setMsg(e.message); }
  }

  return (
    <div>
      <h2>Manage Addresses (Customer #{id})</h2>
      {msg && <p style={{color:'green'}}>{msg}</p>}

      <form className="grid card" onSubmit={addAddress}>
        <input placeholder="Line1" value={form.line1} onChange={e=>setForm({...form, line1:e.target.value})} />
        <input placeholder="Line2" value={form.line2} onChange={e=>setForm({...form, line2:e.target.value})} />
        <input placeholder="City" value={form.city} onChange={e=>setForm({...form, city:e.target.value})} />
        <input placeholder="State" value={form.state} onChange={e=>setForm({...form, state:e.target.value})} />
        <input placeholder="Pincode" value={form.pincode} onChange={e=>setForm({...form, pincode:e.target.value})} />
        <input placeholder="Country" value={form.country} onChange={e=>setForm({...form, country:e.target.value})} />
        <button type="submit">Add Address</button>
      </form>

      <div className="grid">
        {list.map(a => (
          <div className="card" key={a.id}>
            <div><b>#{a.id}</b> {a.line1}</div>
            {a.line2 && <div>{a.line2}</div>}
            <div>{a.city}, {a.state} - {a.pincode}</div>
            <div>{a.country}</div>
            <div className="actions">
              <button onClick={()=>updateAddress(a)}>Edit</button>
              <button onClick={()=>removeAddress(a.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
