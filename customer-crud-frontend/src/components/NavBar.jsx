import React from 'react';
import { Link } from 'react-router-dom';

export default function NavBar(){
  return (
    <nav className="container">
      <Link to="/">Customers</Link>
      <Link to="/new">New Customer</Link>
    </nav>
  )
}
