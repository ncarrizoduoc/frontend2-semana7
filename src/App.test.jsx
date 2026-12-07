import { afterEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import App from './App.jsx'
import { GRAPHQL_ENDPOINT } from './graphql/endpoint.js'


describe('App', () => {
    test('renderiza la página de inicio, el navbar y el footer en la ruta /', () => {
        render(
            <MemoryRouter initialEntries={['/']}>
                <App />
            </MemoryRouter>
        )

        expect(screen.getByRole('navigation')).toBeInTheDocument()
        expect(screen.getByRole('main')).toBeInTheDocument()
        expect(screen.getByRole('contentinfo')).toBeInTheDocument()

        expect(
            screen.getByRole('heading', { level: 1, name: 'Bienvenido a ChileViajes' })
        ).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute(
            'href',
            '/destinos'
        )
    })
})
