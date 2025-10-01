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


export interface Product {
  _id: string;              // add this
  title: string;
  slug?: string;
  description?: string;
  image?: string;           // keep for backward compatibility
  images?: { url: string }[] | string[]; // add this
  price: number;
  category?: string;
  brand?: string;
  stock?: number;
  lowStockThreshold?: number;
  active?: boolean;
  rating?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;          // add this
  title: string;
  price: number;
  description?: string;
  category?: string;
  images?: string[] | { url: string }[];
}
// Frontend/types.ts
export interface User {
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  address?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  quantity?: number;
}
