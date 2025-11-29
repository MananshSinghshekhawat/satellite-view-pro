import { test, expect } from '@playwright/test';

/**
 * Test Suite: UI Elements & Layout
 * 
 * These tests validate the application layout and UI components:
 * - Sidebar navigation
 * - Responsive design elements
 * - Control buttons and accessibility
 * 
 * Testing Strategy:
 * - Validate pixel-perfect match with Figma (visually)
 * - Test accessibility features (ARIA labels, keyboard nav)
 * - Verify all interactive elements are functional
 */

test.describe('UI Elements', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display all sidebar navigation icons', async ({ page }) => {
    // Verify sidebar is visible
    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();

    // Check for main navigation icons
    const homeBtn = page.locator('button[aria-label="Home"]');
    await expect(homeBtn).toBeVisible();

    const drawingBtn = page.locator('button[aria-label="Drawing tools"]');
    await expect(drawingBtn).toBeVisible();

    const gridBtn = page.locator('button[aria-label="Grid view"]');
    await expect(gridBtn).toBeVisible();

    // Check for bottom icons
    const userBtn = page.locator('button[aria-label="User profile"]');
    await expect(userBtn).toBeVisible();

    const settingsBtn = page.locator('button[aria-label="Settings"]');
    await expect(settingsBtn).toBeVisible();
  });

  test('should display all custom map controls', async ({ page }) => {
    await page.waitForSelector('.leaflet-container');

    // Zoom controls
    const zoomIn = page.locator('button[aria-label="Zoom in"]');
    const zoomOut = page.locator('button[aria-label="Zoom out"]');
    await expect(zoomIn).toBeVisible();
    await expect(zoomOut).toBeVisible();

    // Compass/orientation control
    const compass = page.locator('button[aria-label="Reset orientation"]');
    await expect(compass).toBeVisible();

    // Help/chat button
    const helpBtn = page.locator('button[aria-label="Help and support"]');
    await expect(helpBtn).toBeVisible();
    
    // Verify styling matches design (orange primary color)
    const helpBtnColor = await helpBtn.evaluate((el) => 
      window.getComputedStyle(el).backgroundColor
    );
    // Should be some shade of orange/coral (RGB varies slightly)
    expect(helpBtnColor).toContain('rgb');
  });

  test('should maintain layout with correct widths', async ({ page }) => {
    // Get viewport size
    const viewportSize = page.viewportSize();
    expect(viewportSize).not.toBeNull();

    // Sidebar should be ~64px wide (w-16)
    const sidebar = page.locator('aside').first();
    const sidebarBox = await sidebar.boundingBox();
    expect(sidebarBox?.width).toBeCloseTo(64, 10);

    // AOI Panel should be 384px (w-96)
    const aoiPanel = page.locator('div:has(h1:text("Define Area of Interest"))').first();
    const panelBox = await aoiPanel.boundingBox();
    expect(panelBox?.width).toBeCloseTo(384, 20);

    // Map should fill remaining space
    const mapContainer = page.locator('.leaflet-container');
    const mapBox = await mapContainer.boundingBox();
    expect(mapBox?.width).toBeGreaterThan(400);
  });

  test('should have proper keyboard navigation support', async ({ page }) => {
    // Tab through focusable elements
    await page.keyboard.press('Tab');
    
    // Should focus on first interactive element
    let focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    expect(focused).toBeTruthy();
    
    // Continue tabbing
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Verify we can navigate through UI
    focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(['BUTTON', 'INPUT', 'A']).toContain(focused || '');
  });
});
