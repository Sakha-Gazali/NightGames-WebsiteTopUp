import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import type { Order, OrderStatus } from '../types/types';
import './TransactionsPage.css';

const CheckInvoicePage = () => {
    const [orderNumber, setOrderNumber] = useState('');
    const [foundOrder, setFoundOrder] = useState<Order | null>(null);
    const [searching, setSearching] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const handleSearch = () => {
        if (!orderNumber.trim()) return;

        setSearching(true);
        setNotFound(false);
        setFoundOrder(null);

        try {
            const storedTransactions = localStorage.getItem('user_transactions');
            if (storedTransactions) {
                const allTransactions = JSON.parse(storedTransactions);
                const order = allTransactions.find(
                    (t: Order) => t.order_number.toLowerCase() === orderNumber.trim().toLowerCase()
                );

                if (order) {
                    setFoundOrder(order);
                    setNotFound(false);
                } else {
                    setFoundOrder(null);
                    setNotFound(true);
                }
            } else {
                setNotFound(true);
            }
        } catch (error) {
            console.error('Error searching order:', error);
            setNotFound(true);
        } finally {
            setSearching(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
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
        <div className="transactions-page check-invoice-page">
            <Header />
            <main className="main-content">
                <div className="check-invoice-container">
                    {/* Header */}
                    <div className="page-header-center">
                        <div className="header-icon">🔍</div>
                        <h1>Cek Invoice</h1>
                        <p>Masukkan nomor invoice untuk melihat detail transaksi Anda</p>
                    </div>

                    {/* Search Form */}
                    <div className="search-form">
                        <div className="search-input-group">
                            <input
                                type="text"
                                placeholder="Masukkan nomor invoice (contoh: ORD-20240107-ABC123)"
                                value={orderNumber}
                                onChange={(e) => setOrderNumber(e.target.value)}
                                onKeyPress={handleKeyPress}
                                className="search-input-large"
                            />
                            <button
                                className="btn-search-large"
                                onClick={handleSearch}
                                disabled={searching || !orderNumber.trim()}
                            >
                                {searching ? 'Mencari...' : 'Lacak Invoice'}
                            </button>
                        </div>
                    </div>

                    {/* Search Results */}
                    {foundOrder && (
                        <div className="search-result">
                            <div className="result-header">
                                <h2>Invoice Ditemukan</h2>
                            </div>
                            <div className="transaction-card-large" onClick={() => setSelectedOrder(foundOrder)}>
                                <div className="card-header">
                                    <div className="order-info">
                                        <span className="order-number">{foundOrder.order_number}</span>
                                        <span className="order-date">{formatDate(foundOrder.created_at)}</span>
                                    </div>
                                    <span className={`status-badge ${getStatusBadgeClass(foundOrder.status)}`}>
                                        {getStatusIcon(foundOrder.status)} {foundOrder.status.charAt(0).toUpperCase() + foundOrder.status.slice(1)}
                                    </span>
                                </div>

                                <div className="card-body">
                                    {foundOrder.game_image && (
                                        <img src={foundOrder.game_image} alt={foundOrder.game_name} className="game-thumbnail" />
                                    )}
                                    <div className="order-details">
                                        <h3 className="game-name">{foundOrder.game_name || 'Unknown Game'}</h3>
                                        <p className="game-id">Game ID: {foundOrder.customer_game_id}</p>
                                        {foundOrder.payment_method && (
                                            <p className="payment-method">Payment: {foundOrder.payment_method}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="card-footer">
                                    <span className="total-label">Total:</span>
                                    <span className="total-amount">Rp {foundOrder.final_amount.toLocaleString('id-ID')}</span>
                                </div>

                                <div className="view-details-hint">
                                    <span>Klik untuk melihat detail lengkap →</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Not Found */}
                    {notFound && (
                        <div className="not-found-state">
                            <div className="not-found-icon">❌</div>
                            <h3>Invoice Tidak Ditemukan</h3>
                            <p>Nomor invoice "{orderNumber}" tidak ditemukan di sistem kami.</p>
                            <ul className="search-tips">
                                <li>Pastikan nomor invoice yang Anda masukkan benar</li>
                                <li>Periksa kembali email konfirmasi transaksi Anda</li>
                                <li>Transaksi baru mungkin memerlukan beberapa saat untuk muncul</li>
                            </ul>
                        </div>
                    )}

                    {/* Empty State */}
                    {!foundOrder && !notFound && !searching && (
                        <div className="empty-state-search">
                            <div className="empty-icon">📋</div>
                            <h3>Mulai Pencarian</h3>
                            <p>Masukkan nomor invoice Anda di atas untuk melacak status transaksi</p>
                        </div>
                    )}

                    {/* Detail Modal */}
                    {selectedOrder && (
                        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h2>Detail Invoice</h2>
                                    <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
                                </div>

                                <div className="modal-body">
                                    <div className="detail-section">
                                        <h3>Informasi Pesanan</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Nomor Invoice:</span>
                                                <span className="detail-value">{selectedOrder.order_number}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Tanggal:</span>
                                                <span className="detail-value">{formatDate(selectedOrder.created_at)}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Status:</span>
                                                <span className={`status-badge ${getStatusBadgeClass(selectedOrder.status)}`}>
                                                    {getStatusIcon(selectedOrder.status)} {selectedOrder.status}
                                                </span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Status Pembayaran:</span>
                                                <span className="detail-value">{selectedOrder.payment_status}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h3>Detail Game</h3>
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
                                        <h3>Informasi Kontak</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Email:</span>
                                                <span className="detail-value">{selectedOrder.customer_email}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Telepon:</span>
                                                <span className="detail-value">{selectedOrder.customer_phone}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h3>Detail Pembayaran</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Metode Pembayaran:</span>
                                                <span className="detail-value">{selectedOrder.payment_method || 'N/A'}</span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Total Pembayaran:</span>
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

export default CheckInvoicePage;
