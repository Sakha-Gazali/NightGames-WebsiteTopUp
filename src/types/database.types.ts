// ============================================
// Database Types for PostgreSQL Integration
// Sync dengan database schema
// ============================================

export type RoleName = 'admin' | 'user';

export type LoginType = 'UID' | 'Login';

export type Category =
    | 'Top Up 1'
    | 'Via Login'
    | 'Top Up 2'
    | 'Pulsa, PLN & E-money'
    | 'Voucher & Entertainment';

export type OrderStatus =
    | 'pending'
    | 'processing'
    | 'completed'
    | 'failed'
    | 'cancelled'
    | 'refunded';

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type PaymentMethod =
    | 'bank_transfer'
    | 'e-wallet'
    | 'credit_card'
    | 'qris'
    | 'convenience_store';

// ============================================
// Database Entity Interfaces
// ============================================

export interface Role {
    id: number;
    role_name: RoleName;
    description: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface User {
    id: string; // UUID
    email: string;
    username: string;
    password_hash: string;
    full_name: string | null;
    phone_number: string | null;
    role_id: number;
    is_active: boolean;
    email_verified: boolean;
    last_login: Date | null;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

export interface Game {
    id: string; // UUID
    name: string;
    image_url: string | null;
    publisher: string | null;
    login_type: LoginType;
    category: Category;
    description: string | null;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface TopUpItem {
    id: string; // UUID
    game_id: string;
    name: string;
    nominal: string;
    price: number; // decimal as number
    discount_price: number | null;
    is_active: boolean;
    sort_order: number;
    created_at: Date;
    updated_at: Date;
}

export interface Order {
    id: string; // UUID
    order_number: string;
    user_id: string;
    game_id: string;
    customer_email: string | null;
    customer_phone: string | null;
    customer_game_id: string | null;
    total_amount: number;
    discount_amount: number;
    final_amount: number;
    status: OrderStatus;
    payment_method: PaymentMethod | null;
    payment_status: PaymentStatus;
    paid_at: Date | null;
    completed_at: Date | null;
    cancelled_at: Date | null;
    created_at: Date;
    updated_at: Date;
    notes: string | null;
    admin_notes: string | null;
}

export interface OrderItem {
    id: string; // UUID
    order_id: string;
    topup_item_id: string;
    game_id: string;
    item_name: string;
    item_nominal: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    created_at: Date;
}

export interface Session {
    id: string; // UUID
    user_id: string;
    token: string;
    ip_address: string | null;
    user_agent: string | null;
    expires_at: Date;
    created_at: Date;
}

// ============================================
// View Interfaces (from database views)
// ============================================

export interface UserWithRole {
    id: string;
    email: string;
    username: string;
    full_name: string | null;
    phone_number: string | null;
    is_active: boolean;
    email_verified: boolean;
    last_login: Date | null;
    created_at: Date;
    role_name: RoleName;
    role_description: string | null;
}

export interface OrderDetail {
    order_id: string;
    order_number: string;
    order_date: Date;
    status: OrderStatus;
    payment_status: PaymentStatus;
    final_amount: number;
    username: string;
    email: string;
    game_name: string;
    customer_game_id: string | null;
    payment_method: PaymentMethod | null;
}

export interface OrderItemDetail {
    id: string;
    order_id: string;
    order_number: string;
    item_name: string;
    item_nominal: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    game_name: string;
    order_status: OrderStatus;
}

// ============================================
// DTOs (Data Transfer Objects) for API
// ============================================

// Authentication DTOs
export interface RegisterDTO {
    email: string;
    username: string;
    password: string;
    full_name?: string;
    phone_number?: string;
}

export interface LoginDTO {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: Omit<User, 'password_hash'>;
    token: string;
    role: RoleName;
}

// Order DTOs
export interface CreateOrderDTO {
    game_id: string;
    topup_item_ids: string[]; // Array of item IDs
    customer_email?: string;
    customer_phone?: string;
    customer_game_id: string; // UID or username
    payment_method: PaymentMethod;
    notes?: string;
}

export interface UpdateOrderStatusDTO {
    status: OrderStatus;
    payment_status?: PaymentStatus;
    admin_notes?: string;
}

// Game DTOs
export interface CreateGameDTO {
    name: string;
    image_url?: string;
    publisher?: string;
    login_type: LoginType;
    category: Category;
    description?: string;
}

export interface UpdateGameDTO {
    name?: string;
    image_url?: string;
    publisher?: string;
    login_type?: LoginType;
    category?: Category;
    description?: string;
    is_active?: boolean;
}

// TopUp Item DTOs
export interface CreateTopUpItemDTO {
    game_id: string;
    name: string;
    nominal: string;
    price: number;
    discount_price?: number;
    sort_order?: number;
}

export interface UpdateTopUpItemDTO {
    name?: string;
    nominal?: string;
    price?: number;
    discount_price?: number;
    is_active?: boolean;
    sort_order?: number;
}

// ============================================
// Frontend Display Types (existing types)
// ============================================

// Keep existing types for frontend compatibility
export interface TopUpItemDisplay {
    id: string;
    name: string;
    price: number;
    nominal: string;
}

export interface GameDisplay {
    id: string;
    name: string;
    image: string;
    publisher: string;
    loginType: LoginType;
    category: Category;
    topUpItems?: TopUpItemDisplay[];
}

// ============================================
// Utility Types
// ============================================

export type Nullable<T> = T | null;

export type WithTimestamps<T> = T & {
    created_at: Date;
    updated_at: Date;
};

export type WithId<T> = T & {
    id: string;
};

// Omit sensitive fields
export type SafeUser = Omit<User, 'password_hash' | 'deleted_at'>;

// Pagination
export interface PaginationParams {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
    };
}

// API Response
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Dashboard Statistics
export interface DashboardStats {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    completedOrders: number;
    totalUsers: number;
    recentOrders: OrderDetail[];
    topSellingGames: {
        game_name: string;
        total_orders: number;
        total_revenue: number;
    }[];
}
