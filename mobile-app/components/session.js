// Sesión del usuario guardada de forma segura en el dispositivo
import * as SecureStore from 'expo-secure-store';

const KEY = 'session';

export const saveSession = (session) => SecureStore.setItemAsync(KEY, JSON.stringify(session));

export const getSession = async () => {
    try {
        const raw = await SecureStore.getItemAsync(KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const clearSession = async () => {
    await SecureStore.deleteItemAsync(KEY);
    await SecureStore.deleteItemAsync('token'); // clave usada por la versión anterior de la app
};
