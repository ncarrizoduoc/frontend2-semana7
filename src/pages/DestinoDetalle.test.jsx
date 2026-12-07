import { afterEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import DestinoDetalle from './DestinoDetalle.jsx'
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint.js'
import destinosJson from '../data/destinos.json'
import formatoMoneda from '../util/formatoMoneda.js'


const clientesActivos = []

function renderDestinoDetalle(initialEntry = '/destinos/1') {
    const client = new ApolloClient({
        link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
        cache: new InMemoryCache({ addTypename: false }),
    })
    clientesActivos.push(client)

    return render(
        <ApolloProvider client={client}>
            <MemoryRouter initialEntries={[initialEntry]}>
                <Routes>
                    <Route path="/destinos/:id" element={<DestinoDetalle />} />
                </Routes>
            </MemoryRouter>
        </ApolloProvider>
    )
}

afterEach(() => {
    while (clientesActivos.length > 0) {
        clientesActivos.pop().stop()
    }
})

describe('DestinoDetalle', () => {
    test('muestra el estado de carga mientras espera la respuesta de GraphQL', () => {
        // Cargar página de detalle de destino con ID 1
        renderDestinoDetalle('/destinos/1')

        // Verifica que se muestre el indicador de carga
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando datos del destino...')).toBeInTheDocument()

        // Verificar que el botón para voler a la página de Destinos esté presente 
        expect(screen.getByRole('link', { name: 'Volver a Destinos' })).toHaveAttribute('href', '/destinos')

        // Verificar que los otros botones estén presentes durante la carga pero deshabilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error GraphQL' })).toBeDisabled()
    })

    test('renderiza correctamente los datos del destino cuando la consulta GraphQL responde con éxito', async () => {
        // Obtener destino con ID 1 desde el JSON
        const destinoEsperado = destinosJson.find((item) => item.id === 1)

        // Cargar página de detalle de destino con ID 1
        renderDestinoDetalle('/destinos/1')

        // Esperar carga del título del destino (con timeout de 3 segundos)
        const titulo = await screen.findByRole(
            'heading',
            { level: 1, name: `Viaja a ${destinoEsperado.ciudad}, ${destinoEsperado.pais}` },
            { timeout: 3000 }
        )
        expect(titulo).toBeInTheDocument()

        // El estado de carga desaparece y no hay alertas de error
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()

        // Los botones de acción vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error GraphQL' })).toBeEnabled()

        // Verifica la imagen principal del destino
        const img = screen.getByRole('img', {
            name: `Imagen de ${destinoEsperado.ciudad}, ${destinoEsperado.pais}`,
        })
        expect(img).toBeInTheDocument()
        expect(img).toHaveAttribute('src', destinoEsperado.img)

        // Verificar que los datos de vuelos se hayan cargado correctamente
        expect(screen.getByRole('heading', { level: 2, name: 'Opciones de viaje' })).toBeInTheDocument()
        expect(
            screen.getByText('Elige tu forma de viajar preferida, al mejor precio')
        ).toBeInTheDocument()

        destinoEsperado.vuelos.forEach((vuelo) => {
            expect(screen.getByText(vuelo.nombre)).toBeInTheDocument()
            expect(screen.getByText(formatoMoneda.format(vuelo.precio))).toBeInTheDocument()
            expect(screen.getByText(`Asientos disponibles: ${vuelo.cupos}`)).toBeInTheDocument()
        })

        // Verificar que los datos de hoteles se hayan cargado correctamente
        expect(screen.getByRole('heading', { level: 2, name: 'Alojamiento' })).toBeInTheDocument()
        expect(
            screen.getByText(`Explora nuestras opciones de alojamiento en ${destinoEsperado.ciudad}`)
        ).toBeInTheDocument()

        destinoEsperado.hoteles.forEach((hotel) => {
            expect(screen.getByText(hotel.nombre)).toBeInTheDocument()
        })
    })

    test('muestra un mensaje de error cuando la consulta GraphQL falla', async () => {
        renderDestinoDetalle('/destinos/1?error=graphql')

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar destino. Intente más tarde')
        ).toBeInTheDocument()
        expect(screen.getByText(/Causa del error:/i)).toBeInTheDocument()

        // No debe mostrar el estado de carga ni los datos del destino
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })

    test('muestra un mensaje de error cuando no existe un destino con el ID indicado', async () => {
        renderDestinoDetalle('/destinos/999')

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar destino. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: No existe un destino con el ID ingresado')
        ).toBeInTheDocument()

        // No debe mostrar los datos de ningún destino
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })

    test('permite simular un error GraphQL y luego volver a cargar el destino correctamente', async () => {
        const user = userEvent.setup()
        const destinoEsperado = destinosJson.find((item) => item.id === 1)

        renderDestinoDetalle('/destinos/1')

        // Espera a que cargue inicialmente
        await screen.findByRole(
            'heading',
            { level: 1, name: `Viaja a ${destinoEsperado.ciudad}, ${destinoEsperado.pais}` },
            { timeout: 3000 }
        )

        // Simular error GraphQL mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error GraphQL' }))

        expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar destino. Intente más tarde')
        ).toBeInTheDocument()

        // Vuelve a cargar el destino sin error
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByRole(
                'heading',
                { level: 1, name: `Viaja a ${destinoEsperado.ciudad}, ${destinoEsperado.pais}` },
                { timeout: 3000 }
            )
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
})