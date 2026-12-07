import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import HotelCard from './HotelCard.jsx'
import formatoMoneda from '../util/formatoMoneda.js'

test('HotelCard se renderiza con los datos del hotel', () => {
    const hotel = {
        nombre: 'Hotel Amazonia',
        img: 'https://example.com/hotel-amazonia.jpg',
        precio: 139990,
        disponibilidad: 'Todo el año',
        descripcion: 'Lorem ipsum dolor sit amet',
    }

    render(<HotelCard hotel={hotel} />)

    // Verifica que la tarjeta muestre los datos del hotel
    expect(screen.getByText(hotel.nombre)).toBeInTheDocument()
    
    // Verificar disponibilidad de reservas
    expect(
        screen.getByText(`Disponibilidad de reservas: ${hotel.disponibilidad}`)
    ).toBeInTheDocument()
    
    // Verificar descripción del hotel
    expect(screen.getByText(hotel.descripcion)).toBeInTheDocument()
    
    // Verificar que se muestre el precio formateado del hotel
    expect(
        screen.getByText(`Precio: ${formatoMoneda.format(hotel.precio)} / noche`)
    ).toBeInTheDocument()

    // Verifica la imagen y el botón de reserva
    const imgHotel = screen.getByRole('img', { name: `Imagen de hotel ${hotel.nombre}` })
    expect(imgHotel).toHaveAttribute('src', hotel.img)
    expect(screen.getByRole('button', { name: 'Reservar' })).toBeInTheDocument()
})
