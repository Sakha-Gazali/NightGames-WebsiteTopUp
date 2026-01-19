export type LoginType = 'UID' | 'Login';

export type Category = 'Top Up 1' | 'Via Login' | 'Top Up 2' | 'Pulsa, PLN & E-money' | 'Voucher & Entertainment';

export interface TopUpItem {
  id: string;
  name: string;
  price: number;
  nominal: string;
}

export interface Game {
  id: string;
  name: string;
  image: string;
  publisher: string;
  loginType: LoginType;
  category: Category;
  topUpItems?: TopUpItem[];
  hasServer?: boolean;
  serverLabel?: string;
}

// Midtrans Integration Types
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

// Order/Transaction Types for Database
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface OrderItem {
  item_name: string;
  item_nominal: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  game_id?: string;
  game_name?: string;
  game_image?: string;
  customer_email: string;
  customer_phone: string;
  customer_game_id: string;
  total_amount: number;
  final_amount: number;
  status: OrderStatus;
  payment_method: string;
  payment_status: PaymentStatus;
  created_at: string;
  items?: OrderItem[];
}


