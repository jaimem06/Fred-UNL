import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import APILinks from '../directionsAPI';
import { handleNotificationResponse } from '../components/event_Notification';
import { registerForPushNotificationsAsync } from './push';
import { getSession, saveSession } from './session';

export const useLoginLogic = (navigation) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [, setTotalDistance] = useState(0);
    const [markers, setMarkers] = useState([]);

    // Registra el dispositivo para recibir la alerta de sismo. Si falla (ej. Expo Go en Android),
    // el inicio de sesión continúa: la app funciona igual, solo sin notificaciones push.
    const registrarNotificaciones = async (userId) => {
        try {
            const pushToken = await registerForPushNotificationsAsync();
            if (!pushToken) return;
            const response = await fetch(APILinks.URL_SaveToken, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, token: pushToken }),
            });
            const data = await response.json();
            if (!data.success) console.log('No se guardó el token de notificación:', data.message);
        } catch (error) {
            console.log('Notificaciones push no disponibles:', error.message);
        }
    };

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Datos incompletos', 'Ingresa tu correo y contraseña.');
            return;
        }
        setIsLoading(true);
        try {
            const response = await fetch(APILinks.URL_Login, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: username.trim(), password }),
            });
            const data = await response.json();
            if (!response.ok || data.error) {
                Alert.alert('Error', data.error || 'No se pudo iniciar sesión');
                return;
            }
            await saveSession({ token: data.token, userId: data._id, rol: data.rol });
            registrarNotificaciones(data._id);
            setPassword('');
            navigation.navigate('logged');
        } catch (error) {
            Alert.alert('Error', 'No se pudo conectar con el servidor. Si es la primera vez, espera unos segundos e inténtalo de nuevo.');
            console.error('Error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleShowPassword = () => setShowPassword(!showPassword);

    // Si ya hay una sesión guardada, entra directo
    useEffect(() => {
        getSession().then((session) => {
            if (session) navigation.navigate('logged');
        });
    }, []);

    useEffect(() => {
        const subscription = handleNotificationResponse(navigation, setMarkers, setTotalDistance, setIsLoading);
        return () => subscription.remove();
    }, []);

    return {
        username,
        setUsername,
        password,
        setPassword,
        showPassword,
        setShowPassword,
        markers,
        setMarkers,
        handleLogin,
        isLoading,
        toggleShowPassword,
    };
};
