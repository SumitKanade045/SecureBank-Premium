
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

function AdminMessages() {

    const API_URL = 'http://localhost:8080/contact/admin';

    const navigate = useNavigate();
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const [messages, setMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [loading, setLoading] = useState(true);

    // Theme colors
    const colors = {
        background: isDark ? '#101c2d' : '#f3f6fc',
        card: isDark ? '#17283d' : '#ffffff',
        heading: isDark ? '#e5edf8' : '#142b4a',
        text: isDark ? '#c5d2e2' : '#526984',
        muted: isDark ? '#91a4bb' : '#8093ac',
        border: isDark ? '#2b4059' : '#e5ebf5',
        tableHeader: isDark ? '#20344c' : '#f5f8fd',
        hover: isDark ? '#203750' : '#f5f8fd'
    };

    // Load all customer messages
    const loadMessages = async () => {

        try {

            setLoading(true);

            const response = await axios.get(
                `${API_URL}/messages`
            );

            setMessages(response.data);

        } catch (error) {

            console.log('Messages Error:', error);

            alert('Unable to load customer messages.');

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        loadMessages();
    }, []);

    // View message details
    const viewMessage = async (id) => {

        try {

            const response = await axios.get(
                `${API_URL}/message/${id}`
            );

            setSelectedMessage(response.data);

            // Automatically mark unread message as read
            if (response.data.status === 'UNREAD') {

                await updateStatus(id, 'READ');

            }

        } catch (error) {

            console.log('View Message Error:', error);

            alert('Unable to view message.');

        }

    };

    // Update message status
    // Matches backend:
    // @PutMapping("/admin/message/{id}/{status}")
    const updateStatus = async (id, status) => {

        try {

            const response = await axios.put(
                `${API_URL}/message/${id}/${status}`
            );

            setMessages(prev =>
                prev.map(item =>
                    item.id === id ? response.data : item
                )
            );

            setSelectedMessage(response.data);

        } catch (error) {

            console.log('Status Update Error:', error);

            alert('Unable to update message status.');

        }

    };

    // Delete message
    const deleteMessage = async (id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this message?'
        );

        if (!confirmDelete) {
            return;
        }

        try {

            await axios.delete(
                `${API_URL}/message/${id}`
            );

            setMessages(prev =>
                prev.filter(item => item.id !== id)
            );

            setSelectedMessage(null);

            alert('Message deleted successfully.');

        } catch (error) {

            console.log('Delete Message Error:', error);

            alert('Unable to delete message.');

        }

    };

    // Status badge
    const getStatusBadge = (status) => {

        if (status === 'UNREAD') {
            return 'badge bg-danger';
        }

        if (status === 'READ') {
            return 'badge bg-warning text-dark';
        }

        return 'badge bg-success';

    };

    // Message counts
    const unreadCount = messages.filter(
        item => item.status === 'UNREAD'
    ).length;

    const readCount = messages.filter(
        item => item.status === 'READ'
    ).length;

    const repliedCount = messages.filter(
        item => item.status === 'REPLIED'
    ).length;

    // Common card style
    const cardStyle = {
        backgroundColor: colors.card,
        border: `1px solid ${colors.border}`,
        borderRadius: '22px',
        boxShadow: isDark
            ? '0 5px 18px rgba(0,0,0,0.15)'
            : '0 8px 25px rgba(35,65,110,0.06)',
        color: colors.heading
    };

    return (

        <div
            className="admin-messages-page"
            style={{
                backgroundColor: colors.background,
                color: colors.heading,
                minHeight: '100vh',
                padding: '40px 3%'
            }}
        >

            <style>
                {`

                    .admin-messages-page {
                        transition: background-color 0.3s ease;
                    }

                    .admin-messages-page .message-heading {
                        color: ${colors.heading};
                    }

                    .admin-messages-page .message-muted {
                        color: ${colors.muted};
                    }

                    .admin-messages-page .message-card {
                        transition: transform 0.2s ease, box-shadow 0.2s ease;
                    }

                    .admin-messages-page .message-stat-card:hover {
                        transform: translateY(-3px);
                    }

                    .admin-messages-page .message-table {
                        --bs-table-color: ${colors.text};
                        --bs-table-bg: ${colors.card};
                        --bs-table-border-color: ${colors.border};
                        --bs-table-hover-color: ${colors.heading};
                        --bs-table-hover-bg: ${colors.hover};

                        color: ${colors.text} !important;
                        background-color: ${colors.card} !important;
                        margin-bottom: 0;
                    }

                    .admin-messages-page .message-table thead th {
                        background-color: ${colors.tableHeader} !important;
                        color: ${colors.muted} !important;
                        border-color: ${colors.border} !important;
                        padding: 17px 13px;
                        font-size: 12px;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }

                    .admin-messages-page .message-table tbody td {
                        background-color: ${colors.card} !important;
                        color: ${colors.text} !important;
                        border-color: ${colors.border} !important;
                        padding: 17px 13px;
                        vertical-align: middle;
                    }

                    .admin-messages-page .message-table tbody tr:hover td {
                        background-color: ${colors.hover} !important;
                    }

                    .admin-messages-page .message-content {
                        background-color: ${colors.tableHeader};
                        color: ${colors.text};
                        border: 1px solid ${colors.border};
                        border-radius: 12px;
                    }

                    .admin-messages-page .message-divider {
                        border-color: ${colors.border};
                        opacity: 1;
                    }

                    .admin-messages-page .dashboard-back-btn {
                        background-color: ${isDark ? '#203750' : '#ffffff'};
                        color: ${isDark ? '#dce9f8' : '#2864c5'};
                        border: 1px solid ${isDark ? '#344c65' : '#dce7f5'};
                        border-radius: 12px;
                        padding: 11px 18px;
                        font-weight: 600;
                        transition: all 0.25s ease;
                    }

                    .admin-messages-page .dashboard-back-btn:hover {
                        background-color: #2864c5;
                        color: #ffffff;
                        border-color: #2864c5;
                        transform: translateY(-2px);
                    }

                    .admin-messages-page .message-refresh-btn {
                        border-radius: 12px;
                        padding: 11px 19px;
                    }

                    .admin-messages-page .message-stat-icon {
                        width: 52px;
                        height: 52px;
                        border-radius: 16px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 23px;
                    }

                    .admin-messages-page .message-detail-label {
                        color: ${colors.muted};
                        font-size: 13px;
                        margin-bottom: 7px;
                    }

                    .admin-messages-page .message-detail-value {
                        color: ${colors.heading};
                        font-weight: 700;
                    }

                    .admin-messages-page button:disabled {
                        opacity: 0.55;
                    }

                    @media (max-width: 768px) {
                        .admin-messages-page {
                            padding: 25px 15px !important;
                        }
                    }

                `}
            </style>

            {/* PAGE HEADER */}

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <div
                        className="text-primary fw-bold mb-2"
                        style={{
                            fontSize: '12px',
                            letterSpacing: '2px'
                        }}
                    >
                        ADMINISTRATION
                    </div>

                    <h2 className="fw-bold message-heading mb-2">
                        <i className="bi bi-envelope-paper me-2"></i>
                        Contact Messages
                    </h2>

                    <p className="message-muted mb-0">
                        Manage customer enquiries and messages.
                    </p>

                </div>

                <div className="d-flex flex-wrap gap-2">

                    <button
                        className="dashboard-back-btn"
                        onClick={() => navigate('/admin/dashboard')}
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Dashboard
                    </button>

                    <button
                        className="btn btn-primary message-refresh-btn"
                        onClick={loadMessages}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        Refresh
                    </button>

                </div>

            </div>

            {/* MESSAGE STATISTICS */}

            <div className="row g-4 mb-4">

                {/* UNREAD */}

                <div className="col-md-4">

                    <div
                        className="card border-0 message-card message-stat-card h-100"
                        style={cardStyle}
                    >

                        <div className="card-body p-4">

                            <div className="d-flex justify-content-between align-items-center mb-3">

                                <p className="message-muted mb-0 fw-semibold">
                                    Unread Messages
                                </p>

                                <div
                                    className="message-stat-icon"
                                    style={{
                                        backgroundColor: isDark ? '#472536' : '#eaf0ff',
                                        color: '#e74c65'
                                    }}
                                >
                                    <i className="bi bi-envelope"></i>
                                </div>

                            </div>

                            <h2 className="fw-bold mb-2 message-heading">
                                {unreadCount}
                            </h2>

                            <p className="message-muted small mb-0">
                                Messages waiting for review
                            </p>

                        </div>

                    </div>

                </div>

                {/* READ */}

                <div className="col-md-4">

                    <div
                        className="card border-0 message-card message-stat-card h-100"
                        style={cardStyle}
                    >

                        <div className="card-body p-4">

                            <div className="d-flex justify-content-between align-items-center mb-3">

                                <p className="message-muted mb-0 fw-semibold">
                                    Read Messages
                                </p>

                                <div
                                    className="message-stat-icon"
                                    style={{
                                        backgroundColor: isDark ? '#44391e' : '#fff4df',
                                        color: '#f0ad24'
                                    }}
                                >
                                    <i className="bi bi-envelope-open"></i>
                                </div>

                            </div>

                            <h2 className="fw-bold mb-2 message-heading">
                                {readCount}
                            </h2>

                            <p className="message-muted small mb-0">
                                Messages already reviewed
                            </p>

                        </div>

                    </div>

                </div>

                {/* REPLIED */}

                <div className="col-md-4">

                    <div
                        className="card border-0 message-card message-stat-card h-100"
                        style={cardStyle}
                    >

                        <div className="card-body p-4">

                            <div className="d-flex justify-content-between align-items-center mb-3">

                                <p className="message-muted mb-0 fw-semibold">
                                    Replied Messages
                                </p>

                                <div
                                    className="message-stat-icon"
                                    style={{
                                        backgroundColor: isDark ? '#1e423b' : '#e4f8f1',
                                        color: '#159d75'
                                    }}
                                >
                                    <i className="bi bi-check-circle"></i>
                                </div>

                            </div>

                            <h2 className="fw-bold mb-2 message-heading">
                                {repliedCount}
                            </h2>

                            <p className="message-muted small mb-0">
                                Customer enquiries completed
                            </p>

                        </div>

                    </div>

                </div>

            </div>

            {/* MESSAGES TABLE */}

            <div
                className="card border-0 message-card overflow-hidden mb-4"
                style={cardStyle}
            >

                <div
                    className="card-header border-0 py-4 px-4"
                    style={{
                        backgroundColor: colors.card,
                        borderBottom: `1px solid ${colors.border}`
                    }}
                >

                    <h5 className="fw-bold message-heading mb-1">
                        <i className="bi bi-inbox me-2 text-primary"></i>
                        All Customer Messages
                    </h5>

                    <small className="message-muted">
                        Total {messages.length} customer enquiries
                    </small>

                </div>

                <div className="card-body p-0">

                    {loading ? (

                        <div className="text-center py-5">

                            <div className="spinner-border text-primary"></div>

                            <p className="message-muted mt-3">
                                Loading messages...
                            </p>

                        </div>

                    ) : messages.length === 0 ? (

                        <div className="text-center py-5">

                            <i className="bi bi-inbox fs-1 message-muted"></i>

                            <h5 className="message-heading mt-3">
                                No Messages Found
                            </h5>

                            <p className="message-muted">
                                Customer messages will appear here.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle message-table">

                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Customer</th>
                                        <th>Email</th>
                                        <th>Subject</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {messages.map(item => (

                                        <tr key={item.id}>

                                            <td className="fw-semibold">
                                                {item.id}
                                            </td>

                                            <td className="fw-bold">
                                                {item.name}
                                            </td>

                                            <td>{item.email}</td>

                                            <td>{item.subject}</td>

                                            <td>
                                                {item.createdAt
                                                    ? new Date(item.createdAt).toLocaleString()
                                                    : '-'
                                                }
                                            </td>

                                            <td>
                                                <span className={getStatusBadge(item.status)}>
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td>

                                                <div className="d-flex gap-2">

                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => viewMessage(item.id)}
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        View
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => deleteMessage(item.id)}
                                                        title="Delete Message"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* SELECTED MESSAGE DETAILS */}

            {selectedMessage && (

                <div
                    className="card border-0 message-card overflow-hidden"
                    style={cardStyle}
                >

                    <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center px-4 py-3">

                        <h5 className="mb-0 fw-bold text-white">
                            <i className="bi bi-envelope-open me-2"></i>
                            Message Details
                        </h5>

                        <button
                            className="btn-close btn-close-white"
                            onClick={() => setSelectedMessage(null)}
                        ></button>

                    </div>

                    <div className="card-body p-4">

                        <div className="row g-4">

                            <div className="col-md-6">

                                <p className="message-detail-label">
                                    Customer Name
                                </p>

                                <h6 className="message-detail-value">
                                    {selectedMessage.name}
                                </h6>

                            </div>

                            <div className="col-md-6">

                                <p className="message-detail-label">
                                    Email Address
                                </p>

                                <h6 className="message-detail-value">
                                    {selectedMessage.email}
                                </h6>

                            </div>

                            <div className="col-md-6">

                                <p className="message-detail-label">
                                    Subject
                                </p>

                                <h6 className="message-detail-value">
                                    {selectedMessage.subject}
                                </h6>

                            </div>

                            <div className="col-md-6">

                                <p className="message-detail-label">
                                    Submitted Date
                                </p>

                                <h6 className="message-detail-value">
                                    {selectedMessage.createdAt
                                        ? new Date(selectedMessage.createdAt).toLocaleString()
                                        : '-'
                                    }
                                </h6>

                            </div>

                            <div className="col-12">

                                <p className="message-detail-label">
                                    Customer Message
                                </p>

                                <div
                                    className="message-content p-4"
                                    style={{ whiteSpace: 'pre-wrap' }}
                                >
                                    {selectedMessage.message}
                                </div>

                            </div>

                            <div className="col-12">

                                <p className="message-detail-label">
                                    Message Status
                                </p>

                                <span className={getStatusBadge(selectedMessage.status)}>
                                    {selectedMessage.status}
                                </span>

                            </div>

                        </div>

                        <hr className="message-divider my-4" />

                        <div className="d-flex flex-wrap gap-2">

                            <button
                                className="btn btn-warning"
                                disabled={selectedMessage.status === 'READ'}
                                onClick={() => updateStatus(selectedMessage.id, 'READ')}
                            >
                                <i className="bi bi-envelope-open me-2"></i>
                                Mark as Read
                            </button>

                            <button
                                className="btn btn-success"
                                disabled={selectedMessage.status === 'REPLIED'}
                                onClick={() => updateStatus(selectedMessage.id, 'REPLIED')}
                            >
                                <i className="bi bi-check-circle me-2"></i>
                                Mark as Replied
                            </button>

                            <button
                                className="btn btn-danger"
                                onClick={() => deleteMessage(selectedMessage.id)}
                            >
                                <i className="bi bi-trash me-2"></i>
                                Delete Message
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default AdminMessages;
