import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173/frontend2-semana7",
    specPattern: "cypress/e2e/**/*.cy.js",
  }
});