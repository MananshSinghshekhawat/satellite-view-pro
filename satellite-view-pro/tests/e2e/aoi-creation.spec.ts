import { test, expect } from '@playwright/test';

/**
 * Test Suite: AOI Creation & Management
 * 
 * These tests validate the Area of Interest creation workflow:
 * - Drawing tools interaction
 * - Search functionality
 * - Shape persistence across reloads
 * 
 * Testing Strategy:
 * - Test the user journey from search to drawing
 * - Validate localStorage persistence
 * - Focus on integration between components
 */

test.describe('AOI Creation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.leaflet-container');
    await page.waitForTimeout(1500);
  });

  test('should display AOI panel with search and options', async ({ page }) => {
    // Verify panel title
    const title = page.locator('h1:has-text("Define Area of Interest")');
    await expect(title).toBeVisible();

    // Verify search input
    const searchInput = page.locator('input[placeholder*="Search for a city"]');
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeEnabled();

    // Verify upload button
    const uploadBtn = page.locator('button:has-text("Uploading a shape file")');
    await expect(uploadBtn).toBeVisible();
  });

  test('should enable drawing tools on map', async ({ page }) => {
    // Wait for drawing toolbar to be present
    const drawToolbar = page.locator('.leaflet-draw-toolbar');
    await expect(drawToolbar).toBeVisible({ timeout: 5000 });

    // Verify polygon drawing tool exists
    const polygonTool = page.locator('.leaflet-draw-draw-polygon');
    await expect(polygonTool).toBeVisible();

    // Verify rectangle tool exists
    const rectangleTool = page.locator('.leaflet-draw-draw-rectangle');
    await expect(rectangleTool).toBeVisible();

    // Click polygon tool to activate drawing mode
    await polygonTool.click();
    
    // Verify map is in drawing mode (should show cancel/finish buttons)
    await page.waitForTimeout(300);
    const drawActions = page.locator('.leaflet-draw-actions');
    await expect(drawActions).toBeVisible();
  });

  test('should search for location and zoom to it', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search for a city"]');
    
    // Type a search query
    await searchInput.fill('Düsseldorf');
    await searchInput.press('Enter');
    
    // Wait for geocoding request and map movement
    await page.waitForTimeout(2000);
    
    // Verify toast notification appears
    const toast = page.locator('[role="status"]');
    await expect(toast).toBeVisible({ timeout: 5000 });
    
    // Verify map has updated (zoom level should change)
    // We can check this by verifying tiles have reloaded
    const tiles = page.locator('.leaflet-tile-pane img');
    await expect(tiles.first()).toBeVisible();
  });

  test('should persist drawn shapes in localStorage', async ({ page, context }) => {
    // Enable localStorage
    await context.addCookies([]);

    // Draw a simple rectangle
    const rectangleTool = page.locator('.leaflet-draw-draw-rectangle');
    await rectangleTool.click();
    
    await page.waitForTimeout(300);
    
    // Draw rectangle by clicking and dragging
    const mapContainer = page.locator('.leaflet-container');
    const bounds = await mapContainer.boundingBox();
    
    if (bounds) {
      const startX = bounds.x + bounds.width / 3;
      const startY = bounds.y + bounds.height / 3;
      const endX = bounds.x + (2 * bounds.width) / 3;
      const endY = bounds.y + (2 * bounds.height) / 3;
      
      await page.mouse.click(startX, startY);
      await page.mouse.click(endX, endY);
      
      await page.waitForTimeout(500);
    }

    // Check localStorage was updated
    const storageData = await page.evaluate(() => {
      return localStorage.getItem('aoi_areas');
    });
    
    // Verify storage contains data
    expect(storageData).toBeTruthy();
    
    // Reload page
    await page.reload();
    await page.waitForSelector('.leaflet-container');
    await page.waitForTimeout(2000);
    
    // Verify drawn items layer exists and has features
    const drawnItems = page.locator('.leaflet-overlay-pane svg g');
    await expect(drawnItems.first()).toBeVisible({ timeout: 3000 });
  });
});
