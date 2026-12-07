// Brigadistas ficticios para la demo (los datos reales de la UNL no se publican)
const NOMBRES = ['Andrea', 'Carlos', 'Diana', 'Esteban', 'Fernanda', 'Gabriel', 'Hilda', 'Iván', 'Julia', 'Kevin',
    'Lucía', 'Mateo', 'Natalia', 'Óscar', 'Paola', 'Ricardo', 'Sofía', 'Tomás', 'Valeria', 'Xavier'];
const APELLIDOS = ['Aguirre', 'Benítez', 'Cueva', 'Díaz', 'Espinoza', 'Flores', 'Guamán', 'Herrera', 'Jaramillo',
    'León', 'Montaño', 'Ochoa', 'Pineda', 'Quezada', 'Romero', 'Sarango', 'Torres', 'Valdivieso', 'Vélez', 'Zhunio'];
const AREAS = [
    'Educación el Arte y la Comunicación',
    'Agropecuaria y de Recursos Nat Renovables',
    'Energía, las Ind y los Recursos Nat No Renovables',
    'Jurídica, Social y Administrativa',
    'Administración Central',
    'Salud Humana',
    'Educación a Distancia',
];

function brigadistasFicticios() {
    let i = 0;
    const persona = () => {
        const n = `${NOMBRES[i % NOMBRES.length]} ${APELLIDOS[(i * 7) % APELLIDOS.length]} ${APELLIDOS[(i * 3 + 5) % APELLIDOS.length]}`;
        i += 1;
        return n;
    };
    return AREAS.map((area) => ({
        area,
        titular: [1, 2, 3].map((nroTitular) => ({ nombresCompletos: persona(), nroTitular })),
        reemplazo: [1, 2].map((nroReemplazo) => ({ nombresCompletos: persona(), nroReemplazo })),
    }));
}

module.exports = { brigadistasFicticios, AREAS };
