import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getGames } from '../utils/storage';
import { showPaymentPopup, generateNewOrderId } from '../utils/midtrans';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import type { Game, TopUpItem, OrderData, MidtransResult } from '../types/types';
import './TopUpPage.css';

const TopUpPage = () => {
    const { gameId } = useParams<{ gameId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [game, setGame] = useState<Game | null>(null);

    // Section 1: User Data
    const [userData, setUserData] = useState({
        uid: '',
        server: '',
        email: '',
        password: '',
        nickname: '',
    });

    // Section 2: Selected Nominal
    const [selectedItem, setSelectedItem] = useState<TopUpItem | null>(null);

    // Section 3: Quantity
    const [quantity, setQuantity] = useState(1);

    // Section 4: Promo Code
    const [promoCode, setPromoCode] = useState('');

    // Section 5: Contact Details
    const [contactData, setContactData] = useState({
        whatsapp: '',
        email: '',
    });

    // Payment processing states
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<{
        show: boolean;
        type: 'success' | 'error' | 'pending' | null;
        message: string;
    }>({
        show: false,
        type: null,
        message: ''
    });

    useEffect(() => {
        if (gameId) {
            const games = getGames();
            const foundGame = games.find(g => g.id === gameId);
            if (foundGame) {
                setGame(foundGame);
            } else {
                // Game not found, redirect to home
                navigate('/');
            }
        }
    }, [gameId, navigate]);

    useEffect(() => {
        if (user) {
            setContactData({
                whatsapp: user.phone_number || '',
                email: user.email || '',
            });
        }
    }, [user]);

    const handleUserDataChange = (field: string, value: string) => {
        setUserData(prev => ({ ...prev, [field]: value }));
    };

    const handleContactChange = (field: string, value: string) => {
        setContactData(prev => ({ ...prev, [field]: value }));
    };

    const calculateTotal = () => {
        if (!selectedItem) return 0;
        return selectedItem.price * quantity;
    };

    const showNotification = (type: 'success' | 'error' | 'pending', message: string) => {
        setPaymentStatus({
            show: true,
            type,
            message
        });

        // Auto hide after 5 seconds for success/error
        if (type !== 'pending') {
            setTimeout(() => {
                setPaymentStatus({
                    show: false,
                    type: null,
                    message: ''
                });
            }, 5000);
        }
    };

    const handleSubmitOrder = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedItem || !game) {
            alert('Silakan pilih item dan game terlebih dahulu');
            return;
        }

        // Validate contact details
        if (!contactData.whatsapp || !contactData.email) {
            alert('Silakan lengkapi detail kontak');
            return;
        }

        setIsProcessing(true);

        try {
            // Prepare order data for Midtrans
            const orderId = generateNewOrderId();
            const orderData: OrderData = {
                orderId: orderId,
                amount: calculateTotal(),
                itemName: `${game.name} - ${selectedItem.name}`,
                quantity: quantity,
                customerDetails: {
                    first_name: userData.nickname || userData.uid || 'Customer',
                    email: contactData.email,
                    phone: contactData.whatsapp
                }
            };

            const saveTransaction = async (status: 'completed' | 'pending' | 'failed' | 'cancelled', result?: MidtransResult) => {
                try {
                    const transaction: any = {
                        id: result?.order_id || orderId,
                        order_number: result?.order_id || orderId,
                        game_name: game.name,
                        game_image: game.image,
                        customer_email: contactData.email,
                        customer_phone: contactData.whatsapp,
                        customer_game_id: userData.uid || userData.email || '',
                        total_amount: calculateTotal(),
                        final_amount: calculateTotal(),
                        status: status,
                        payment_method: result?.payment_type || 'unknown',
                        payment_status: status === 'completed' ? 'paid' : 'unpaid',
                        created_at: new Date().toISOString(),
                        items: [{
                            item_name: selectedItem.name,
                            item_nominal: selectedItem.nominal,
                            quantity: quantity,
                            unit_price: selectedItem.price,
                            subtotal: calculateTotal()
                        }]
                    };

                    const stored = localStorage.getItem('user_transactions');
                    let transactions = stored ? JSON.parse(stored) : [];

                    // Filter out existing same orderId to avoid duplicates on retries/status changes
                    transactions = transactions.filter((t: any) => t.id !== transaction.id);

                    transactions.unshift(transaction);
                    if (transactions.length > 50) transactions = transactions.slice(0, 50);

                    localStorage.setItem('user_transactions', JSON.stringify(transactions));
                    localStorage.setItem('userEmail', contactData.email);
                    console.log(`✅ Transaction (${status}) saved to localStorage`);
                } catch (e) {
                    console.error('Error saving transaction:', e);
                }
            };

            // Show Midtrans payment popup
            // Callbacks will redirect to /payment page with appropriate parameters
            await showPaymentPopup(orderData, {
                onSuccess: async (result: MidtransResult) => {
                    await saveTransaction(
                        result.transaction_status === 'settlement' ? 'completed' :
                            result.transaction_status === 'pending' ? 'pending' : 'failed',
                        result
                    );
                    setIsProcessing(false);
                    // Redirect to payment page with success status
                    navigate(`/payment?order_id=${result.order_id}&transaction_status=${result.transaction_status}`);
                },
                onPending: async (result: MidtransResult) => {
                    await saveTransaction('pending', result);
                    setIsProcessing(false);
                    // Redirect to payment page with pending status
                    navigate(`/payment?order_id=${result.order_id}&transaction_status=${result.transaction_status}`);
                },
                onError: async (result: MidtransResult) => {
                    await saveTransaction('failed', result);
                    setIsProcessing(false);
                    // Redirect to payment page with error status
                    navigate(`/payment?order_id=${result.order_id}&transaction_status=${result.transaction_status}`);
                },
                onClose: async () => {
                    // User closed popup - save as cancelled
                    await saveTransaction('cancelled');
                    setIsProcessing(false);
                    // Redirect to payment page with cancelled status
                    navigate(`/payment?order_id=${orderId}&transaction_status=cancel`);
                }
            });
        } catch (error) {
            setIsProcessing(false);
            const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan';

            if (errorMessage.includes('not configured')) {
                showNotification('error', 'Midtrans belum dikonfigurasi. Silakan tambahkan credentials di file .env');
            } else {
                showNotification('error', 'Gagal memproses pembayaran: ' + errorMessage);
            }
        }
    };

    if (!game) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="topup-page">
            <Header />
            <main className="main-content">
                <div className="topup-container">
                    {/* Header */}
                    <div className="topup-header">
                        <button className="btn-back" onClick={() => navigate('/')}>
                            ← Kembali
                        </button>
                        <div className="game-header-info">
                            <img src={game.image} alt={game.name} className="game-thumb" />
                            <div>
                                <h1>{game.name}</h1>
                                <p>{game.publisher}</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmitOrder} className="topup-form">
                        <div className="form-main">
                            {/* Section 1: User Data Input */}
                            <section className="form-section">
                                <h2>1. Masukkan Data Akun</h2>
                                {game.loginType === 'UID' ? (
                                    <div className="input-grid">
                                        <div className="input-group">
                                            <label>User ID *</label>
                                            <input
                                                type="text"
                                                value={userData.uid}
                                                onChange={(e) => handleUserDataChange('uid', e.target.value)}
                                                placeholder="Masukkan User ID"
                                                required
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label>{game.serverLabel || 'Server'} *</label>
                                            <input
                                                type="text"
                                                value={userData.server}
                                                onChange={(e) => handleUserDataChange('server', e.target.value)}
                                                placeholder={`Masukkan ${game.serverLabel || 'Server'}`}
                                                required
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="input-grid">
                                        <div className="input-group full-width">
                                            <label>Email/Username *</label>
                                            <input
                                                type="text"
                                                value={userData.email}
                                                onChange={(e) => handleUserDataChange('email', e.target.value)}
                                                placeholder="Masukkan Email atau Username"
                                                required
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label>Server *</label>
                                            <input
                                                type="text"
                                                value={userData.server}
                                                onChange={(e) => handleUserDataChange('server', e.target.value)}
                                                placeholder="Masukkan Server"
                                                required
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label>Password *</label>
                                            <input
                                                type="password"
                                                value={userData.password}
                                                onChange={(e) => handleUserDataChange('password', e.target.value)}
                                                placeholder="Masukkan Password"
                                                required
                                            />
                                        </div>
                                        <div className="input-group full-width">
                                            <label>Nickname + UID In-Game *</label>
                                            <input
                                                type="text"
                                                value={userData.nickname}
                                                onChange={(e) => handleUserDataChange('nickname', e.target.value)}
                                                placeholder="Masukkan Nickname dan UID"
                                                required
                                            />
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Section 2: Nominal Selection */}
                            <section className="form-section">
                                <h2>2. Pilih Nominal</h2>
                                {game.topUpItems && game.topUpItems.length > 0 ? (
                                    <div className="nominal-grid">
                                        {game.topUpItems.map((item: TopUpItem) => (
                                            <div
                                                key={item.id}
                                                className={`nominal-card ${selectedItem?.id === item.id ? 'selected' : ''}`}
                                                onClick={() => setSelectedItem(item)}
                                            >
                                                <div className="nominal-name">{item.name}</div>
                                                <div className="nominal-value">{item.nominal}</div>
                                                <div className="nominal-price">Rp {item.price.toLocaleString('id-ID')}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="no-items">Belum ada item top-up tersedia untuk game ini.</p>
                                )}
                            </section>

                            {/* Section 3: Purchase Quantity */}
                            <section className="form-section">
                                <h2>3. Jumlah Pembelian</h2>
                                <div className="input-group quantity-input">
                                    <label>Jumlah *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                        required
                                    />
                                    {selectedItem && (
                                        <div className="quantity-total">
                                            Total: Rp {calculateTotal().toLocaleString('id-ID')}
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Section 4: Promo Code */}
                            <section className="form-section">
                                <h2>4. Kode Promo (Opsional)</h2>
                                <div className="promo-input">
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => setPromoCode(e.target.value)}
                                        placeholder="Masukkan kode promo"
                                    />
                                    <button type="button" className="btn-apply-promo">
                                        Terapkan
                                    </button>
                                </div>
                            </section>

                            {/* Section 5: Contact Details */}
                            <section className="form-section">
                                <h2>5. Detail Kontak</h2>
                                <div className="input-grid">
                                    <div className="input-group">
                                        <label>WhatsApp *</label>
                                        <input
                                            type="tel"
                                            value={contactData.whatsapp}
                                            onChange={(e) => handleContactChange('whatsapp', e.target.value)}
                                            placeholder="08xxxxxxxxxx"
                                            required
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label>Email *</label>
                                        <input
                                            type="email"
                                            value={contactData.email}
                                            onChange={(e) => handleContactChange('email', e.target.value)}
                                            placeholder="email@example.com"
                                            required
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="order-summary">
                            <h3>Ringkasan Pesanan</h3>
                            <div className="summary-content">
                                <div className="summary-item">
                                    <span>Game:</span>
                                    <strong>{game.name}</strong>
                                </div>
                                {selectedItem && (
                                    <>
                                        <div className="summary-item">
                                            <span>Item:</span>
                                            <strong>{selectedItem.name}</strong>
                                        </div>
                                        <div className="summary-item">
                                            <span>Harga Satuan:</span>
                                            <strong>Rp {selectedItem.price.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="summary-item">
                                            <span>Jumlah:</span>
                                            <strong>{quantity}x</strong>
                                        </div>
                                        <div className="summary-divider"></div>
                                        <div className="summary-item total">
                                            <span>Total:</span>
                                            <strong className="total-price">Rp {calculateTotal().toLocaleString('id-ID')}</strong>
                                        </div>
                                    </>
                                )}
                            </div>
                            <button
                                type="submit"
                                className="btn-order"
                                disabled={!selectedItem}
                            >
                                Pesan Sekarang
                            </button>
                        </div>
                    </form>
                </div>

                {/* Loading Overlay */}
                {isProcessing && (
                    <div className="payment-loading-overlay">
                        <div className="payment-loading-content">
                            <div className="loading-spinner"></div>
                            <p>Memproses pembayaran...</p>
                            <small>Jangan tutup halaman ini</small>
                        </div>
                    </div>
                )}

                {/* Payment Status Notification */}
                {paymentStatus.show && (
                    <div className={`payment-notification ${paymentStatus.type}`}>
                        <div className="notification-content">
                            <span className="notification-icon">
                                {paymentStatus.type === 'success' && '✓'}
                                {paymentStatus.type === 'error' && '✗'}
                                {paymentStatus.type === 'pending' && '⏳'}
                            </span>
                            <span className="notification-message">{paymentStatus.message}</span>
                            <button
                                className="notification-close"
                                onClick={() => setPaymentStatus({ show: false, type: null, message: '' })}
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default TopUpPage;
