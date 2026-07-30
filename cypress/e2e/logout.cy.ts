/// <reference types="cypress" />

describe("Logout", () => {
  beforeEach(() => {
    cy.login("manager@test.com", "password123");
  });

  it("logs out and redirects to login page", () => {
    cy.navigateTo("Profil Kepala Cabang");
    cy.wait("@getProfile");
    cy.contains("button", "Logout").click();
    cy.url().should("eq", `${Cypress.config().baseUrl}/`);
    cy.contains("MekarJS ERP System").should("be.visible");
  });
});
