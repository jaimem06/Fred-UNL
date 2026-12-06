import { useState, useEffect, useRef, useMemo } from 'react';
import APILinks from '../directionsAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import * as Location from 'expo-location';

const calculateMinMaxLatLong = (data) => {
    return data.reduce((acc, { coordenadas }) => {
        return {
            minLat: Math.min(acc.minLat, coordenadas[0]),
            maxLat: Math.max(acc.maxLat, coordenadas[0]),
            minLng: Math.min(acc.minLng, coordenadas[1]),
            maxLng: Math.max(acc.maxLng, coordenadas[1]),
        };
    }, { minLat: Infinity, maxLat: -Infinity, minLng: Infinity, maxLng: -Infinity });
};

export const calculateRegion = (data) => {
    const { minLat, maxLat, minLng, maxLng } = calculateMinMaxLatLong(data);
    const midLat = (minLat + maxLat) / 2;
    const midLng = (minLng + maxLng) / 2;

    return {
        latitude: midLat,
        longitude: midLng,
        latitudeDelta: Math.abs(maxLat - minLat) * 1.1,
        longitudeDelta: Math.abs(maxLng - minLng) * 1.1,
    };
};

export const Logica_BuscarRoute = (setNodoCercano) => {
    const [inicio, setInicio] = useState('');
    const [markers, setMarkers] = useState([]);
    const [nodos, setNodos] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const mapRef = useRef(null);

    useEffect(() => {
        // Muestra primero la copia en caché (si existe) y luego la actualiza desde la API
        const fetchNodos = async () => {
            const cache = await AsyncStorage.getItem('nodos').catch(() => null);
            if (cache) setNodos(JSON.parse(cache));
            try {
                const response = await fetch(APILinks.URL_ReadNodos);
                const jsonData = await response.json();
                if (Array.isArray(jsonData)) {
                    setNodos(jsonData);
                    await AsyncStorage.setItem('nodos', JSON.stringify(jsonData));
                }
            } catch (error) {
                if (!cache) Alert.alert('Error', `Hubo un error al cargar los nodos: ${error.message}`);
            }
        };
        fetchNodos();
    }, []);
    
    const buscar = async () => {
        if (!inicio) {
            Alert.alert('Nodo inicio no seleccionado', 'Por favor seleccione un punto de inicio para buscar la Ruta.');
            return;
        }
        setIsLoading(true);
        try {
            const response = await fetch(APILinks.URL_CaminoMinimo, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    inicio: inicio
                })
            });
            const data = await response.json();
            if (!response.ok || !Array.isArray(data.ruta)) {
                Alert.alert('No se puede calcular la ruta', data.error || 'Inténtalo de nuevo.');
                return;
            }
            const { ruta } = data;
            setMarkers(ruta);
            const region = calculateRegion(ruta);
            mapRef.current?.animateToRegion(region, 1000);
            setInicio(null);
        } catch (error) {
            Alert.alert('Error', `Hubo un error al buscar la ruta: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const buscarNodoCercano = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permiso de acceso a la ubicación denegado');
            return;
        }

        let location = await Location.getCurrentPositionAsync({});
        let coords = [location.coords.latitude, location.coords.longitude];

        fetch(APILinks.URL_BuscarNodoCercano, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ coords })
        })
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    // Si la respuesta contiene un mensaje de error, muestra un mensaje de alerta
                    Alert.alert('No se encontro el nodo:', data.error);
                    return;
                }
                setNodoCercano(data.nombreNodoMasCercano);
                setInicio(data.nombreNodoMasCercano);
            })
            .catch(error => {
                console.error(error);
            });
    };

    const filteredNodos = useMemo(() =>
        nodos.filter(nodo => nodo.properties.tipo === 'Edificacion').map(nodo => nodo.properties.nombre),
        [nodos]
    );
    return {
        inicio,
        setInicio,
        markers,
        buscar,
        filteredNodos,
        mapRef,
        buscarNodoCercano,
        isLoading
    };
};