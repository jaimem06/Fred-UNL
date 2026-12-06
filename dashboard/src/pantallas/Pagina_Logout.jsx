import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexto/authcontext';

function Pagina_Logout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout().then(() => navigate('/', { replace: true }));
  }, [logout, navigate]);

  return null;
}

export default Pagina_Logout;
