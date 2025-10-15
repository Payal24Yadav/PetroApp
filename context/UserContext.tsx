// context/UserContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "https://api.thepetroshop.com/api"; // Backend URL

// Add token property to User
export interface User {
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  avatar?: string;
  token?: string; //  Add token
}

interface UserContextType {
  user: User | null;
  signup: (data: User) => Promise<boolean>;
  login: (data: { email: string; password: string }) => Promise<boolean>;
  logout: () => void;
  isLoggedIn: boolean;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  //  Load user from AsyncStorage on app start
  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = await AsyncStorage.getItem("user");
        const token = await AsyncStorage.getItem("token");

        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (token) parsedUser.token = token; //  attach token
          setUser(parsedUser);
        }

        if (token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
      } catch (err) {
        console.error("Failed to load user from storage:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  //  Signup function
  const signup = async (data: User) => {
    console.log("🔄 Signup API call:", data);
    try {
      const res = await axios.post(`${API_URL}/auth/register`, {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });

      console.log(" Signup API response:", res.data);

      if (res.data.user?.id) {
        //  Always ensure _id and token exist in user object
        const userData: User = {
          ...res.data.user,
          _id: res.data.user.id,
          token: res.data.token,
        };

        setUser(userData);
        await AsyncStorage.setItem("user", JSON.stringify(userData));
        if (res.data.token) {
          await AsyncStorage.setItem("token", res.data.token);
          axios.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${res.data.token}`;
        }

        return true;
      }

      console.log("⚠️ Signup response did not contain user._id");
      return false;
    } catch (err: any) {
      console.log("❌ Signup API Error:", err.response?.data || err.message);
      alert(
        err.response?.data?.message || "Server error. Please try again later."
      );
      return false;
    }
  };

  // Login function
  const login = async (data: { email: string; password: string }) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, data);
      console.log("🔵 Login API Response:", res.data);

      if (!res.data.user) return false;

      const userData: User = {
        ...res.data.user,
        _id: res.data.user.id || res.data.user._id, // ensure _id exists
        token: res.data.token, // attach token
      };

      setUser(userData);
      await AsyncStorage.setItem("user", JSON.stringify(userData));
      if (res.data.token) {
        await AsyncStorage.setItem("token", res.data.token);
        axios.defaults.headers.common[
          "Authorization"
        ] = `Bearer ${res.data.token}`;
      }

      return true;
    } catch (err: any) {
      console.error("🔴 Login API Error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Login failed, please try again.");
      return false;
    }
  };

  // Logout
  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
  };

  const isLoggedIn = !!user?._id;

  return (
    <UserContext.Provider
      value={{ user, signup, login, logout, isLoggedIn, loading }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within UserProvider");
  return context;
};
