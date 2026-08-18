/**
 * Appium Screen Object Model for VisionPath Android Mobile App
 */
class VisionAndroidScreen {
  constructor(driver) {
    this.driver = driver;
  }

  // Native Selectors
  get cameraView() { return $('~camera_view_native'); }
  get talkbackBanner() { return $('~talkback_announcement'); }
  get sosFloatingButton() { return $('~sos_floating_trigger'); }
  get settingsWheel() { return $('~accessibility_settings_btn'); }
  get offlineModeBadge() { return $('~offline_storage_badge'); }
  get navigationCompass() { return $('~heading_compass_view'); }

  async getElementAccessibilityLabel(element) {
    return await element.getAttribute('content-desc');
  }
}

module.exports = { VisionAndroidScreen };
