export interface Product {
    id: number;
    name: string;
    slug: string;
    price: number;
    category: string;
    category_id?: number;
    image: string;
    description: string;
    sizes: string[];
    stock?: number;
    is_active?: boolean;
}

export interface CartItem extends Product {
    selectedSize: string;
    quantity: number;
    cartId: string;
}

export interface Province {
    province_id: string;
    province: string;
}

export interface City {
    city_id: string;
    province_id: string;
    province: string;
    type: string; // "Kota" or "Kabupaten"
    city_name: string;
    postal_code: string;
}

export interface ShippingCostRequest {
    destination: string; // city_id
    weight: number; // grams
    courier: 'jne' | 'pos' | 'tiki';
}

export interface ShippingService {
    service: string;
    description: string;
    cost: {
        value: number;
        etd: string;
        note: string;
    }[];
}

export interface ShippingResult {
    code: string;
    name: string;
    costs: ShippingService[];
}

export interface TransactionRequest {
    items: CartItem[];
    customer_details: {
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        billing_address: {
            address: string;
            city: string;
            postal_code: string;
        }
    };
    shipping_cost: number;
    total: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
}

export interface PageProps<T extends Record<string, unknown> = Record<string, unknown>> {
    auth: {
        user: User;
    };
    [key: string]: unknown;
}
