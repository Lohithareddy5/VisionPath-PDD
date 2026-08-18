module.exports = {
  baseUrl: process.env.BASE_URL || 'https://Lohithareddy5.github.io/VisionPath-PDD/',
  browserName: process.env.BROWSER || 'chrome',
  headless: process.env.HEADLESS !== 'false',
  timeout: 30000,
  viewport: { width: 1920, height: 1080 },
  capabilities: {
    'goog:chromeOptions': {
      args: [
        '--headless=new',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--use-fake-ui-for-media-stream',
        '--use-fake-device-for-media-stream',
        '--enable-features=WebSpeechSynthesis,WebSpeechRecognition'
      ]
    }
  }
};
