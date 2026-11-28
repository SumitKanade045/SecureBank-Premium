
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Register from './pages/Register';
import Login from './pages/Login';
import Deposit from './pages/Customer/Deposit';
import CustomerDashboard from './pages/Customer/CustomerDashboard';
import TransactionHistory from './pages/Customer/TransactionHistory';
import Profile from './pages/Customer/Profile';
import Withdraw from './pages/Withdraw';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminCustomers from './pages/Admin/AdminCustomers';
import AdminTransactions from './pages/Admin/AdminTransactions';
import AdminProfileRequests from './pages/Admin/AdminProfileRequests';
import AdminProfile from './pages/Admin/AdminProfile'; 
import AdminAnalytics from './pages/Admin/AdminAnalytics';       
import AdminMessages from './pages/Admin/AdminMessages';

function App() {

    return (
        <ThemeProvider>
            <BrowserRouter>

                <div className="app">

                    <Navbar />

                    <main>
                        <Routes>

                            {/* Public Pages */}
                            <Route path="/" element={<Home />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/login" element={<Login />} />

                            {/* Customer Pages */}
                            <Route
                                path="/customer/dashboard"
                                element={<CustomerDashboard />}
                            />

                            <Route
                                path="/customer/deposit"
                                element={<Deposit />}
                            />

                            <Route
                                path="/customer/transactions"
                                element={<TransactionHistory />}
                            />

                            <Route
                                path="/customer/profile"
                                element={<Profile />}
                            />

                            <Route
                                path="/customer/withdraw"
                                element={<Withdraw />}
                            /> 

                            {/* Admin Pages */}

                            <Route 
                                path="/admin/login" 
                                element={<AdminLogin />} 
                            />

                            <Route 
                                path="/admin/dashboard" 
                                element={<AdminDashboard />} 
                            /> 

                            <Route path="/admin/login" element={<AdminLogin />} />

                            <Route path="/admin/dashboard" element={<AdminDashboard />} />

                            <Route path="/admin/customers" element={<AdminCustomers />} />
                            <Route path="/admin/transactions" element={<AdminTransactions />} />
                            <Route path="/admin/profile-requests" element={<AdminProfileRequests />} />
                            <Route path="/admin/profile" element={<AdminProfile />} />

                            <Route path="/admin/messages" element={<AdminMessages />} />

                            <Route
                                path="/admin/analytics"
                                element={<AdminAnalytics />}
                            />

                            {/* 404 Page */}
                            <Route
                                path="*"
                                element={
                                    <div className="container text-center py-5">
                                        <h1>404</h1>
                                        <h3>Page Not Found</h3>
                                    </div>
                                }
                            />

                        </Routes>
                    </main>

                    <Footer />

                </div>

            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
