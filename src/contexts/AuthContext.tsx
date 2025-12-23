import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User, UserRole as UserRoleType } from '../types';
import { userApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (data: {
    username: string;
    email: string;
    password: string;
    role?: UserRoleType;
    businessName?: string;
    phone?: string;
  }) => Promise<void>;
  registerClient: (data: {
    username: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper function to normalize role (convert number to string if needed)
const normalizeRole = (role: any): string => {
  if (typeof role === 'number') {
    const roles = ['Business', 'Client', 'Admin'];
    return roles[role] || 'Client';
  }
  return role || 'Client';
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage on mount
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        // Normalize role if it's a number
        if (parsedUser.role !== undefined) {
          parsedUser.role = normalizeRole(parsedUser.role);
        }
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('currentUser');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const userData = await userApi.login({ username, password });
    // Normalize role if it's a number
    if (userData.role !== undefined && typeof userData.role !== 'string') {
      userData.role = normalizeRole(userData.role) as any;
    }
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const register = async (data: {
    username: string;
    email: string;
    password: string;
    role?: UserRoleType;
    businessName?: string;
    phone?: string;
  }) => {
    const userData = await userApi.register(data as any);
    // Normalize role if it's a number
    if (userData.role !== undefined && typeof userData.role !== 'string') {
      userData.role = normalizeRole(userData.role) as any;
    }
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const registerClient = async (data: {
    username: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const userData = await userApi.registerClient(data);
    // Normalize role if it's a number
    if (userData.role !== undefined && typeof userData.role !== 'string') {
      userData.role = normalizeRole(userData.role) as any;
    }
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, registerClient, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

