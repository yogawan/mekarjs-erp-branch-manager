/// <reference types="cypress" />

describe("Dashboard Keuangan", () => {
  beforeEach(() => {
    cy.login("manager@test.com", "password123");
  });

  it("displays dashboard title", () => {
    cy.get("h1").should("contain", "Dashboard Keuangan");
  });

  it("renders sidebar navigation", () => {
    cy.contains("MekarJS ERP").should("be.visible");
    cy.contains("Dashboard Keuangan").should("be.visible");
  });

  it("renders main module sections in sidebar", () => {
    cy.contains("Keuangan & Akuntansi").should("be.visible");
    cy.contains("Pengadaan Material").should("be.visible");
    cy.contains("Penjualan & Pemesanan").should("be.visible");
    cy.contains("Persediaan & Gudang").should("be.visible");
    cy.contains("Sumber Daya Manusia").should("be.visible");
    cy.contains("Manajemen Konten").should("be.visible");
    cy.contains("Pengguna & Profil").should("be.visible");
  });

  it("loads and displays finance overview cards", () => {
    cy.wait("@getFinance");
    cy.contains(/total pendapatan/i, { timeout: 10000 }).should("be.visible");
    cy.contains(/total pengeluaran/i).should("be.visible");
  });
});
