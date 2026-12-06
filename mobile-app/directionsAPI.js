// URL de la API. Se define en .env (local) o en eas.json (builds):
//   EXPO_PUBLIC_API_URL=https://<tu-api>.onrender.com
// En desarrollo local con Expo Go usa la IP de tu PC en la red, ej. http://192.168.1.6:3000
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

const APILinks = {
    BASE_URL,
    URL_CaminoMinimo: `${BASE_URL}/camino_minimo`,
    URL_PlanEmergencia: `${BASE_URL}/planemergencia/read_plan`,
    URL_Login: `${BASE_URL}/login_mobile`,
    URL_Brigadista: `${BASE_URL}/brigadista/read_brigadista`,
    URL_ReadNodos: `${BASE_URL}/nodos/read_nodos`,
    URL_SaveToken: `${BASE_URL}/guardar_tokenNotification`,
    URL_BuscarNodos: `${BASE_URL}/nodos/buscar_nodos`,
    URL_RecuperarCuenta: `${BASE_URL}/recuperar_cuenta`,
    URL_BuscarNodoCercano: `${BASE_URL}/buscar_nodoCercano`,
    URL_ResetPass: `${BASE_URL}/reset`,
};

export default APILinks;
