beforeEach(() => {
  cy.intercept("POST", "**/api/branch-manager/account/login").as("login");
  cy.intercept("GET", "**/api/branch-manager/finance*").as("getFinance");
  cy.intercept("GET", "**/api/branch-manager/product*").as("getProducts");
  cy.intercept("GET", "**/api/branch-manager/purchase*").as("getPurchases");
  cy.intercept("GET", "**/api/branch-manager/sale*").as("getSales");
  cy.intercept("GET", "**/api/branch-manager/customers*").as("getCustomers");
  cy.intercept("GET", "**/api/branch-manager/employee*").as("getEmployees");
  cy.intercept("GET", "**/api/branch-manager/employee-attendance*").as(
    "getAttendances",
  );
  cy.intercept("GET", "**/api/branch-manager/inventory*").as("getInventories");
  cy.intercept("GET", "**/api/branch-manager/inventory-movement*").as(
    "getMovements",
  );
  cy.intercept("GET", "**/api/branch-manager/supplier*").as("getSuppliers");
  cy.intercept("GET", "**/api/branch-manager/inventory-forecast*").as(
    "getForecasts",
  );
  cy.intercept("GET", "**/api/branch-manager/warehouse*").as("getWarehouses");
  cy.intercept("GET", "**/api/branch-manager/landing-page*").as(
    "getLandingPage",
  );
  cy.intercept("GET", "**/api/branch-manager/account/profile*").as(
    "getProfile",
  );
  cy.intercept("GET", "**/api/branch-manager/order-customer*").as("getOrders");
  cy.intercept("POST", "**/api/assistant/**").as("askAI");
});

Cypress.Commands.add("login", (email: string, password: string) => {
  cy.visit("/");
  cy.get('input[name="email"]').type(email);
  cy.get('input[name="password"]').type(password);
  cy.get('button[type="submit"]').click();
  cy.wait("@login");
  cy.url().should("include", "/dashboard-keuangan");
});

Cypress.Commands.add("navigateTo", (label: string) => {
  cy.contains("a", label).click();
});
