/**
 * Selenium Page Object Model for VisionPath Web Application
 */
class VisionWebPage {
  constructor(driver) {
    this.driver = driver;
  }

  // Selectors
  get cameraFeed() { return 'video[data-testid="camera-feed"]'; }
  get obstacleRadar() { return '[data-testid="obstacle-radar"]'; }
  get voiceAssistantBtn() { return '[data-testid="voice-assistant-btn"]'; }
  get routePlanner() { return '[data-testid="route-planner"]'; }
  get emergencySosBtn() { return '[data-testid="emergency-sos-btn"]'; }
  get accessibilitySettingsModal() { return '[data-testid="accessibility-modal"]'; }
  get simplifiedTactileView() { return '[data-testid="tactile-view"]'; }
  get ocrReaderResult() { return '[data-testid="ocr-result-modal"]'; }
  get colorCurrencyScanner() { return '[data-testid="color-currency-scanner"]'; }

  async open(url) {
    await this.driver.get(url);
  }

  async getPageTitle() {
    return await this.driver.getTitle();
  }
}

module.exports = { VisionWebPage };
