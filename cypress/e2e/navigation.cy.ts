/// <reference types="cypress" />

describe("Navigation", () => {
  beforeEach(() => {
    cy.login("manager@test.com", "password123");
  });

  it("navigates via sidebar to Kelola Material", () => {
    cy.navigateTo("Kelola Material");
    cy.wait("@getProducts");
    cy.url().should("include", "/kelola-material");
    cy.get("h1").should("contain", "Kelola Material");
  });

  it("navigates via sidebar to Dashboard Keuangan", () => {
    cy.navigateTo("Kelola Material");
    cy.wait("@getProducts");
    cy.navigateTo("Dashboard Keuangan");
    cy.url().should("include", "/dashboard-keuangan");
  });

  it("navigates to Profil Kepala Cabang", () => {
    cy.navigateTo("Profil Kepala Cabang");
    cy.wait("@getProfile");
    cy.url().should("include", "/profil-kepala-cabang");
  });

  it("highlights active route in sidebar", () => {
    cy.navigateTo("Kelola Pemasok Material");
    cy.wait("@getSuppliers");
    cy.contains("Kelola Pemasok Material")
      .closest("a")
      .should("have.class", "bg-primary");
  });
});
