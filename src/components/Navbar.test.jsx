import { expect, test, describe } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar.jsx'
import { MemoryRouter } from 'react-router'

describe('Navbar', () => {
    test('se renderiza correctamente con los enlaces de navegación', () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        )

        // Verificar link de la página de inicio
        const inicioLink = screen.getByRole('link', { name: 'Inicio' })
        expect(inicioLink).toBeInTheDocument()
        expect(inicioLink).toHaveAttribute('href', '/')

        // Verificar link de la página de destinos
        const destinosLink = screen.getByRole('link', { name: 'Destinos' })
        expect(destinosLink).toBeInTheDocument()
        expect(destinosLink).toHaveAttribute('href', '/destinos')
    })

    test('inicia cerrado y se expande y contrae al presionar el botón en pantallas pequeñas', async () => {
        const user = userEvent.setup()

        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        )

        const toggleButton = screen.getByRole('button', { name: 'Alternar navegación' })
        const menu = document.getElementById(toggleButton.getAttribute('aria-controls'))

        // Estado inicial: cerrado
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
        expect(menu).toHaveClass('hidden')
        expect(menu).not.toHaveClass('block')

        // Primer clic: se expande
        await user.click(toggleButton)
        expect(toggleButton).toHaveAttribute('aria-expanded', 'true')
        expect(menu).toHaveClass('block')
        expect(menu).not.toHaveClass('hidden')

        // Segundo clic: se vuelve a cerrar
        await user.click(toggleButton)
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
        expect(menu).toHaveClass('hidden')
        expect(menu).not.toHaveClass('block')
    })

    test('cierra el menú al seleccionar un enlace de navegación', async () => {
        const user = userEvent.setup()

        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        )

        const toggleButton = screen.getByRole('button', { name: 'Alternar navegación' })
        const menu = document.getElementById(toggleButton.getAttribute('aria-controls'))

        // Abrir y hacer clic en "Destinos"
        await user.click(toggleButton)
        expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

        await user.click(screen.getByRole('link', { name: 'Destinos' }))
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
        expect(menu).toHaveClass('hidden')

        // Abrir y hacer clic en "Inicio"
        await user.click(toggleButton)
        expect(toggleButton).toHaveAttribute('aria-expanded', 'true')

        await user.click(screen.getByRole('link', { name: 'Inicio' }))
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false')
        expect(menu).toHaveClass('hidden')
    })
})