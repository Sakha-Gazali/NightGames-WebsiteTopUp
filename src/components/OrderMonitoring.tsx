import { useState, useEffect } from 'react';
import type { Order } from '../types/database.types';
import './OrderMonitoring.css';

const OrderMonitoring = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
    const [searchQuery, setSearchQuery] = useState('');
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
    const [editingStatus, setEditingStatus] = useState<string>('');
    const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
    const [selectAll, setSelectAll] = useState(false);

    useEffect(() => {
        loadOrders();

        // Auto-refresh setiap 5 detik jika enabled
        if (refreshInterval) {
            const interval = setInterval(loadOrders, refreshInterval * 1000);
            return () => clearInterval(interval);
        }
    }, [refreshInterval]);

    const loadOrders = () => {
        try {
            // Load dari localStorage
            const storedTransactions = localStorage.getItem('user_transactions');

            if (storedTransactions) {
                const allTransactions = JSON.parse(storedTransactions);
                // Tampilkan SEMUA transaksi dari SEMUA user (tidak ada filter email)
                setOrders(allTransactions);
            } else {
                setOrders([]);
            }
        } catch (error) {
            console.error('Error loading orders:', error);
            setOrders([]);
        }
    };

    const handleStatusEdit = (orderId: string, currentStatus: string) => {
        setEditingOrderId(orderId);
        setEditingStatus(currentStatus);
    };

    const handleStatusUpdate = (orderId: string) => {
        try {
            const storedTransactions = localStorage.getItem('user_transactions');
            if (!storedTransactions) return;

            const allTransactions = JSON.parse(storedTransactions);
            const updatedTransactions = allTransactions.map((order: Order) => {
                if (order.id === orderId) {
                    return {
                        ...order,
                        status: editingStatus,
                        updated_at: new Date(),
                        // Update payment_status jika status completed
                        payment_status: editingStatus === 'completed' ? 'paid' : order.payment_status,
                        completed_at: editingStatus === 'completed' ? new Date() : order.completed_at,
                        cancelled_at: editingStatus === 'cancelled' || editingStatus === 'failed' ? new Date() : order.cancelled_at,
                    };
                }
                return order;
            });

            localStorage.setItem('user_transactions', JSON.stringify(updatedTransactions));
            setOrders(updatedTransactions);
            setEditingOrderId(null);
            setEditingStatus('');
        } catch (error) {
            console.error('Error updating order status:', error);
            alert('Gagal mengupdate status order');
        }
    };

    const handleStatusCancel = () => {
        setEditingOrderId(null);
        setEditingStatus('');
    };

    const handleDeleteOrder = (orderId: string, orderNumber: string) => {
        const confirmed = window.confirm(
            `Apakah Anda yakin ingin menghapus order ${orderNumber}?\n\nTindakan ini tidak dapat dibatalkan.`
        );

        if (!confirmed) return;

        try {
            // PENTING: Simpan data autentikasi sebelum operasi
            const authData = sessionStorage.getItem('nightgames_user') || localStorage.getItem('nightgames_user');

            const storedTransactions = localStorage.getItem('user_transactions');
            if (!storedTransactions) return;

            const allTransactions = JSON.parse(storedTransactions);
            const updatedTransactions = allTransactions.filter((order: Order) => order.id !== orderId);

            // HANYA update user_transactions, jangan sentuh data lain
            localStorage.setItem('user_transactions', JSON.stringify(updatedTransactions));

            // Pastikan data autentikasi tetap ada (safety check)
            if (authData) {
                if (!sessionStorage.getItem('nightgames_user')) {
                    sessionStorage.setItem('nightgames_user', authData);
                }
                if (!localStorage.getItem('nightgames_user')) {
                    // No longer strictly necessary but kept for one-time legacy support
                    localStorage.setItem('nightgames_user', authData);
                }
            }

            setOrders(updatedTransactions);
            setSelectedOrders(new Set()); // Clear selection after delete
            alert('Order berhasil dihapus');
        } catch (error) {
            console.error('Error deleting order:', error);
            alert('Gagal menghapus order');
        }
    };

    const handleSelectOrder = (orderId: string) => {
        const newSelected = new Set(selectedOrders);
        if (newSelected.has(orderId)) {
            newSelected.delete(orderId);
        } else {
            newSelected.add(orderId);
        }
        setSelectedOrders(newSelected);
        setSelectAll(newSelected.size === filteredOrders.length && filteredOrders.length > 0);
    };

    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedOrders(new Set());
            setSelectAll(false);
        } else {
            const allOrderIds = new Set(filteredOrders.map(order => order.id));
            setSelectedOrders(allOrderIds);
            setSelectAll(true);
        }
    };

    const handleBulkDelete = () => {
        if (selectedOrders.size === 0) {
            alert('Pilih minimal satu order untuk dihapus');
            return;
        }

        const confirmed = window.confirm(
            `Apakah Anda yakin ingin menghapus ${selectedOrders.size} order yang dipilih?\n\nTindakan ini tidak dapat dibatalkan.`
        );

        if (!confirmed) return;

        try {
            // PENTING: Simpan data autentikasi sebelum operasi
            const authData = sessionStorage.getItem('nightgames_user') || localStorage.getItem('nightgames_user');

            const storedTransactions = localStorage.getItem('user_transactions');
            if (!storedTransactions) return;

            const allTransactions = JSON.parse(storedTransactions);
            const updatedTransactions = allTransactions.filter((order: Order) => !selectedOrders.has(order.id));

            // HANYA update user_transactions, jangan sentuh data lain
            localStorage.setItem('user_transactions', JSON.stringify(updatedTransactions));

            // Pastikan data autentikasi tetap ada (safety check)
            if (authData) {
                if (!sessionStorage.getItem('nightgames_user')) {
                    sessionStorage.setItem('nightgames_user', authData);
                }
                if (!localStorage.getItem('nightgames_user')) {
                    localStorage.setItem('nightgames_user', authData);
                }
            }

            setOrders(updatedTransactions);
            setSelectedOrders(new Set());
            setSelectAll(false);
            alert(`${selectedOrders.size} order berhasil dihapus`);
        } catch (error) {
            console.error('Error bulk deleting orders:', error);
            alert('Gagal menghapus order');
        }
    };

    const filteredOrders = orders
        .filter(order => {
            if (filterStatus !== 'all' && order.status !== filterStatus) return false;
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                return (
                    order.order_number.toLowerCase().includes(query) ||
                    order.customer_email?.toLowerCase().includes(query) ||
                    order.customer_game_id?.toLowerCase().includes(query)
                );
            }
            return true;
        })
        .sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
        });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'status-completed';
            case 'processing':
                return 'status-processing';
            case 'pending':
                return 'status-pending';
            case 'failed':
                return 'status-failed';
            case 'cancelled':
                return 'status-cancelled';
            default:
                return 'status-default';
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: { [key: string]: string } = {
            completed: 'Selesai',
            processing: 'Diproses',
            pending: 'Menunggu',
            failed: 'Gagal',
            cancelled: 'Dibatalkan',
            refunded: 'Dikembalikan',
        };
        return labels[status] || status;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date: Date | null) => {
        if (!date) return '-';
        return new Date(date).toLocaleString('id-ID', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    const activeOrdersCount = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;

    return (
        <div className="order-monitoring">
            <div className="monitoring-header">
                <div className="monitoring-title">
                    <h2>Monitoring Orderan</h2>
                    <span className="order-count">{orders.length} total</span>
                </div>
                <div className="monitoring-stats">
                    <div className="stat-card">
                        <span className="stat-label">Aktif</span>
                        <span className="stat-value">{activeOrdersCount}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Selesai Hari Ini</span>
                        <span className="stat-value">{orders.filter(o => o.status === 'completed').length}</span>
                    </div>
                </div>
            </div>

            <div className="monitoring-controls">
                <div className="control-group">
                    <input
                        type="text"
                        placeholder="Cari order number, email, atau player ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="control-group">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="filter-select"
                    >
                        <option value="all">Semua Status</option>
                        <option value="pending">Menunggu</option>
                        <option value="processing">Diproses</option>
                        <option value="completed">Selesai</option>
                        <option value="failed">Gagal</option>
                        <option value="cancelled">Dibatalkan</option>
                    </select>
                </div>

                <div className="control-group">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
                        className="filter-select"
                    >
                        <option value="newest">Terbaru</option>
                        <option value="oldest">Terlama</option>
                    </select>
                </div>

                <div className="control-group">
                    <select
                        value={refreshInterval?.toString() || 'off'}
                        onChange={(e) =>
                            setRefreshInterval(e.target.value === 'off' ? null : parseInt(e.target.value))
                        }
                        className="filter-select"
                    >
                        <option value="off">Auto-refresh: Off</option>
                        <option value="5">Auto-refresh: 5 detik</option>
                        <option value="10">Auto-refresh: 10 detik</option>
                        <option value="30">Auto-refresh: 30 detik</option>
                    </select>
                </div>

                <button onClick={loadOrders} className="btn-refresh">
                    🔄 Refresh
                </button>

                {selectedOrders.size > 0 && (
                    <button onClick={handleBulkDelete} className="btn-bulk-delete">
                        🗑️ Hapus Terpilih ({selectedOrders.size})
                    </button>
                )}
            </div>

            <div className="orders-table-container">
                {filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <p>Tidak ada order yang ditemukan</p>
                    </div>
                ) : (
                    <div className="orders-table">
                        <div className="table-header">
                            <div className="col-select">
                                <input
                                    type="checkbox"
                                    checked={selectAll}
                                    onChange={handleSelectAll}
                                    className="order-checkbox"
                                    title="Select All"
                                />
                            </div>
                            <div className="col-order-number">Order</div>
                            <div className="col-customer">Customer</div>
                            <div className="col-player-id">Player ID</div>
                            <div className="col-amount">Jumlah</div>
                            <div className="col-payment">Payment</div>
                            <div className="col-status">Status</div>
                            <div className="col-date">Waktu</div>
                            <div className="col-actions">Actions</div>
                        </div>
                        {filteredOrders.map((order) => (
                            <div key={order.id} className={`table-row ${selectedOrders.has(order.id) ? 'selected' : ''}`}>
                                <div className="col-select">
                                    <input
                                        type="checkbox"
                                        checked={selectedOrders.has(order.id)}
                                        onChange={() => handleSelectOrder(order.id)}
                                        className="order-checkbox"
                                    />
                                </div>
                                <div className="col-order-number">
                                    <span className="order-badge">{order.order_number}</span>
                                </div>
                                <div className="col-customer">
                                    <div className="customer-info">
                                        <p className="email">{order.customer_email}</p>
                                        <p className="phone">{order.customer_phone}</p>
                                    </div>
                                </div>
                                <div className="col-player-id">
                                    <span className="player-id">{order.customer_game_id}</span>
                                </div>
                                <div className="col-amount">
                                    <div className="amount-info">
                                        <p className="final-amount">{formatCurrency(order.final_amount)}</p>
                                        {order.discount_amount > 0 && (
                                            <p className="discount">-{formatCurrency(order.discount_amount)}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="col-payment">
                                    <div className="payment-info">
                                        <p className="method">{order.payment_method || '-'}</p>
                                        <span className={`payment-status ${order.payment_status}`}>
                                            {order.payment_status === 'paid' ? '✓ Paid' : 'Unpaid'}
                                        </span>
                                    </div>
                                </div>
                                <div className="col-status">
                                    {editingOrderId === order.id ? (
                                        <div className="status-edit-group">
                                            <select
                                                value={editingStatus}
                                                onChange={(e) => setEditingStatus(e.target.value)}
                                                className="status-select"
                                            >
                                                <option value="pending">Menunggu</option>
                                                <option value="processing">Diproses</option>
                                                <option value="completed">Selesai</option>
                                                <option value="failed">Gagal</option>
                                                <option value="cancelled">Dibatalkan</option>
                                            </select>
                                            <button
                                                onClick={() => handleStatusUpdate(order.id)}
                                                className="btn-save"
                                                title="Save"
                                            >
                                                ✓
                                            </button>
                                            <button
                                                onClick={handleStatusCancel}
                                                className="btn-cancel"
                                                title="Cancel"
                                            >
                                                ✗
                                            </button>
                                        </div>
                                    ) : (
                                        <span className={`status-badge ${getStatusColor(order.status)}`}>
                                            {getStatusLabel(order.status)}
                                        </span>
                                    )}
                                </div>
                                <div className="col-date">
                                    <div className="date-info">
                                        <p className="created">{formatDate(order.created_at)}</p>
                                    </div>
                                </div>
                                <div className="col-actions">
                                    {editingOrderId !== order.id && (
                                        <div className="action-buttons">
                                            <button
                                                onClick={() => handleStatusEdit(order.id, order.status)}
                                                className="btn-edit"
                                                title="Edit Status"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => handleDeleteOrder(order.id, order.order_number)}
                                                className="btn-delete"
                                                title="Delete Order"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderMonitoring;
