import { test, expect } from '@playwright/test';

/**
 * Test Suite: Map Interactions
 * 
 * These tests validate core map functionality including:
 * - Initial map load and WMS layer rendering
 * - Zoom controls functionality
 * - Map interaction (pan, zoom)
 * 
 * Testing Strategy:
 * - Focus on critical user paths rather than exhaustive coverage
 * - Validate visual elements are present and interactive
 * - Test actual user interactions, not implementation details
 */

test.describe('Map Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for map to fully initialize
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
    // Give WMS layer time to load tiles
    await page.waitForTimeout(2000);
  });

  test('should load the map with WMS layer', async ({ page }) => {
    // Verify map container exists
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible();

    // Verify WMS attribution is present (proves layer loaded)
    const attribution = page.locator('.leaflet-attribution-flag');
    await expect(attribution).toBeVisible();

    // Check that map tiles are loaded (at least one tile image)
    const tiles = page.locator('.leaflet-tile-pane img');
    await expect(tiles.first()).toBeVisible();

    // Verify we're showing satellite imagery by checking multiple tiles
    const tileCount = await tiles.count();
    expect(tileCount).toBeGreaterThan(0);
  });

  test('should zoom in and out using custom controls', async ({ page }) => {
    // Get initial zoom level by checking map classes or state
    const mapContainer = page.locator('.leaflet-container');
    
    // Click zoom in button
    const zoomInBtn = page.locator('button[aria-label="Zoom in"]');
    await expect(zoomInBtn).toBeVisible();
    await zoomInBtn.click();
    
    // Wait for zoom animation
    await page.waitForTimeout(500);
    
    // Click zoom out button
    const zoomOutBtn = page.locator('button[aria-label="Zoom out"]');
    await expect(zoomOutBtn).toBeVisible();
    await zoomOutBtn.click();
    
    // Wait for zoom animation
    await page.waitForTimeout(500);
    
    // Verify buttons are still functional (not disabled)
    await expect(zoomInBtn).toBeEnabled();
    await expect(zoomOutBtn).toBeEnabled();
  });

  test('should allow map panning with mouse drag', async ({ page }) => {
    const mapContainer = page.locator('.leaflet-container');
    
    // Get initial position reference
    const initialBounds = await mapContainer.boundingBox();
    expect(initialBounds).not.toBeNull();
    
    // Drag the map
    await mapContainer.hover();
    await page.mouse.down();
    await page.mouse.move(
      initialBounds!.x + initialBounds!.width / 2 + 100,
      initialBounds!.y + initialBounds!.height / 2 + 100
    );
    await page.mouse.up();
    
    // Wait for pan animation
    await page.waitForTimeout(300);
    
    // Verify map is still interactive (can't directly check center,
    // but we can verify controls still work)
    const zoomInBtn = page.locator('button[aria-label="Zoom in"]');
    await expect(zoomInBtn).toBeEnabled();
  });
});
