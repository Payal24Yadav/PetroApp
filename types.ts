// export type Product = {
//   id: string;
//   title: string;
//   image: string;
//   price: number;
//   priceLabel?: string;
//   rating?: number;
//   badge?: "sale" | "new";
// };


// export type Product = {
//   id: string;
//   title: string;
//   image: string;
//   price: number;
// };


// types.ts


// Frontend/types.ts

export interface Variant {
  _id?: string;
  size: string;
  price: number;
  stock?: number;
}

export interface Product {
  // IDs
  _id?: string;          // backend ID
  id?: string;           // frontend/cart ID

  // Basic info
  title: string;
  slug?: string;
  description?: string;
  category?: string;
  brand?: string;
  price: number;
  rating?: number;
  active?: boolean;

  // Images
  image?: string;                       // for backward compatibility
  images?: string[] | { url: string }[]; 

  // Stock info
  stock?: number;
  lowStockThreshold?: number;

  // Variants
  variants?: Variant[];
  selectedVariant?: Variant;

  // Timestamps
  createdAt?: string;
  updatedAt?: string;

  // Cart info
  quantity?: number;    // for cart usage
}
