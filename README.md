# FRED-UNL · Rutas de evacuación y alertas sísmicas

[![CI](https://github.com/jaimem06/Fred-UNL/actions/workflows/ci.yml/badge.svg)](https://github.com/jaimem06/Fred-UNL/actions/workflows/ci.yml)

Sistema para la **gestión de emergencias sísmicas en el campus de la Universidad Nacional de Loja (Ecuador)**. Tiene tres partes:

- Una **app móvil** que calcula, desde el GPS del estudiante, la ruta más corta al punto de encuentro seguro más cercano y recibe alertas push cuando se detecta un sismo.
- Un **panel web** donde los administradores mantienen el mapa del campus, los brigadistas y el plan de emergencia.
- Una **API** que modela el campus como un grafo de 358 nodos y calcula las rutas con **Dijkstra**.

> Proyecto Integrador de Saberes, 4.º ciclo de Ingeniería en Computación (UNL, 2023–2024).
> En 2026 se actualizó y desplegó: se migró a versiones actuales, se corrigieron errores, se agregaron tests y CI, y se reforzó la seguridad.

**English summary:** Earthquake-alert and evacuation-routing system for a university campus. The campus is modelled as a weighted graph of 358 geo-located nodes. A Node/Express API runs Dijkstra from the user's GPS position to the nearest safe meeting point. A React admin dashboard maintains the graph. An Expo (React Native) app shows the route on a map and receives push alerts, triggered by a serial-port seismic sensor or simulated from the dashboard.

## Demo en vivo

| Componente | Enlace |
|---|---|
| Panel de administración | **https://fred-unl.vercel.app**: usa el botón **"Entrar con cuenta demo"** (admin@fredunl.demo / FredDemo2026) |
| API | https://fred-unl-api.onrender.com/health |
| App Android (APK) | Próximamente en [Releases](https://github.com/jaimem06/Fred-UNL/releases) |

> La API corre en el plan gratuito de Render: si estuvo inactiva, la primera petición tarda ~50 s en despertar.

<!-- Capturas: agrega aquí imágenes del dashboard y de la app (docs/screenshots/*.png) -->

## Arquitectura

```mermaid
flowchart LR
    subgraph Clientes
        APP["App móvil<br/>Expo SDK 58 · React Native"]
        WEB["Dashboard<br/>React 18 · Vite · Leaflet"]
    end
    subgraph Backend["API · Node.js + Express 5"]
        R["/camino_minimo<br/>/buscar_nodoCercano"]
        CRUD["CRUD nodos · brigadistas<br/>plan · usuarios (JWT admin)"]
        G[("Grafo del campus<br/>en memoria")]
        PUSH["Alertas push<br/>Expo Push API"]
    end
    DB[("MongoDB Atlas")]
    SENSOR["Sensor sísmico<br/>(Arduino · puerto serie)"]

    APP -- GPS --> R
    WEB -- JWT --> CRUD
    R --> G
    CRUD --> DB
    CRUD -. invalida .-> G
    G -. se construye desde .-> DB
    SENSOR -- magnitud ≥ 5 --> PUSH
    WEB -- "Simular sismo" --> PUSH
    PUSH --> APP
```

## Cómo se calcula la ruta de evacuación

1. **Modelo:** cada edificio, cruce de caminos y punto de encuentro (PDE) es un nodo con coordenadas. Las aristas son caminos peatonales, con peso igual a la distancia **Haversine** en metros. Hay 126 edificaciones, 209 nodos de ruta y 23 puntos de encuentro.
2. **Nodo de partida:** la app envía la posición GPS del usuario y la API busca el nodo más cercano dentro de 50 m. Si no hay ninguno, el usuario está fuera del campus.
3. **Destino:** se ejecuta Dijkstra una sola vez desde el nodo de partida, con un *min-heap* en O((V+E) log V). De todos los nodos de tipo `PDE`, se elige el de menor distancia por la red de caminos, no en línea recta.
4. **Respuesta:** la lista ordenada de nodos con sus coordenadas y la distancia total. La app la dibuja como una polilínea sobre el mapa.

El grafo vive en memoria y se invalida automáticamente cuando el dashboard crea, edita, conecta o elimina nodos.

Código: `api/utils/dijkstra.js`, `api/utils/nodoPDE.js`, `api/utils/nodo_cercano.js` y `api/routes/mejor_ruta.js`.

## Stack

| Capa | Tecnologías |
|---|---|
| API | Node.js 22, Express 5, Mongoose 9, JWT, bcryptjs, Expo Server SDK, Nodemailer, SerialPort (opcional) |
| Dashboard | React 18, Vite 5, React Router 6, Leaflet + OpenStreetMap, Tailwind, styled-components |
| App móvil | Expo SDK 58, React Native 0.88, React Navigation 7, react-native-maps, expo-location, expo-notifications |
| Datos | MongoDB Atlas (GeoJSON) |
| Calidad | `node:test` + mongodb-memory-server, GitHub Actions (tests, build y `expo-doctor`) |
| Despliegue | Render (API), Vercel (dashboard), EAS Build (APK) |

## Estructura

```
api/          API REST (Express). seed/ = datos del campus; scripts/ = seed, export, modo en memoria
dashboard/    Panel de administración (Vite + React)
mobile-app/   App móvil (Expo)
render.yaml   Blueprint de Render para la API
```

## Ejecutar en local

Requisitos: Node.js 20 o superior.

### 1. API (sin instalar MongoDB)

```bash
cd api
npm install
npm run dev:memory     # MongoDB en memoria con los 358 nodos del campus
```

Queda en `http://localhost:3000`. El admin demo es `admin@fredunl.demo` / `demo1234`.

Para usar tu propio MongoDB Atlas: copia `.env.example` a `.env`, complétalo y ejecuta `npm run seed && npm run dev`.

### 2. Dashboard

```bash
cd dashboard
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3000
npm run dev            # http://localhost:5173
```

### 3. App móvil

```bash
cd mobile-app
npm install
cp .env.example .env   # EXPO_PUBLIC_API_URL=http://<IP-de-tu-PC>:3000
npx expo start         # escanea el QR con Expo Go
```

Las notificaciones push no funcionan en Expo Go para Android: hace falta el APK (`eas build -p android --profile preview`).

### Tests

```bash
cd api && npm test
```

Son 17 pruebas: unitarias de Dijkstra, la cola de prioridad y Haversine, y de integración contra los datos reales del campus (login y roles, rutas, nodo cercano, CRUD que actualiza el grafo).

## Variables de entorno

| Dónde | Variable | Descripción |
|---|---|---|
| API | `mongo_URL` | Cadena de conexión de MongoDB Atlas |
| API | `JWT_SECRET` | Secreto para firmar los tokens |
| API | `CORS_ORIGINS` | Orígenes permitidos (URL del dashboard), separados por coma |
| API | `EMAIL_USERNAME`, `EMAIL_PASSWORD` | Opcional: Gmail con App Password, para recuperar la contraseña |
| API | `SERIAL_PORT` | Opcional: puerto del sensor sísmico (`COM6`, `/dev/ttyUSB0`) |
| Dashboard | `VITE_API_URL` | URL de la API |
| Dashboard | `VITE_DEMO_EMAIL`, `VITE_DEMO_PASSWORD` | Opcional: muestran el botón de cuenta demo |
| App | `EXPO_PUBLIC_API_URL` | URL de la API |
| App (EAS) | `GOOGLE_MAPS_API_KEY`, `EAS_PROJECT_ID`, `EXPO_OWNER` | Configuración del build de Android |

## Equipo original

Alyce Elianne Maldonado Hoyos · Jaime David Mendoza Orosco · Wilson Isael González Armijos · Danny Vinicio Cobos Vega

Universidad Nacional de Loja, Carrera de Computación.
