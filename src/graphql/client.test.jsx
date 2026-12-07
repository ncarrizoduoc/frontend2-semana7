import { expect, test, describe } from 'vitest'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { apolloClient } from './client.js'

describe('Apollo Client', () => {
    test('configura el cliente Apollo con un enlace HTTP y caché en memoria', () => {
        expect(apolloClient).toBeInstanceOf(ApolloClient)
        expect(apolloClient.link).toBeInstanceOf(HttpLink)
        expect(apolloClient.cache).toBeInstanceOf(InMemoryCache)
    })
})