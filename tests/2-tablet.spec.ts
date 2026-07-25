import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';
import { Browser, Page } from 'puppeteer';
import { setupBrowser } from '../src/utils/setup.js'; 
import { LighthouseUtil } from '../src/utils/LighthouseUtil.js';
import { Navigation } from '../src/steps/navigation.js'; 
import { accessibilityThreshold, bestPracticesThreshold, performanceThreshold, seoThreshold, urlTest } from '../src/config/config.js';
import { FlowFactory } from '../src/utils/FlowFactory.js'; 
import { devicesConfig } from '../src/config/devices.js';
import { DashboardGenerator } from '../src/utils/DashboardGenerator.js';

describe('Tablet Audit', () => {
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

        await page.setViewport(devicesConfig.tablet.specs.viewport);
        await page.goto(urlTest, { waitUntil: 'networkidle2', timeout: 60000 });

        navigation = FlowFactory.getFlow('tablet', page);
    });

    it('must maintain an excellent (green) level in all metrics of TABLET', async () => {
        const lhUtil = new LighthouseUtil('Tablet Audit');
        const ruta = LighthouseUtil.prepareDeviceReportFolder('tablet');

        await lhUtil.initFlow(page, 'tablet');

        await navigation.executeFlow(lhUtil);

        await lhUtil.generateAndSaveReports(ruta, 'audit_result_tablet');
        await lhUtil.assertThresholds({
            performance: performanceThreshold,
            accessibility: accessibilityThreshold,
            'best-practices': bestPracticesThreshold,
            seo: seoThreshold
        });
    });
});