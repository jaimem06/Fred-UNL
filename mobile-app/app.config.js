// Configuración dinámica: toma de variables de entorno lo que no debe quedar en el repositorio.
//   EXPO_PUBLIC_API_URL  -> URL de la API (se lee en directionsAPI.js)
//   GOOGLE_MAPS_API_KEY  -> clave de Google Maps SDK for Android (necesaria en el APK)
//   EAS_PROJECT_ID       -> ID del proyecto en EAS (lo crea `eas init`)
//   EXPO_OWNER           -> cuenta de Expo propietaria del proyecto
module.exports = ({ config }) => {
  const projectId = process.env.EAS_PROJECT_ID;
  return {
    ...config,
    ...(process.env.EXPO_OWNER ? { owner: process.env.EXPO_OWNER } : {}),
    android: {
      ...config.android,
      ...(process.env.GOOGLE_MAPS_API_KEY
        ? { config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY } } }
        : {}),
      ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
    },
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { projectId } } : {}),
    },
  };
};
