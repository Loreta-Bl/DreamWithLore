import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { API } from '../api/api';
import { resolveRole, ROLES } from '../utils/roles';

const USER_KEY = 'dreamWithLoreCurrentUser';
const AuthContext = createContext(null);

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  const [orders, setOrders] = useState([]);

  const role = useMemo(() => resolveRole(user), [user]);
  const isAdmin = role === ROLES.ADMIN;
  const isOrganizer = role === ROLES.ORGANIZER;
  const isCustomer = role === ROLES.CUSTOMER;
  const hasDashboard = !!user;

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      API.getOrdersByEmail(user.email).then(setOrders).catch(() => setOrders([]));
    } else {
      localStorage.removeItem(USER_KEY);
      setOrders([]);
    }
  }, [user]);

  const login = useCallback(async (email, password) => {
    const found = await API.getUserByEmail(email);
    if (found && found.password === password) {
      const withRole = { ...found, role: resolveRole(found) };
      setUser(withRole);
      return { ok: true, user: withRole };
    }
    return { ok: false };
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const existing = await API.getUserByEmail(email);
    if (existing) return { ok: false, error: 'Email already registered' };
    const saved = await API.registerUser({ name, email, password, role: ROLES.CUSTOMER });
    if (saved) {
      const withRole = { ...saved, role: ROLES.CUSTOMER };
      setUser(withRole);
      return { ok: true, user: withRole };
    }
    return { ok: false, error: 'Registration failed' };
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const refreshOrders = useCallback(async () => {
    if (!user?.email) return;
    const data = await API.getOrdersByEmail(user.email);
    setOrders(data);
  }, [user?.email]);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        orders,
        login,
        register,
        logout,
        refreshOrders,
        isAdmin,
        isOrganizer,
        isCustomer,
        hasDashboard,
        isLoggedIn: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
