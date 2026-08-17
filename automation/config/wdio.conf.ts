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
        '../src/tests/**/*.ts'
    ],
    exclude: [],
    maxInstances: 1, // Enterprise: Can be increased to 3 for parallel execution
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android Emulator',
        'appium:app': path.join(process.cwd(), 'VisionGuideApp.apk'),
        'appium:automationName': 'UiAutomator2',
        'appium:autoGrantPermissions': true,
        'appium:newCommandTimeout': 240,
    }],
    logLevel: 'info',
    bail: 0,
    baseUrl: 'http://localhost',
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,
    services: [], // Appium is started by GitHub Actions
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

    // --- Enterprise Hooks ---
    
    onPrepare: function (config, capabilities) {
        // Create reports directory
        const reportsDir = path.join(process.cwd(), 'reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
    },

    afterTest: async function(test, context, { error, result, duration, passed, retries }) {
        // Take screenshot on failure
        if (error) {
            await browser.takeScreenshot();
        }
    },

    onComplete: function(exitCode, config, capabilities, results) {
        // Trigger Excel and Markdown Generation
        try {
            require('ts-node/register');
            const { generateEnterpriseReports } = require('../src/utils/excelReporter');
            generateEnterpriseReports(results);
        } catch (e) {
            console.error("Failed to generate enterprise reports:", e);
        }
    }
};
