describe('Viajes', () => {
    const destinoCards = '[cy-data="destino-card"]'
    const destinoPais = '[cy-data="destino-pais"]'
    const destinoCiudad = '[cy-data="destino-ciudad"]'
    const enlaceDestinoDetalle = '[cy-data="enlace-destino-detalle"]'
    const inicioTitulo = '[cy-data="inicio-titulo"]'

    it('carga las tarjetas de destinos', () => {
        cy.visit('/destinos');

        // Verifica que se carguen todos los destinos
        cy.get(destinoCards).should('have.length', 4);

        // Verifica que se muestren los datos de un o de los destinos
        cy.contains(destinoPais, /^Polonia$/).should('be.visible');
        cy.contains(destinoCiudad, /^Poznan$/).should('be.visible');
    })

    it('navega a la página de detalle de un destino', () => {
        cy.visit('/destinos');

        // Haz clic en el enlace de "Más información" del destino con nombre Poznan
        cy.contains(destinoCiudad, /^Poznan$/)
            .closest(destinoCards)
            .find(enlaceDestinoDetalle)
            .click();

        // Verifica que la URL cambie a la página de detalle del destino
        cy.url().should('include', '/destinos/2');

        // Verifica que se muestre la información del destino en la página de detalle
        cy.contains('h1', /^Viaja a Poznan, Polonia$/).should('be.visible');
        cy.contains('p', /^Vuelo Santiago - Poznan \(solo ida\)$/).should('be.visible');
        cy.contains('p', /^Hotel Plaza Poznan$/).should('be.visible');

    })

        it('puede volver a la página de inicio desde la página de detalle', () => {
        cy.visit('/destinos/2');

        // Hacer clic en el botón "Volver a Destinos" para regresar a la página de destinos
        cy.contains('a', 'Volver a Destinos').click();
        cy.url().should('match', /\/destinos$/);

        // Verifica que se carguen todos los destinos
        cy.get(destinoCards).should('have.length', 4);

        // Verifica que se muestren los datos de uno de los destinos
        cy.contains(destinoPais, /^Polonia$/).should('be.visible');
        cy.contains(destinoCiudad, /^Poznan$/).should('be.visible');

        // Hacer clic en el botón "Volver al inicio" para regresar a la página de inicio y verificar URL
        cy.contains('a', 'Volver al inicio').click();
        cy.url().should('match', /\/frontend2-semana7\/?$/);
        cy.contains(inicioTitulo, /^Bienvenido a ChileViajes$/).should('be.visible');
    })

    it('puede navegar a la página de destinos desde la página de inicio y forzar un error 500', () => {
        cy.visit('/');

        // Hacer clic en el botón "Explorar destinos" para ir a la página de destinos
        cy.contains('a', 'Explorar destinos').click();

        // Verifica que la URL cambie a la página de destinos y que se carguen los destinos
        cy.url().should('match', /\/destinos$/);
        cy.get(destinoCards).should('have.length', 4);

        // Forzar un error 500 al hacer clic en el botón "Simular error 500" en la página de destinos
        cy.contains('button', 'Simular error 500').click();

        // Verifica que se muestre un mensaje de error en la página de destinos
        cy.contains('p', /Error al cargar destinos. Intente más tarde$/).should('be.visible');
        cy.contains('p', /Causa del error: El servidor no responde$/).should('be.visible');
    })
})
