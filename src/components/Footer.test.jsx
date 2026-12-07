import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import Footer from './Footer.jsx'

describe('Footer', () => {
    test('se renderiza correctamente con los datos de contacto, horario, ubicación y redes sociales', () => {
        render(<Footer />)

        expect(screen.getByRole('contentinfo')).toBeInTheDocument()

        // Secciones principales
        expect(screen.getByRole('heading', { level: 4, name: 'Datos de contacto' })).toBeInTheDocument()
        expect(screen.getByText('Teléfono: 999999999')).toBeInTheDocument()
        expect(screen.getByText('Correo: contacto@chileviajes.cl')).toBeInTheDocument()

        expect(screen.getByRole('heading', { level: 4, name: 'Horario de atención' })).toBeInTheDocument()
        expect(screen.getByText('Lun a dom: 09:00 a 21:00')).toBeInTheDocument()

        expect(screen.getByRole('heading', { level: 4, name: '¡Visítanos!' })).toBeInTheDocument()
        expect(screen.getByRole('img', { name: 'Ícono de mapa' })).toBeInTheDocument()
        expect(screen.getByText('Av. calle 123, Providencia')).toBeInTheDocument()

        // Redes sociales
        expect(screen.getByRole('heading', { level: 4, name: 'Nuestras redes sociales' })).toBeInTheDocument()

        const redes = [
            { name: 'Instagram', href: 'https://www.instagram.com' },
            { name: 'Twitter', href: 'https://www.x.com' },
            { name: 'Facebook', href: 'https://www.facebook.com' },
        ]

        redes.forEach(({ name, href }) => {
            const link = screen.getByRole('link', { name })
            expect(link).toHaveAttribute('href', href)
            expect(link).toHaveAttribute('target', '_blank')
            expect(link).toHaveAttribute('rel', 'noopener noreferrer')
        })

        // Texto de derechos reservados
        expect(screen.getByText('@ChileViajes. Todos los derechos reservados')).toBeInTheDocument()
    })
})
