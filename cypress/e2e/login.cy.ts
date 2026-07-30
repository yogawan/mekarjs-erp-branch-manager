/// <reference types="cypress" />

describe("Login Page", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("displays login form correctly", () => {
    cy.contains("MekarJS ERP System").should("be.visible");
    cy.contains(/masuk dan kelola bisnis/i).should("be.visible");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");
    cy.get('button[type="submit"]').should("contain", "Login");
  });

  it("shows validation error for empty fields", () => {
    cy.get('button[type="submit"]').click();
    cy.wait("@login");
    cy.contains(/email dan password harus diisi/i).should("be.visible");
  });

  it("successfully logs in and redirects to dashboard", () => {
    cy.get('input[name="email"]').type("manager@test.com");
    cy.get('input[name="password"]').type("password123");
    cy.get('button[type="submit"]').click();
    cy.wait("@login");
    cy.url().should("include", "/dashboard-keuangan");
  });
});
