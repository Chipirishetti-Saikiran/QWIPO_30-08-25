import React from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import CustomerList from './pages/CustomerList';
import CustomerForm from './pages/CustomerForm';
import CustomerView from './pages/CustomerView';
import AddressList from './pages/AddressList';

export default function App(){
  return (
    <div>
      <NavBar />
      <div className="container">
        <Routes>
          <Route path="/" element={<CustomerList />} />
          <Route path="/new" element={<CustomerForm />} />
          <Route path="/view/:id" element={<CustomerView />} />
          <Route path="/edit/:id" element={<CustomerForm editMode />} />
          <Route path="/addresses/:id" element={<AddressList />} />
        </Routes>
      </div>
    </div>
  )
}
