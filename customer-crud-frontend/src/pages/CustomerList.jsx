import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function CustomerList(){
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search:'', city:'', state:'', pincode:'' });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [sort, setSort] = useState('id:asc');
  const [msg, setMsg] = useState('');

  async function load(){
    const qs = new URLSearchParams({ ...filters, page, limit, sort }).toString();
    const data = await api('/api/customers?'+qs);
    setItems(data.data);
    setTotal(data.total);
  }

  useEffect(()=>{ load().catch(e=>setMsg(e.message)) }, [filters, page, limit, sort]);

  function clearFilters(){
    setFilters({ search:'', city:'', state:'', pincode:'' });
    setPage(1);
  }

  async function remove(id){
    if(!confirm('Delete this customer?')) return;
    try {
      const res = await api('/api/customers/'+id, { method:'DELETE' });
      setMsg(res.message);
      load();
    } catch(e){ setMsg(e.message); }
  }

  const pages = Math.ceil(total/limit);

  return (
    <div>
      <h2>Customers</h2>
      {msg && <p style={{color:'green'}}>{msg}</p>}
      <div className="grid card">
        <input placeholder="Search name/phone/email" value={filters.search} onChange={e=>setFilters(f=>({...f, search:e.target.value}))} />
        <input placeholder="City" value={filters.city} onChange={e=>setFilters(f=>({...f, city:e.target.value}))} />
        <input placeholder="State" value={filters.state} onChange={e=>setFilters(f=>({...f, state:e.target.value}))} />
        <input placeholder="Pincode" value={filters.pincode} onChange={e=>setFilters(f=>({...f, pincode:e.target.value}))} />
        <button onClick={clearFilters}>Clear Filters</button>
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="id:asc">Sort: ID asc</option>
          <option value="id:desc">Sort: ID desc</option>
          <option value="first_name:asc">First name asc</option>
          <option value="first_name:desc">First name desc</option>
        </select>
        <select value={limit} onChange={e=>setLimit(Number(e.target.value))}>
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Phone</th><th>Only One Address</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(c => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.first_name} {c.last_name}</td>
              <td>{c.phone}</td>
              <td>{c.has_only_one_address ? 'Yes' : 'No'}</td>
              <td className="actions">
                <Link to={'/view/'+c.id}>View</Link>
                <Link to={'/edit/'+c.id}>Edit</Link>
                <Link to={'/addresses/'+c.id}>Addresses</Link>
                <button onClick={()=>remove(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="actions" style={{marginTop:8}}>
        <button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span>Page {page} / {pages||1}</span>
        <button disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </div>
  )
}
