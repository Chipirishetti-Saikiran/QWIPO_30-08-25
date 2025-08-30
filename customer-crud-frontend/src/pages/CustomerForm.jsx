import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

export default function CustomerForm({ editMode=false }) {
  const [form, setForm] = useState({ first_name:'', last_name:'', phone:'', email:'' });
  const [msg, setMsg] = useState('');
  const nav = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (editMode && id) {
      api('/api/customers/'+id).then(data => {
        setForm({ first_name:data.first_name, last_name:data.last_name, phone:data.phone, email:data.email||'' })
      }).catch(e=>setMsg(e.message));
    }
  }, [editMode, id]);

  function valid(){
    if(!form.first_name || !form.last_name || !form.phone){
      setMsg('First name, last name, and phone are required.');
      return false;
    }
    return true;
  }

  async function submit(e){
    e.preventDefault();
    if(!valid()) return;
    try{
      if (editMode) {
        const res = await api('/api/customers/'+id, { method:'PUT', body: JSON.stringify(form) });
        setMsg(res.message);
      } else {
        const res = await api('/api/customers', { method:'POST', body: JSON.stringify(form) });
        setMsg(res.message);
      }
      setTimeout(()=> nav('/'), 500);
    }catch(e){ setMsg(e.message); }
  }

  return (
    <div>
      <h2>{editMode ? 'Edit Customer' : 'New Customer'}</h2>
      {msg && <p style={{color:'green'}}>{msg}</p>}
      <form className="grid card" onSubmit={submit}>
        <input placeholder="First Name" value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})} />
        <input placeholder="Last Name" value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})} />
        <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
        <input placeholder="Email (optional)" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
        <button type="submit">{editMode ? 'Save Changes' : 'Create'}</button>
      </form>
    </div>
  )
}
