import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import DestinoCard from './DestinoCard.jsx'

// Imports de funciones auxiliares
import precioMinimoVuelo from '../util/precioMinimoVuelo.js'
import formatoMoneda from "../util/formatoMoneda.js";
import precioMinimoHotel from '../util/precioMinimoHotel.js';

vi.mock('../util/precioMinimoVuelo.js', async (importOriginal) => {
    const original = await importOriginal()
    return { default: vi.fn(original.default) }
})

vi.mock('../util/precioMinimoHotel.js', async (importOriginal) => {
    const original = await importOriginal()
    return { default: vi.fn(original.default) }
})

test('DestinoCard se renderiza con los datos del destino', async () => {
    const destino = {
        id: 1,
        ciudad: 'Paris',
        pais: 'Francia',
        img: 'https://example.com/paris.jpg',
        actividades: ['Turismo, Gastronomia'],
        vuelos: [
            {
                "nombre": "Vuelo 1",
                "precio": 145990,
                "cupos": 56
            },
            {
                "nombre": "Vuelo 2",
                "precio": 200990,
                "cupos": 43
            }
        ],
        hoteles: [
            {
                "nombre": "Hotel 1",
                "img": "https://example.com/hotel1.jpg",
                "precio": 139990,
                "disponibilidad": "Disponible",
                "descripcion": "A"
            },
            {
                "nombre": "Hotel 2",
                "img": "https://example.com/hotel2.jpg",
                "precio": 205000,
                "disponibilidad": "No disponible",
                "descripcion": "B"
            }
        ]
    }

    render(
        <MemoryRouter>
            <DestinoCard destino={destino} />
        </MemoryRouter>
    )

    // Verificar que la tarjeta cargue correctamente los datos del destino
    expect(screen.getByText(destino.ciudad)).toBeInTheDocument()
    expect(screen.getByText(destino.pais)).toBeInTheDocument()
    expect(screen.getByText(`Vuelos desde: ${formatoMoneda.format(145990)}`)).toBeInTheDocument()
    expect(screen.getByText(`Alojamiento desde: ${formatoMoneda.format(139990)}/noche`)).toBeInTheDocument()

    // Verificar que las actividades del destino se muestren en un span, cada una
    destino.actividades.forEach((actividad) => {
        expect(screen.getByText(actividad, { exact: true })).toBeInTheDocument()
    })

    // Verificar que la imagen use la URL correcta como 'src'
    const image = screen.getByRole('img', {
        name: `Imagen de ${destino.ciudad}, ${destino.pais}`,
    })
    expect(image.getAttribute('src')).toBe(destino.img)

    // Verificar que la tarjeta llame a las funciones auxiliares con los datos correctos al menos una vez
    expect(precioMinimoVuelo).toHaveBeenCalledWith(destino.vuelos)
    expect(precioMinimoHotel).toHaveBeenCalledWith(destino.hoteles)

    // Verificar que la tarjeta tenga un enlace a la página de detalle del destino
    expect(screen.getByRole('link', { name: 'Más información' }))
        .toHaveAttribute('href', '/destinos/1')

})

test('DestinoCard indica que no hay vuelos ni hoteles disponibles', async () => {
    const destino = {
        id: 1,
        ciudad: 'Paris',
        pais: 'Francia',
        img: 'https://example.com/paris.jpg',
        actividades: ['Turismo, Gastronomia'],
        vuelos: [],
        hoteles: []
    }

    render(
        <MemoryRouter>
            <DestinoCard destino={destino} />
        </MemoryRouter>
    )

    // Verificar que la tarjeta indique que no hay vuelos ni hoteles disponibles
    expect(screen.getByText('No hay vuelos disponibles')).toBeInTheDocument()
    expect(screen.getByText('No hay hoteles disponibles')).toBeInTheDocument()

})