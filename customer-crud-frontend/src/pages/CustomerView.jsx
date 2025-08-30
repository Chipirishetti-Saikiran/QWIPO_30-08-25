import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function CustomerView(){
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(()=>{
    api('/api/customers/'+id).then(setData).catch(e=>setMsg(e.message));
  }, [id]);

  async function updateOnlyOne(){
    try{
      const res = await api('/api/customers/'+id+'/only-one', { method:'PATCH' });
      setMsg(res.message);
      const fresh = await api('/api/customers/'+id);
      setData(fresh);
    }catch(e){ setMsg(e.message); }
  }

  if(!data) return <p>Loading...</p>;

  return (
    <div>
      <h2>Customer #{data.id}</h2>
      {msg && <p style={{color:'green'}}>{msg}</p>}
      <div className="card">
        <p><b>Name:</b> {data.first_name} {data.last_name}</p>
        <p><b>Phone:</b> {data.phone}</p>
        <p><b>Email:</b> {data.email || '-'}</p>
        <p><b>Only One Address:</b> {data.has_only_one_address ? 'Yes' : 'No'}</p>
        <button onClick={updateOnlyOne}>Re-check Only One Address</button>
      </div>

      <h3>Addresses</h3>
      <div className="grid">
        {data.addresses.map(a => (
          <div className="card" key={a.id}>
            <div>{a.line1}</div>
            {a.line2 && <div>{a.line2}</div>}
            <div>{a.city}, {a.state} - {a.pincode}</div>
            <div>{a.country}</div>
          </div>
        ))}
      </div>
      <p><Link to={'/addresses/'+data.id}>Manage Addresses</Link></p>
    </div>
  )
}
