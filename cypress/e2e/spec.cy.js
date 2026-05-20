describe('Portfolio E2E Tests', () => {
  beforeEach(() => {
    // Visit the home page (configured as http://localhost:5173 in cypress.config.js)
    cy.visit('/');
  });

  it('should successfully load the portfolio site and display the header', () => {
    // Wait for the page loader to dismiss (if any) and check for the main sections
    cy.get('header', { timeout: 10000 }).should('be.visible');
    
    // Check that our name or navigation elements are visible
    cy.contains('header', 'YH').should('exist');
  });

  it('should render all project sections on the home page', () => {
    // Check that we can find our main projects scroll sections
    cy.contains('.project-title', 'Jooba AI').should('exist');
    cy.contains('.project-title', 'K8s Todo List').should('exist');
    cy.contains('.project-title', 'IMOD Rehabilitation').should('exist');
  });

  it('should navigate to the project details page when clicking a project link', () => {
    // Let's scroll to the Jooba AI section and click the link to check it out
    cy.contains('.project-title', 'Jooba AI')
      .closest('.project-section')
      .within(() => {
        // Click the navigation element or check it out link
        cy.get('.arrow-mask').first().click({ force: true });
      });

    // Verify we navigated to the correct project details route
    cy.url().should('include', '/project/jooba');

    // Verify the project page details load properly
    cy.contains('h1', 'Jooba AI').should('be.visible');
    cy.contains('Outcome').should('be.visible');

    // Click to go back (or visit home page again)
    cy.visit('/');
    cy.url().should('eq', Cypress.config().baseUrl + '/');
  });

  it('should test responsive viewport layout', () => {
    // Let's test the layout on a mobile screen size
    cy.viewport('iphone-xr');
    
    // Header should still exist
    cy.get('header').should('be.visible');

    // Mobile specific link should be visible in scroll sections
    cy.contains('Check it out →').should('exist');
  });
});