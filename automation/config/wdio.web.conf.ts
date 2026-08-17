import type { Options } from '@wdio/types';
import * as fs from 'fs';
import * as path from 'path';

export const config: Options.Testrunner = {
    runner: 'local',
    autoCompileOpts: {
        autoCompile: true,
        tsNodeOpts: {
            project: './tsconfig.json',
            transpileOnly: true
        }
    },
    specs: [
        '../src/tests/web-e2e.test.ts'
    ],
    exclude: [],
    maxInstances: 5, // Run up to 5 parallel instances for speed
    capabilities: [{
        maxInstances: 5,
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: ['--headless=new', '--disable-gpu', '--no-sandbox', '--use-fake-ui-for-media-stream']
        }
    }],
    logLevel: 'info',
    bail: 0,
    baseUrl: process.env.BASE_URL || 'https://Lohithareddy5.github.io/VisionPath-PDD/',
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,
    framework: 'mocha',
    reporters: [
        'spec',
        ['allure', {
            outputDir: 'reports/allure-results',
            disableWebdriverStepsReporting: true,
            disableWebdriverScreenshotsReporting: false,
        }]
    ],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    },

    onPrepare: function () {
        const reportsDir = path.join(process.cwd(), 'reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
    },

    afterTest: async function(test, context, { error }) {
        if (error) {
            await browser.takeScreenshot();
        }
    },

    onComplete: function(exitCode, config, capabilities, results) {
        try {
            require('ts-node/register');
            const { generateEnterpriseReports } = require('../src/utils/excelReporter');
            // We reuse the exact same Excel & Markdown generator we built for Appium!
            generateEnterpriseReports(results);
        } catch (e) {
            console.error("Failed to generate enterprise reports:", e);
        }
    }
};
