
// app/api/products.ts
import axios from "axios";
import { Product } from "../../types";

// const API_BASE = "https://petro-production.up.railway.app/api"; // 
const API_BASE = "https://api.thepetroshop.com/api";

export const fetchProducts = async (): Promise<Product[]> => {
  const response = await axios.get<Product[]>(`${API_BASE}/products`);
  return response.data;
};
