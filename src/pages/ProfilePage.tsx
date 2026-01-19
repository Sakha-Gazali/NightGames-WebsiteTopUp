import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import type { Order, OrderStatus } from '../types/types';
import './ProfilePage.css';

const ProfilePage: React.FC = () => {
    const { user, logout, updateProfile } = useAuth();
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        phone_number: user?.phone_number || '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loadingOrders, setLoadingOrders] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleEdit = () => {
        setIsEditing(true);
        setSaveSuccess(false);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setFormData({
            full_name: user?.full_name || '',
            phone_number: user?.phone_number || '',
        });
    };

    const handleSave = async () => {
        setIsSaving(true);
        await updateProfile(formData);
        setIsSaving(false);
        setIsEditing(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Fetch transactions on mount
    useEffect(() => {
        fetchTransactions();
    }, [user?.email]);

    const fetchTransactions = () => {
        try {
            setLoadingOrders(true);
            const storedTransactions = localStorage.getItem('user_transactions');

            if (storedTransactions && user?.email) {
                const allTransactions = JSON.parse(storedTransactions);
                // Filter by logged-in user's email
                const userTransactions = allTransactions.filter(
                    (t: Order) => t.customer_email === user.email
                );
                setOrders(userTransactions);
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error('Error loading transactions:', error);
            setOrders([]);
        } finally {
            setLoadingOrders(false);
        }
    };

    // Calculate real statistics from user's transactions
    const stats = {
        totalOrders: orders.length,
        completedOrders: orders.filter(o => o.status === 'completed').length,
        totalSpent: orders
            .filter(o => o.status === 'completed')
            .reduce((sum, o) => sum + o.final_amount, 0),
    };

    const getStatusBadgeClass = (status: OrderStatus): string => {
        const statusClasses = {
            completed: 'status-success',
            pending: 'status-pending',
            processing: 'status-processing',
            failed: 'status-failed',
            cancelled: 'status-cancelled',
            refunded: 'status-refunded'
        };
        return statusClasses[status] || '';
    };

    const getStatusIcon = (status: OrderStatus): string => {
        const icons = {
            completed: '✓',
            pending: '⏳',
            processing: '⚙️',
            failed: '✗',
            cancelled: '🚫',
            refunded: '↩️'
        };
        return icons[status] || '•';
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="profile-page">
            <Header />
            <main className="main-content">
                <div className="profile-container">
                    {/* Header */}
                    <div className="profile-header">
                        <h1>My Profile</h1>
                    </div>

                    {/* Success Message */}
                    {saveSuccess && (
                        <div className="success-message">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M10 0C4.48 0 0 4.48 0 10s4.48 10 10 10 10-4.48 10-10S15.52 0 10 0zm-2 15l-5-5 1.41-1.41L8 12.17l7.59-7.59L17 6l-9 9z" fill="currentColor" />
                            </svg>
                            Profile updated successfully!
                        </div>
                    )}

                    <div className="profile-content">
                        {/* Sidebar Column */}
                        <aside className="profile-sidebar">
                            <div className="profile-card user-summary-card">
                                <div className="user-avatar-large">
                                    {user?.username?.charAt(0).toUpperCase()}
                                </div>
                                <div className="user-header-info">
                                    <h2>{user?.username}</h2>
                                    <p className="user-email">{user?.email}</p>
                                    <span className={`role-badge ${user?.role_name}`}>
                                        {user?.role_name === 'admin' ? '👑 Admin' : '👤 User'}
                                    </span>
                                </div>

                                <div className="sidebar-actions">
                                    {!isEditing ? (
                                        <>
                                            <button className="edit-button" onClick={handleEdit}>
                                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                                    <path d="M12.5 2.5l3 3L6 15H3v-3L12.5 2.5z" stroke="currentColor" strokeWidth="2" fill="none" />
                                                </svg>
                                                Edit Profile
                                            </button>
                                            <button className="logout-button" onClick={handleLogout}>
                                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                                    <path d="M7 13l-4-4 4-4M3 9h8M12 3h2a2 2 0 012 2v8a2 2 0 01-2 2h-2" stroke="currentColor" strokeWidth="2" fill="none" />
                                                </svg>
                                                Logout
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                className="save-button"
                                                onClick={handleSave}
                                                disabled={isSaving}
                                            >
                                                {isSaving ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button className="cancel-button" onClick={handleCancel}>
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </aside>

                        {/* Main Content Column */}
                        <div className="profile-main">
                            {/* User Details Card */}
                            <div className="profile-card info-card">
                                <h3>Account Information</h3>
                                {!isEditing ? (
                                    <div className="info-display">
                                        <div className="info-item">
                                            <label>Full Name</label>
                                            <p>{user?.full_name || '-'}</p>
                                        </div>
                                        <div className="info-item">
                                            <label>Phone Number</label>
                                            <p>{user?.phone_number || '-'}</p>
                                        </div>
                                        <div className="info-item">
                                            <label>Email Verified</label>
                                            <p>
                                                {user?.email_verified ? (
                                                    <span className="verified">✓ Verified</span>
                                                ) : (
                                                    <span className="unverified">✗ Not Verified</span>
                                                )}
                                            </p>
                                        </div>
                                        <div className="info-item">
                                            <label>Member Since</label>
                                            <p>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="info-edit">
                                        <div className="form-group">
                                            <label htmlFor="full_name">Full Name</label>
                                            <div className="input-wrapper">
                                                <input
                                                    type="text"
                                                    id="full_name"
                                                    name="full_name"
                                                    value={formData.full_name}
                                                    onChange={handleChange}
                                                    placeholder="Full Name"
                                                />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="phone_number">Phone Number</label>
                                            <div className="input-wrapper">
                                                <input
                                                    type="tel"
                                                    id="phone_number"
                                                    name="phone_number"
                                                    value={formData.phone_number}
                                                    onChange={handleChange}
                                                    placeholder="Phone Number"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Statistics Card */}
                            <div className="profile-card stats-card">
                                <h3>Order Statistics</h3>
                                <div className="stats-grid">
                                    <div className="stat-item">
                                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <path d="M9 11l3 3L22 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="white" strokeWidth="2" fill="none" />
                                            </svg>
                                        </div>
                                        <div className="stat-info">
                                            <p className="stat-value">{stats.totalOrders}</p>
                                            <p className="stat-label">Total Orders</p>
                                        </div>
                                    </div>

                                    <div className="stat-item">
                                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="none" />
                                                <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                        <div className="stat-info">
                                            <p className="stat-value">{stats.completedOrders}</p>
                                            <p className="stat-label">Completed</p>
                                        </div>
                                    </div>

                                    <div className="stat-item">
                                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <path d="M12 2v20M2 12h20" stroke="white" strokeWidth="2" strokeLinecap="round" />
                                                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="none" />
                                            </svg>
                                        </div>
                                        <div className="stat-info">
                                            <p className="stat-value">Rp {stats.totalSpent.toLocaleString('id-ID')}</p>
                                            <p className="stat-label">Total Spent</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction History */}
                            <div className="profile-card orders-card">
                                <h3>Transaction History</h3>
                                {loadingOrders ? (
                                    <div className="orders-loading">
                                        <div className="loading-spinner"></div>
                                        <p>Loading transactions...</p>
                                    </div>
                                ) : orders.length === 0 ? (
                                    <div className="orders-empty">
                                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                                            <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="2" opacity="0.3" fill="none" />
                                            <path d="M20 32h24M32 20v24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
                                        </svg>
                                        <p>No transactions yet</p>
                                        <button className="browse-button" onClick={() => navigate('/')}>
                                            Browse Games
                                        </button>
                                    </div>
                                ) : (
                                    <div className="orders-list">
                                        {orders.slice(0, 5).map(order => (
                                            <div key={order.id} className="order-item" onClick={() => setSelectedOrder(order)}>
                                                <div className="order-item-header">
                                                    {order.game_image && (
                                                        <img src={order.game_image} alt={order.game_name} className="order-game-thumb" />
                                                    )}
                                                    <div className="order-item-info">
                                                        <h4>{order.game_name || 'Unknown Game'}</h4>
                                                        <p className="order-number">#{order.order_number}</p>
                                                        <p className="order-date">{formatDate(order.created_at)}</p>
                                                    </div>
                                                </div>
                                                <div className="order-item-footer">
                                                    <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                                                        {getStatusIcon(order.status)} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                    </span>
                                                    <span className="order-amount">Rp {order.final_amount.toLocaleString('id-ID')}</span>
                                                </div>
                                            </div>
                                        ))}
                                        {orders.length > 5 && (
                                            <p className="view-all-hint">Showing 5 most recent transactions</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Transaction Detail Modal */}
                    {selectedOrder && (
                        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h2>Transaction Details</h2>
                                    <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
                                </div>

                                <div className="modal-body">
                                    <div className="detail-section">
                                        <h3>Order Information</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Order Number:</span>
                                                <span className="detail-value">{selectedOrder.order_number}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Date:</span>
                                                <span className="detail-value">{formatDate(selectedOrder.created_at)}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Status:</span>
                                                <span className={`status-badge ${getStatusBadgeClass(selectedOrder.status)}`}>
                                                    {getStatusIcon(selectedOrder.status)} {selectedOrder.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h3>Game Details</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Game:</span>
                                                <span className="detail-value">{selectedOrder.game_name}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Game ID/UID:</span>
                                                <span className="detail-value">{selectedOrder.customer_game_id}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h3>Payment Details</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Payment Method:</span>
                                                <span className="detail-value">{selectedOrder.payment_method || 'N/A'}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Total Amount:</span>
                                                <span className="detail-value total">Rp {selectedOrder.final_amount.toLocaleString('id-ID')}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button className="btn-secondary" onClick={() => setSelectedOrder(null)}>
                                        Tutup
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default ProfilePage;
