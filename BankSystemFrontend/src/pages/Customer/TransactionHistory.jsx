
// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { Link } from 'react-router-dom';

// const API_URL = 'http://localhost:8080/customer';

// function TransactionHistory() {

//     const [transactions, setTransactions] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState('');

//     useEffect(() => {
//         loadTransactions();
//     }, []);

//     const loadTransactions = async () => {
//         try {
//             setLoading(true);
//             setError('');

//             const savedUser = localStorage.getItem('bankUser');

//             if (!savedUser) {
//                 setError('Please login to view your transactions.');
//                 return;
//             }

//             const user = JSON.parse(savedUser);

//             const response = await axios.get(
//                 `${API_URL}/viewTran/${user.accountNumber}`,
//                 {
//                     params: {
//                         customerId: String(user.id)
//                     }
//                 }
//             );

//             // Show latest transactions first
//             const sortedTransactions = response.data.sort(
//                 (a, b) =>
//                     new Date(b.transactionDate || 0) -
//                     new Date(a.transactionDate || 0)
//             );

//             setTransactions(sortedTransactions);

//         } catch (err) {
//             console.log(err);
//             setError('Unable to load transactions. Please try again.');
//         } finally {
//             setLoading(false);
//         }
//     };

//     const formatDate = (date) => {
//         if (!date) {
//             return 'Date not available';
//         }

//         const transactionDate = new Date(date);

//         if (isNaN(transactionDate.getTime())) {
//             return 'Date not available';
//         }

//         return transactionDate.toLocaleString('en-IN', {
//             day: '2-digit',
//             month: 'short',
//             year: 'numeric',
//             hour: '2-digit',
//             minute: '2-digit',
//             hour12: true
//         });
//     };

//     const formatAmount = (amount) => {
//         return Number(amount).toLocaleString('en-IN', {
//             minimumFractionDigits: 2,
//             maximumFractionDigits: 2
//         });
//     };

//     return (
//         <div className="money-page">

//             <section className="inner-hero">
//                 <div className="container">
//                     <div className="row align-items-center">
//                         <div className="col-md-8">
//                             <span className="hero-tag">
//                                 <i className="bi bi-clock-history me-2"></i>
//                                 ACCOUNT ACTIVITY
//                             </span>

//                             <h1>Transaction History</h1>

//                             <p>
//                                 View and track all your banking transactions
//                                 securely in one place.
//                             </p>
//                         </div>

//                         <div className="col-md-4 text-md-end">
//                             <Link
//                                 to="/customer/dashboard"
//                                 className="btn btn-outline-light"
//                             >
//                                 <i className="bi bi-arrow-left me-2"></i>
//                                 Back to Dashboard
//                             </Link>
//                         </div>
//                     </div>
//                 </div>
//             </section>

//             <section className="container py-5">

//                 <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
//                     <div>
//                         <h2 className="fw-bold">Recent Transactions</h2>
//                         <p className="text-muted mb-0">
//                             Total transactions: {transactions.length}
//                         </p>
//                     </div>

//                     <button
//                         className="btn btn-outline-primary"
//                         onClick={loadTransactions}
//                     >
//                         <i className="bi bi-arrow-clockwise me-2"></i>
//                         Refresh
//                     </button>
//                 </div>

//                 {loading && (
//                     <div className="text-center py-5">
//                         <div className="spinner-border text-primary"></div>
//                         <p className="mt-3">Loading transactions...</p>
//                     </div>
//                 )}

//                 {!loading && error && (
//                     <div className="alert alert-danger">
//                         {error}
//                     </div>
//                 )}

//                 {!loading && !error && transactions.length === 0 && (
//                     <div className="text-center py-5">
//                         <i className="bi bi-receipt display-1 text-muted"></i>
//                         <h4 className="mt-3">No Transactions Found</h4>
//                         <p className="text-muted">
//                             Your transactions will appear here after you
//                             deposit or withdraw money.
//                         </p>

//                         <Link
//                             to="/customer/deposit"
//                             className="btn btn-primary mt-2"
//                         >
//                             Make Your First Deposit
//                         </Link>
//                     </div>
//                 )}

//                 {!loading && !error && transactions.length > 0 && (
//                     <div className="table-responsive shadow-sm rounded-4">

//                         <table className="table table-hover align-middle mb-0">

//                             <thead className="table-dark">
//                                 <tr>
//                                     <th>Date & Time</th>
//                                     <th>Description</th>
//                                     <th>Type</th>
//                                     <th>Amount</th>
//                                     <th>Balance After</th>
//                                     <th>Status</th>
//                                 </tr>
//                             </thead>

//                             <tbody>
//                                 {transactions.map((transaction) => (
//                                     <tr key={transaction.id}>

//                                         <td>
//                                             <div className="fw-semibold">
//                                                 {formatDate(
//                                                     transaction.transactionDate
//                                                 )}
//                                             </div>
//                                         </td>

//                                         <td>
//                                             {transaction.description || 'Bank Transaction'}
//                                         </td>

//                                         <td>
//                                             {transaction.type === 'DEPOSIT' ? (
//                                                 <span className="badge bg-success-subtle text-success">
//                                                     <i className="bi bi-arrow-down-circle me-1"></i>
//                                                     DEPOSIT
//                                                 </span>
//                                             ) : (
//                                                 <span className="badge bg-danger-subtle text-danger">
//                                                     <i className="bi bi-arrow-up-circle me-1"></i>
//                                                     WITHDRAWAL
//                                                 </span>
//                                             )}
//                                         </td>

//                                         <td className="fw-bold">
//                                             <span className={
//                                                 transaction.type === 'DEPOSIT'
//                                                     ? 'text-success'
//                                                     : 'text-danger'
//                                             }>
//                                                 {transaction.type === 'DEPOSIT'
//                                                     ? '+ '
//                                                     : '- '}
//                                                 ₹{formatAmount(transaction.amount)}
//                                             </span>
//                                         </td>

//                                         <td>
//                                             {transaction.balanceAfter !== undefined
//                                                 ? `₹${formatAmount(transaction.balanceAfter)}`
//                                                 : 'N/A'}
//                                         </td>

//                                         <td>
//                                             <span className="badge bg-success">
//                                                 {transaction.status || 'SUCCESS'}
//                                             </span>
//                                         </td>

//                                     </tr>
//                                 ))}
//                             </tbody>

//                         </table>
//                     </div>
//                 )}

//             </section>
//         </div>
//     );
// }

// export default TransactionHistory;

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:8080/customer';

function TransactionHistory() {

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadTransactions();
    }, []);

    // Load customer transaction history
    const loadTransactions = async () => {

        try {

            setLoading(true);
            setError('');

            const savedUser = localStorage.getItem('bankUser');

            if (!savedUser) {
                setError('Please login to view your transactions.');
                return;
            }

            const user = JSON.parse(savedUser);

            if (!user.accountNumber) {
                setError('Account number not found. Please login again.');
                return;
            }

            const response = await axios.get(
                `${API_URL}/viewTran/${encodeURIComponent(user.accountNumber)}`
            );

            const transactionList = Array.isArray(response.data)
                ? response.data
                : [];

            // Show latest transactions first
            const sortedTransactions = transactionList.sort(
                (a, b) =>
                    new Date(b.transactionDate || 0) -
                    new Date(a.transactionDate || 0)
            );

            setTransactions(sortedTransactions);

        } catch (err) {

            console.error('Transaction loading error:', err);

            setError('Unable to load transactions. Please try again.');

        } finally {

            setLoading(false);

        }

    };

    // Format transaction date
    const formatDate = (date) => {

        if (!date) {
            return 'Date not available';
        }

        const transactionDate = new Date(date);

        if (isNaN(transactionDate.getTime())) {
            return 'Date not available';
        }

        return transactionDate.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

    };

    // Format amount
    const formatAmount = (amount) => {

        return Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    };

    // Normalize transaction type
    const getType = (transaction) => {

        const type = String(transaction.type || '')
            .trim()
            .toUpperCase();

        if (type === 'DEPOSIT') {
            return 'DEPOSIT';
        }

        if (
            type === 'WITHDRAWAL' ||
            type === 'WITHDRAW' ||
            type === 'CASH WITHDRAWAL'
        ) {
            return 'WITHDRAWAL';
        }

        return 'OTHER';

    };

    // Normalize transaction status
    const getStatus = (transaction) => {

        return String(transaction.status || 'SUCCESS')
            .trim()
            .toUpperCase();

    };

    return (

        <div className="money-page">

            {/* Hero Section */}
            <section className="inner-hero">

                <div className="container">

                    <div className="row align-items-center">

                        <div className="col-md-8">

                            <span className="hero-tag">

                                <i className="bi bi-clock-history me-2"></i>

                                ACCOUNT ACTIVITY

                            </span>

                            <h1>Transaction History</h1>

                            <p>
                                View and track all your banking transactions
                                securely in one place.
                            </p>

                        </div>

                        <div className="col-md-4 text-md-end">

                            <Link
                                to="/customer/dashboard"
                                className="btn btn-outline-light"
                            >

                                <i className="bi bi-arrow-left me-2"></i>

                                Back to Dashboard

                            </Link>

                        </div>

                    </div>

                </div>

            </section>

            {/* Transaction History Section */}
            <section className="container py-5">

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                    <div>

                        <h2 className="fw-bold">
                            Recent Transactions
                        </h2>

                        <p className="text-muted mb-0">
                            Total transactions: {transactions.length}
                        </p>

                    </div>

                    <button
                        className="btn btn-outline-primary"
                        onClick={loadTransactions}
                        type="button"
                    >

                        <i className="bi bi-arrow-clockwise me-2"></i>

                        Refresh

                    </button>

                </div>

                {/* Loading */}
                {loading && (

                    <div className="text-center py-5">

                        <div className="spinner-border text-primary"></div>

                        <p className="mt-3">
                            Loading transactions...
                        </p>

                    </div>

                )}

                {/* Error */}
                {!loading && error && (

                    <div className="alert alert-danger">
                        {error}
                    </div>

                )}

                {/* Empty Transactions */}
                {!loading && !error && transactions.length === 0 && (

                    <div className="text-center py-5">

                        <i className="bi bi-receipt display-1 text-muted"></i>

                        <h4 className="mt-3">
                            No Transactions Found
                        </h4>

                        <p className="text-muted">

                            Your transactions will appear here after you
                            deposit or withdraw money.

                        </p>

                        <Link
                            to="/customer/deposit"
                            className="btn btn-primary mt-2"
                        >

                            Make Your First Deposit

                        </Link>

                    </div>

                )}

                {/* Transactions Table */}
                {!loading && !error && transactions.length > 0 && (

                    <div className="table-responsive shadow-sm rounded-4">

                        <table className="table table-hover align-middle mb-0">

                            <thead className="table-dark">

                                <tr>

                                    <th>Date & Time</th>

                                    <th>Description</th>

                                    <th>Type</th>

                                    <th>Amount</th>

                                    <th>Balance After</th>

                                    <th>Status</th>

                                </tr>

                            </thead>

                            <tbody>

                                {transactions.map((transaction) => {

                                    const type = getType(transaction);
                                    const status = getStatus(transaction);

                                    return (

                                        <tr key={transaction.id}>

                                            {/* Date */}
                                            <td>

                                                <div className="fw-semibold">

                                                    {formatDate(
                                                        transaction.transactionDate
                                                    )}

                                                </div>

                                            </td>

                                            {/* Description */}
                                            <td>

                                                {transaction.description ||
                                                    'Bank Transaction'}

                                            </td>

                                            {/* Type */}
                                            <td>

                                                {type === 'DEPOSIT' ? (

                                                    <span className="badge bg-success-subtle text-success">

                                                        <i className="bi bi-arrow-down-circle me-1"></i>

                                                        DEPOSIT

                                                    </span>

                                                ) : (

                                                    <span className="badge bg-danger-subtle text-danger">

                                                        <i className="bi bi-arrow-up-circle me-1"></i>

                                                        WITHDRAWAL

                                                    </span>

                                                )}

                                            </td>

                                            {/* Amount */}
                                            <td className="fw-bold">

                                                <span className={

                                                    type === 'DEPOSIT'
                                                        ? 'text-success'
                                                        : 'text-danger'

                                                }>

                                                    {type === 'DEPOSIT'
                                                        ? '+ '
                                                        : '- '}

                                                    ₹{formatAmount(transaction.amount)}

                                                </span>

                                            </td>

                                            {/* Balance After */}
                                            <td>

                                                {transaction.balanceAfter !== undefined &&
                                                transaction.balanceAfter !== null

                                                    ? `₹${formatAmount(transaction.balanceAfter)}`

                                                    : 'N/A'}

                                            </td>

                                            {/* Status */}
                                            <td>

                                                <span className={

                                                    status === 'SUCCESS'
                                                        ? 'badge bg-success'
                                                        : status === 'FAILED'
                                                            ? 'badge bg-danger'
                                                            : 'badge bg-warning text-dark'

                                                }>

                                                    {status}

                                                </span>

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </div>

    );

}

export default TransactionHistory;
