
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  colors: string[];
  description: string;
  condition: number; // Scale from 1 to 10 for used items
  views?: number; // Added for analytics
}

export interface CartItem extends Product {
  selectedColor: string;
  quantity: number;
}

export interface OrderDetails {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'COD' | 'Online';
}

export enum ViewState {
  HOME = 'home',
  SHOP = 'shop',
  PRODUCT_DETAIL = 'product_detail',
  CART = 'cart',
  CHECKOUT = 'checkout',
  ADMIN = 'admin'
}
