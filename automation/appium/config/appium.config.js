module.exports = {
  host: 'localhost',
  port: 4723,
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:appPackage': 'com.visionguide.app',
    'appium:appActivity': 'com.visionguide.app.MainActivity',
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:grantPermissions': true,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 60000
  }
};
