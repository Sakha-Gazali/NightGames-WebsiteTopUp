/**
 * Midtrans Snap Payment Gateway Integration
 * Documentation: https://snap-docs.midtrans.com/
 */

// Type definitions for Midtrans Snap
declare global {
    interface Window {
        snap: {
            pay: (snapToken: string, options?: {
                onSuccess?: (result: MidtransResult) => void;
                onPending?: (result: MidtransResult) => void;
                onError?: (result: MidtransResult) => void;
                onClose?: () => void;
            }) => void;
        };
    }
}

export interface MidtransResult {
    status_code: string;
    status_message: string;
    transaction_id: string;
    order_id: string;
    gross_amount: string;
    payment_type: string;
    transaction_time: string;
    transaction_status: string;
    fraud_status?: string;
}

export interface OrderData {
    orderId: string;
    amount: number;
    itemName: string;
    quantity: number;
    customerDetails: {
        first_name: string;
        email: string;
        phone: string;
    };
}

export interface TransactionResult {
    success: boolean;
    message: string;
    data?: MidtransResult;
}

/**
 * Load Midtrans Snap script dynamically
 */
export const loadMidtransSnap = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        // Check if already loaded
        if (window.snap) {
            resolve();
            return;
        }

        const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;
        const environment = import.meta.env.VITE_MIDTRANS_ENV || 'sandbox';

        if (!clientKey || clientKey === 'your-sandbox-client-key-here') {
            reject(new Error('Midtrans Client Key not configured. Please update .env file'));
            return;
        }

        const script = document.createElement('script');
        script.src = environment === 'production'
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';

        script.setAttribute('data-client-key', clientKey);
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Midtrans Snap script'));

        document.head.appendChild(script);
    });
};

/**
 * Generate unique order ID
 */
const generateOrderId = (): string => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORDER-${timestamp}-${random}`;
};

/**
 * Create transaction and get snap token via backend proxy
 * This avoids CORS issues by routing through our Express server
 */
export const createTransaction = async (orderData: OrderData): Promise<string> => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

    try {
        const response = await fetch(`${backendUrl}/api/midtrans/create-transaction`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ orderData })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create transaction');
        }

        const result = await response.json();

        if (!result.success || !result.token) {
            throw new Error('Invalid response from server');
        }

        return result.token;
    } catch (error) {
        console.error('Error creating transaction:', error);

        // Provide helpful error message
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error(
                'Backend server tidak berjalan. Silakan jalankan: npm run server\n' +
                'Atau gunakan: npm run dev:all untuk menjalankan frontend dan backend bersamaan.'
            );
        }

        throw error;
    }
};

/**
 * Show Midtrans payment popup
 */
export const showPaymentPopup = async (
    orderData: OrderData,
    callbacks: {
        onSuccess?: (result: MidtransResult) => void;
        onPending?: (result: MidtransResult) => void;
        onError?: (result: MidtransResult) => void;
        onClose?: () => void;
    }
): Promise<void> => {
    try {
        // Load Snap script if not already loaded
        await loadMidtransSnap();

        // Get snap token
        const snapToken = await createTransaction(orderData);

        // Show payment popup
        window.snap.pay(snapToken, {
            onSuccess: (result) => {
                console.log('Payment success:', result);
                callbacks.onSuccess?.(result);
            },
            onPending: (result) => {
                console.log('Payment pending:', result);
                callbacks.onPending?.(result);
            },
            onError: (result) => {
                console.error('Payment error:', result);
                callbacks.onError?.(result);
            },
            onClose: () => {
                console.log('Payment popup closed');
                callbacks.onClose?.();
            }
        });
    } catch (error) {
        console.error('Error showing payment popup:', error);
        throw error;
    }
};

/**
 * Helper function to format transaction status message
 */
export const getStatusMessage = (status: string): string => {
    const messages: { [key: string]: string } = {
        'capture': 'Pembayaran berhasil!',
        'settlement': 'Pembayaran berhasil!',
        'pending': 'Menunggu pembayaran...',
        'deny': 'Pembayaran ditolak',
        'cancel': 'Pembayaran dibatalkan',
        'expire': 'Pembayaran kedaluwarsa',
        'failure': 'Pembayaran gagal'
    };
    return messages[status] || 'Status tidak diketahui';
};

/**
 * Generate order ID for external use
 */
export const generateNewOrderId = generateOrderId;
