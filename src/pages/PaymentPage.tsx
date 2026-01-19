import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import type { Order } from '../types/types';
import './PaymentPage.css';

type PaymentStatus = 'success' | 'pending' | 'failed' | 'cancelled' | 'loading';

interface PaymentInfo {
    va_number?: string;
    bank?: string;
    payment_type?: string;
    bill_key?: string;
    biller_code?: string;
    expiry_time?: string;
    qr_string?: string;
}

const PaymentPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState<PaymentStatus>('loading');
    const [order, setOrder] = useState<Order | null>(null);
    const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({});
    const [timeLeft, setTimeLeft] = useState<string>('');

    useEffect(() => {
        const orderId = searchParams.get('order_id');
        const transactionStatus = searchParams.get('transaction_status');

        if (!orderId) {
            // No order_id, redirect to home
            navigate('/');
            return;
        }

        // Load order from localStorage first
        const stored = localStorage.getItem('user_transactions');
        let foundOrder: any = null;
        if (stored) {
            const transactions = JSON.parse(stored);
            foundOrder = transactions.find((t: any) => t.order_number === orderId || t.id === orderId);
            if (foundOrder) {
                setOrder(foundOrder);
            }
        }

        // Always fetch latest status from Midtrans to ensure accuracy
        fetchLatestStatus(orderId, transactionStatus, foundOrder);
    }, [searchParams, navigate]);

    const fetchLatestStatus = async (orderId: string, urlStatus: string | null, localOrder: any) => {
        try {
            // Check if urlStatus indicates cancellation first
            if (urlStatus === 'cancel' || urlStatus === 'cancelled') {
                console.log('Transaction was cancelled by user');
                setStatus('cancelled');
                return;
            }

            const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
            const response = await fetch(`${backendUrl}/api/midtrans/transactions?order_id=${orderId}`);

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.transaction) {
                    const transaction = data.transaction;
                    console.log('Midtrans Transaction Response:', transaction);
                    const latestStatus = transaction.transaction_status;

                    // Determine actual status from Midtrans
                    let actualStatus: PaymentStatus = 'pending';
                    if (latestStatus === 'settlement' || latestStatus === 'capture') {
                        actualStatus = 'success';
                    } else if (latestStatus === 'pending') {
                        actualStatus = 'pending';
                    } else if (latestStatus === 'deny' || latestStatus === 'expire' || latestStatus === 'failure') {
                        actualStatus = 'failed';
                    } else if (latestStatus === 'cancel') {
                        actualStatus = 'cancelled';
                    }

                    setStatus(actualStatus);

                    // Update localStorage with latest status
                    if (localOrder) {
                        updateLocalStorageStatus(orderId, latestStatus);
                    }

                    // Extract payment details for pending transactions
                    if (actualStatus === 'pending') {
                        const info: PaymentInfo = {
                            payment_type: transaction.payment_type,
                            expiry_time: transaction.expiry_time
                        };

                        if (transaction.va_numbers && transaction.va_numbers.length > 0) {
                            info.va_number = transaction.va_numbers[0].va_number;
                            info.bank = transaction.va_numbers[0].bank;
                        }

                        if (transaction.bill_key) {
                            info.bill_key = transaction.bill_key;
                            info.biller_code = transaction.biller_code;
                        }

                        if (transaction.qr_string) {
                            info.qr_string = transaction.qr_string;
                        } else if (transaction.actions && Array.isArray(transaction.actions)) {
                            // Check actions for generate-qr-code or other QR relacionados
                            const qrAction = transaction.actions.find((a: any) =>
                                a.name === 'generate-qr-code' || a.name === 'qr-code'
                            );
                            if (qrAction) {
                                // If it's a direct URL to an image, we'll handle it in the render
                                info.qr_string = qrAction.url;
                            }
                        }

                        setPaymentInfo(info);
                    }
                    return;
                }
            }

            // If API call fails or transaction not found in Midtrans
            // This happens when user closes popup before selecting payment
            console.log('Transaction not found in Midtrans, checking localStorage and URL status');

            // Check localStorage for saved status
            if (localOrder && localOrder.status === 'cancelled') {
                console.log('Found cancelled status in localStorage');
                setStatus('cancelled');
                return;
            }

            // Fallback to URL status
            let detectedStatus: PaymentStatus = 'cancelled'; // Default to cancelled if not found
            if (urlStatus === 'settlement' || urlStatus === 'capture') {
                detectedStatus = 'success';
            } else if (urlStatus === 'pending') {
                detectedStatus = 'pending';
            } else if (urlStatus === 'deny' || urlStatus === 'expire' || urlStatus === 'failure') {
                detectedStatus = 'failed';
            } else if (urlStatus === 'cancel' || urlStatus === 'cancelled') {
                detectedStatus = 'cancelled';
            }

            console.log('Using fallback status:', detectedStatus);
            setStatus(detectedStatus);

        } catch (error) {
            console.error('Error fetching latest status:', error);

            // Check localStorage for saved status on error
            if (localOrder && localOrder.status === 'cancelled') {
                console.log('Found cancelled status in localStorage (error fallback)');
                setStatus('cancelled');
                return;
            }

            // Fallback to URL status on error
            let detectedStatus: PaymentStatus = 'cancelled'; // Default to cancelled on error
            if (urlStatus === 'settlement' || urlStatus === 'capture') {
                detectedStatus = 'success';
            } else if (urlStatus === 'pending') {
                detectedStatus = 'pending';
            } else if (urlStatus === 'deny' || urlStatus === 'expire' || urlStatus === 'failure') {
                detectedStatus = 'failed';
            } else if (urlStatus === 'cancel' || urlStatus === 'cancelled') {
                detectedStatus = 'cancelled';
            }

            console.log('Using error fallback status:', detectedStatus);
            setStatus(detectedStatus);
        }
    };

    const updateLocalStorageStatus = (orderId: string, newStatus: string) => {
        try {
            const stored = localStorage.getItem('user_transactions');
            if (stored) {
                const transactions = JSON.parse(stored);
                const updatedTransactions = transactions.map((t: any) => {
                    if (t.order_number === orderId || t.id === orderId) {
                        return {
                            ...t,
                            status: newStatus === 'settlement' || newStatus === 'capture' ? 'completed' :
                                newStatus === 'pending' ? 'pending' :
                                    newStatus === 'cancel' ? 'cancelled' : 'failed',
                            payment_status: newStatus === 'settlement' || newStatus === 'capture' ? 'paid' : 'unpaid'
                        };
                    }
                    return t;
                });
                localStorage.setItem('user_transactions', JSON.stringify(updatedTransactions));

                // Update order state with latest data
                const updatedOrder = updatedTransactions.find((t: any) => t.order_number === orderId || t.id === orderId);
                if (updatedOrder) {
                    setOrder(updatedOrder);
                }
            }
        } catch (error) {
            console.error('Error updating localStorage:', error);
        }
    };

    // Countdown timer for pending payments
    useEffect(() => {
        if (status === 'pending' && paymentInfo.expiry_time) {
            const updateTimer = () => {
                const now = new Date().getTime();
                const expiry = new Date(paymentInfo.expiry_time!).getTime();
                const distance = expiry - now;

                if (distance < 0) {
                    setTimeLeft('Expired');
                    return;
                }

                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            };

            updateTimer();
            const interval = setInterval(updateTimer, 1000);
            return () => clearInterval(interval);
        }
    }, [status, paymentInfo.expiry_time]);

    // Auto-refresh status polling for pending payments
    useEffect(() => {
        const orderId = searchParams.get('order_id');

        // Only poll if status is pending
        if (status === 'pending' && orderId) {
            console.log('Starting auto-refresh polling for order:', orderId);

            // Poll every 10 seconds
            const pollInterval = setInterval(async () => {
                console.log('Auto-refreshing status...');
                const stored = localStorage.getItem('user_transactions');
                let localOrder: any = null;
                if (stored) {
                    const transactions = JSON.parse(stored);
                    localOrder = transactions.find((t: any) => t.order_number === orderId || t.id === orderId);
                }

                await fetchLatestStatus(orderId, null, localOrder);
            }, 10000); // Poll every 10 seconds

            return () => {
                console.log('Stopping auto-refresh polling');
                clearInterval(pollInterval);
            };
        }
    }, [status, searchParams]);

    const getStatusIcon = () => {
        switch (status) {
            case 'success':
                return '✓';
            case 'pending':
                return '⏳';
            case 'failed':
                return '✗';
            case 'cancelled':
                return '🚫';
            default:
                return '⏳';
        }
    };

    const getStatusTitle = () => {
        switch (status) {
            case 'success':
                return 'Pembayaran Berhasil!';
            case 'pending':
                return 'Menunggu Pembayaran';
            case 'failed':
                return 'Pembayaran Gagal';
            case 'cancelled':
                return 'Pembayaran Dibatalkan';
            default:
                return 'Memproses...';
        }
    };

    const getStatusMessage = () => {
        switch (status) {
            case 'success':
                return 'Transaksi Anda telah berhasil diproses. Top-up akan segera masuk ke akun game Anda.';
            case 'pending':
                return 'Silakan selesaikan pembayaran sesuai instruksi di bawah ini.';
            case 'failed':
                return 'Transaksi gagal diproses. Silakan coba lagi atau hubungi customer service.';
            case 'cancelled':
                return 'Anda membatalkan transaksi. Silakan buat pesanan baru jika ingin melanjutkan.';
            default:
                return 'Memproses transaksi...';
        }
    };

    const getPaymentMethodName = (type?: string) => {
        if (!type) return 'Unknown';
        const methods: { [key: string]: string } = {
            'bank_transfer': 'Transfer Bank',
            'echannel': 'Mandiri Bill Payment',
            'bca_va': 'BCA Virtual Account',
            'bni_va': 'BNI Virtual Account',
            'bri_va': 'BRI Virtual Account',
            'permata_va': 'Permata Virtual Account',
            'other_va': 'Virtual Account',
            'gopay': 'GoPay',
            'shopeepay': 'ShopeePay',
            'qris': 'QRIS',
            'credit_card': 'Kartu Kredit'
        };
        return methods[type] || type;
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('Berhasil disalin!');
    };

    if (status === 'loading') {
        return (
            <div className="payment-page">
                <Header />
                <main className="main-content">
                    <div className="payment-loading">
                        <div className="loading-spinner"></div>
                        <p>Memuat informasi pembayaran...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="payment-page">
            <Header />
            <main className="main-content">
                <div className="payment-container">
                    {/* Status Card */}
                    <div className={`payment-status-card ${status}`}>
                        <div className="status-icon">{getStatusIcon()}</div>
                        <h1 className="status-title">{getStatusTitle()}</h1>
                        <p className="status-message">{getStatusMessage()}</p>
                        {order && (
                            <div className="order-id-display">
                                <span>Order ID:</span>
                                <strong>{order.order_number}</strong>
                            </div>
                        )}
                    </div>

                    {/* Payment Instructions for Pending */}
                    {status === 'pending' && (
                        <div className="payment-instructions-card">
                            <h2>Instruksi Pembayaran</h2>

                            {timeLeft && timeLeft !== 'Expired' && (
                                <div className="payment-timer">
                                    <span className="timer-label">Selesaikan Pembayaran Dalam:</span>
                                    <span className="timer-value">{timeLeft}</span>
                                </div>
                            )}

                            <div className="payment-method-info">
                                <div className="info-row">
                                    <span className="info-label">Metode Pembayaran:</span>
                                    <span className="info-value">{getPaymentMethodName(paymentInfo.payment_type)}</span>
                                </div>

                                {paymentInfo.va_number && (
                                    <div className="info-row highlight">
                                        <span className="info-label">
                                            {paymentInfo.bank ? `Virtual Account ${paymentInfo.bank.toUpperCase()}:` : 'Virtual Account:'}
                                        </span>
                                        <div className="copy-field">
                                            <span className="info-value va-number">{paymentInfo.va_number}</span>
                                            <button
                                                className="btn-copy"
                                                onClick={() => copyToClipboard(paymentInfo.va_number!)}
                                            >
                                                Salin
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {paymentInfo.bill_key && (
                                    <>
                                        <div className="info-row highlight">
                                            <span className="info-label">Biller Code:</span>
                                            <div className="copy-field">
                                                <span className="info-value">{paymentInfo.biller_code}</span>
                                                <button
                                                    className="btn-copy"
                                                    onClick={() => copyToClipboard(paymentInfo.biller_code!)}
                                                >
                                                    Salin
                                                </button>
                                            </div>
                                        </div>
                                        <div className="info-row highlight">
                                            <span className="info-label">Bill Key:</span>
                                            <div className="copy-field">
                                                <span className="info-value">{paymentInfo.bill_key}</span>
                                                <button
                                                    className="btn-copy"
                                                    onClick={() => copyToClipboard(paymentInfo.bill_key!)}
                                                >
                                                    Salin
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {paymentInfo.qr_string && (
                                    <div className="qris-display">
                                        <div className="qris-card">
                                            <div className="qris-header">
                                                <div className="qris-branding">QRIS</div>
                                                <div className="qris-merchant-info">
                                                    <div className="merchant-name">NIGHT GAMES</div>
                                                </div>
                                            </div>
                                            <div className="qris-code-container">
                                                <img
                                                    src={paymentInfo.qr_string.startsWith('http')
                                                        ? paymentInfo.qr_string
                                                        : `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(paymentInfo.qr_string)}`
                                                    }
                                                    alt="QRIS Code"
                                                    className="qr-image"
                                                />
                                            </div>
                                            <div className="qris-footer">
                                                <p className="qris-hint">Scan QR di atas untuk membayar</p>
                                                <p className="qris-sub-hint">Mendukung GoPay, ShopeePay, Dana, LinkAja & Mobile Banking</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {order && (
                                    <div className="info-row highlight">
                                        <span className="info-label">Total Pembayaran:</span>
                                        <span className="info-value amount">Rp {order.total_amount.toLocaleString('id-ID')}</span>
                                    </div>
                                )}
                            </div>

                            <div className="payment-steps">
                                <h3>Cara Pembayaran:</h3>
                                {paymentInfo.va_number && (
                                    <ol>
                                        <li>Buka aplikasi mobile banking atau ATM bank {paymentInfo.bank?.toUpperCase()}</li>
                                        <li>Pilih menu Transfer/Bayar ke Virtual Account</li>
                                        <li>Masukkan nomor Virtual Account: <strong>{paymentInfo.va_number}</strong></li>
                                        <li>Masukkan jumlah yang harus dibayar: <strong>Rp {order?.total_amount.toLocaleString('id-ID')}</strong></li>
                                        <li>Konfirmasi pembayaran</li>
                                        <li>Simpan bukti pembayaran Anda</li>
                                    </ol>
                                )}
                                {paymentInfo.bill_key && (
                                    <ol>
                                        <li>Buka Mandiri Internet Banking atau Livin' by Mandiri</li>
                                        <li>Pilih menu "Pembayaran"</li>
                                        <li>Pilih "Multi Payment"</li>
                                        <li>Pilih penyedia jasa: Masukkan kode perusahaan <strong>{paymentInfo.biller_code}</strong></li>
                                        <li>Masukkan kode pembayaran: <strong>{paymentInfo.bill_key}</strong></li>
                                        <li>Konfirmasi dan selesaikan pembayaran</li>
                                    </ol>
                                )}
                                {paymentInfo.qr_string && (
                                    <ol>
                                        <li>Buka aplikasi pembayaran pilihan Anda (GoPay, ShopeePay, Dana, dll)</li>
                                        <li>Pilih menu "Scan" atau "Bayar"</li>
                                        <li>Arahkan kamera ke QR Code yang tersedia di atas</li>
                                        <li>Periksa detail pembayaran dan konfirmasi</li>
                                        <li>Masukkan PIN Anda untuk menyelesaikan transaksi</li>
                                        <li>Simpan bukti pembayaran Anda</li>
                                    </ol>
                                )}
                                {!paymentInfo.va_number && !paymentInfo.bill_key && !paymentInfo.qr_string && (
                                    <p>Silakan selesaikan pembayaran menggunakan metode yang telah Anda pilih.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Order Details */}
                    {order && (
                        <div className="order-details-card">
                            <h2>Detail Pesanan</h2>
                            <div className="order-info">
                                {order.game_image && (
                                    <div className="game-info">
                                        <img src={order.game_image} alt={order.game_name} className="game-image" />
                                        <div>
                                            <div className="game-name">{order.game_name}</div>
                                            <div className="game-id">ID: {order.customer_game_id}</div>
                                        </div>
                                    </div>
                                )}

                                {order.items && order.items.length > 0 && (
                                    <div className="order-items">
                                        {order.items.map((item, index) => (
                                            <div key={index} className="order-item">
                                                <div className="item-details">
                                                    <div className="item-name">{item.item_name}</div>
                                                    <div className="item-nominal">{item.item_nominal}</div>
                                                </div>
                                                <div className="item-price">
                                                    <div className="item-qty">{item.quantity}x</div>
                                                    <div className="item-total">Rp {item.subtotal.toLocaleString('id-ID')}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="order-summary">
                                    <div className="summary-row">
                                        <span>Total</span>
                                        <strong>Rp {order.total_amount.toLocaleString('id-ID')}</strong>
                                    </div>
                                    <div className="summary-row">
                                        <span>Metode Pembayaran</span>
                                        <strong>{getPaymentMethodName(order.payment_method)}</strong>
                                    </div>
                                    <div className="summary-row">
                                        <span>Status</span>
                                        <strong className={`status-badge ${order.status}`}>{order.status}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="payment-actions">
                        <button
                            className="btn-secondary"
                            onClick={() => navigate('/')}
                        >
                            Kembali ke Beranda
                        </button>
                        <button
                            className="btn-primary"
                            onClick={() => navigate('/transactions')}
                        >
                            Lihat Riwayat Transaksi
                        </button>
                        {(status === 'failed' || status === 'cancelled') && order?.game_name && (
                            <button
                                className="btn-retry"
                                onClick={() => navigate('/')}
                            >
                                Coba Lagi
                            </button>
                        )}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PaymentPage;
