import Destinos from './Destinos'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import destinosJson from '../data/destinos.json'

function renderDestinos() {
    return render(
        <MemoryRouter>
            <Destinos />
        </MemoryRouter>
    )
}

describe('Destinos', () => {
    test('muestra el estado de carga mientras espera la respuesta de la API', () => {
        renderDestinos()

        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando destinos...')).toBeInTheDocument()

        // Verificar que el botón para volver al inicio esté presente
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')

        // Verificar que los otros botones estén presentes y deshabilitados durante la carga
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeDisabled()
    })

    test('renderiza correctamente los destinos cuando la API responde con éxito', async () => {
        renderDestinos()

        // Esperar a que carguen los destinos (timeout de 3 segundos por el delay de MSW)
        expect(
            await screen.findByText(destinosJson[0].ciudad, {}, { timeout: 3000 })
        ).toBeInTheDocument()

        // El estado de carga desaparece y no hay alertas de error
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()

        // Verificar encabezado y texto descriptivo
        expect(screen.getByRole('heading', { level: 1, name: 'Nuestros Destinos' })).toBeInTheDocument()

        // Los botones de acción vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Verificar que cada destino del JSON se renderice con sus datos e imagen
        const enlacesDetalle = screen.getAllByRole('link', { name: 'Más información' })
        expect(enlacesDetalle).toHaveLength(destinosJson.length)

        destinosJson.forEach((destino, index) => {
            expect(screen.getByText(destino.ciudad)).toBeInTheDocument()
            expect(screen.getByText(destino.pais)).toBeInTheDocument()

            const img = screen.getByRole('img', {
                name: `Imagen de ${destino.ciudad}, ${destino.pais}`,
            })
            expect(img).toHaveAttribute('src', destino.img)

            expect(enlacesDetalle[index]).toHaveAttribute('href', `/destinos/${destino.id}`)
        })
    })

    test('permite simular un error 404 y luego volver a cargar los destinos', async () => {
        const user = userEvent.setup()
        renderDestinos()

        // Esperar a que carguen inicialmente los destinos
        await screen.findByText(destinosJson[0].ciudad, {}, { timeout: 3000 })

        // Simular error 404 mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error 404' }))

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar destinos. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: No se han encontrado destinos')
        ).toBeInTheDocument()

        // No debe mostrar el estado de carga ni las tarjetas de destinos
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByText(destinosJson[0].ciudad)).not.toBeInTheDocument()

        // Los botones vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Volver a cargar los destinos sin error
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByText(destinosJson[0].ciudad, {}, { timeout: 3000 })
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('permite simular un error 500 y luego volver a cargar los destinos', async () => {
        const user = userEvent.setup()
        renderDestinos()

        // Esperar a que carguen inicialmente los destinos
        await screen.findByText(destinosJson[0].ciudad, {}, { timeout: 3000 })

        // Simular error 500 mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error 500' }))

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar destinos. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: El servidor no responde')
        ).toBeInTheDocument()

        // No debe mostrar el estado de carga ni las tarjetas de destinos
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByText(destinosJson[0].ciudad)).not.toBeInTheDocument()

        // Los botones vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Volver a cargar los destinos
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByText(destinosJson[0].ciudad, {}, { timeout: 3000 })
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('muestra un mensaje si falla la conexión en la solicitud HTTP', async () => {
        // Simular un error de red durante el fetch
        vi.stubGlobal(
            'fetch',
            vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
        )

        try {
            renderDestinos()

            expect(
                await screen.findByText(
                    'Causa del error: Error al cargar destinos, intente más tarde.'
                )
            ).toBeInTheDocument()
        } finally {
            // Restaurar el fetch después del test
            vi.unstubAllGlobals()
        }
    })

    test('muestra error desconocido si se produce un error con status diferente a 404 o 500', async () => {
        // Simular un error con status no considerado en el try catch
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({ ok: false, status: 418 })
        )

        try {
            renderDestinos()

            expect(
                await screen.findByText('Causa del error: Error desconocido')
            ).toBeInTheDocument()
        } finally {
            vi.unstubAllGlobals()
        }
    })
})
