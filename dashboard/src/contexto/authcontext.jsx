import { createContext, useState, useContext, useEffect, useCallback } from "react";
import { loginRequest, verifyTokenRequest, logoutRequest } from "../api/auth";
import { TOKEN_KEY } from "../api/axios";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe estar dentro del proveedor AuthProvider");
  }
  return context;
};

const mensajeDeError = (error) => {
  const data = error.response?.data;
  if (Array.isArray(data)) return data;
  if (data?.message || data?.error) return [data.message || data.error];
  if (!error.response) return ['No se pudo conectar con el servidor. Si es la primera visita, espera unos segundos e inténtalo de nuevo.'];
  return ['Ocurrió un error inesperado'];
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const signin = async (credenciales) => {
    try {
      const res = await loginRequest(credenciales);
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      setIsAuthenticated(true);
      navigate('/fred/home');
    } catch (error) {
      setErrors(mensajeDeError(error));
    }
  };

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // El token vive en el cliente: aunque la API no responda, cerramos la sesión igual
    }
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => setErrors([]), 5000);
      return () => clearTimeout(timer);
    }
  }, [errors]);

  // Al cargar la página, valida el token guardado contra la API
  useEffect(() => {
    async function checkLogin() {
      if (!localStorage.getItem(TOKEN_KEY)) {
        setLoading(false);
        return;
      }
      try {
        const res = await verifyTokenRequest();
        setUser(res.data.user);
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    }
    checkLogin();
  }, []);

  return (
    <AuthContext.Provider value={{ user, signin, isAuthenticated, errors, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
