import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';
import { Browser, Page } from 'puppeteer';
import { setupBrowser } from '../src/utils/setup.js';
import { LighthouseUtil } from '../src/utils/LighthouseUtil.js';
import { Navigation } from '../src/steps/navigation.js';
import {
    accessibilityThreshold,
    bestPracticesThreshold,
    performanceThreshold,
    seoThreshold,
    urlTest
}
    from '../src/config/config.js';
import { FlowFactory } from '../src/utils/FlowFactory.js';
import { devicesConfig } from '../src/config/devices.js';
import { DashboardGenerator } from '../src/utils/DashboardGenerator.js';

describe('Desktop Audit', () => {
    let browser: Browser;
    let page: Page;

    let navigation: Navigation;

    beforeAll(async () => { browser = await setupBrowser(); });
    afterAll(async () => {
        DashboardGenerator.generate();
        await browser.close();
    });

    beforeEach(async () => {
        const pages = await browser.pages();
        page = pages[0];

        const client = await page.createCDPSession();
        await client.send('Network.clearBrowserCookies');
        await client.send('Network.clearBrowserCache');

        await page.setViewport(devicesConfig.desktop.specs.viewport);
        await page.goto(urlTest, { waitUntil: 'networkidle2', timeout: 60000 });

        navigation = FlowFactory.getFlow('desktop', page);
    });

    it('must maintain an excellent (green) level in all metrics of DESKTOP', async () => {
        const lhUtil = new LighthouseUtil('Desktop Audit');
        const ruta = LighthouseUtil.prepareDeviceReportFolder('desktop');

        await lhUtil.initFlow(page, 'desktop');

        await navigation.executeFlow(lhUtil);

        await lhUtil.generateAndSaveReports(ruta, 'audit_result_desktop');
        await lhUtil.assertThresholds({
            performance: performanceThreshold,
            accessibility: accessibilityThreshold,
            'best-practices': bestPracticesThreshold,
            seo: seoThreshold
        });

        /*
        // Metricas Especiales
        await lhUtil.assertThresholds({
            performance: performanceThreshold,
            accessibility: accessibilityThreshold,
            'best-practices': bestPracticesThreshold,
            seo: seoThreshold
        }, {
            'first-contentful-paint': 1500,
            'largest-contentful-paint': 2500,
            'total-blocking-time': 300,
            'cumulative-layout-shift': 0.1,
            'speed-index': 3000
        });
        */
    });
});