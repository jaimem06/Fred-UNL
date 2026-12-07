// Registro para notificaciones push de Expo (alerta de sismo)
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

/** Devuelve el Expo push token o null si no está disponible (emulador, permisos, Expo Go Android). */
export async function registerForPushNotificationsAsync() {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'Alertas de sismo',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#e53935',
        });
    }

    if (!Device.isDevice) {
        console.log('Las notificaciones push requieren un dispositivo físico');
        return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }
    if (finalStatus !== 'granted') {
        console.log('Permiso de notificaciones denegado');
        return null;
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
        console.log('Falta el projectId de EAS: ejecuta `eas init` para habilitar las notificaciones push');
        return null;
    }

    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
}
