import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.1.17:5000/api";

export interface User {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
}

interface UserContextType {
  user: User | null;
  signup: (data: User) => Promise<boolean>;
  login: (data: { email: string; password: string }) => Promise<boolean>;
  logout: () => void;
  isLoggedIn: boolean;
  loading: boolean; // ✅ indicates if user is being loaded
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from AsyncStorage on app start
  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem("user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.error("Failed to load user from storage:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const signup = async (data: User) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, {
        name: data.name,
        email: data.email,
        password: data.password,
      });
      if (res.data.user?._id) {
        setUser(res.data.user);
        await AsyncStorage.setItem("user", JSON.stringify(res.data.user));
        return true;
      }
      return false;
    } catch (err: any) {
      alert(err.response?.data?.message || "Cannot connect to server. Please try again.");
      return false;
    }
  };

  const login = async (data: { email: string; password: string }) => {
  try {
    const res = await axios.post(`${API_URL}/auth/login`, data);
    console.log("🔵 Login API Response:", res.data);

    let userData = res.data.user;

    // backend "id" bhej raha hai, "_id" nahi
    if (userData?.id) {
      // id ko _id me map kar do
      userData = { ...userData, _id: userData.id };
    }

    if (userData?._id) {
      setUser(userData);
      await AsyncStorage.setItem("user", JSON.stringify(userData));

      // token bhi save kar lo future API calls ke liye
      if (res.data.token) {
        await AsyncStorage.setItem("token", res.data.token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;
      }

      return true;
    }

    return false;
  } catch (err: any) {
    console.error("🔴 Login API Error:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Cannot connect to server. Please try again.");
    return false;
  }
};



  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem("user");
  };

  const isLoggedIn = !!user?._id;

  return (
    <UserContext.Provider value={{ user, signup, login, logout, isLoggedIn, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within UserProvider");
  return context;
};
