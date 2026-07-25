import { KnownDevices, type Device } from 'puppeteer';

export type PuppeteerDeviceName = keyof typeof KnownDevices;

interface FrameworkDevices {
    mobile: { name: PuppeteerDeviceName; specs: Device };
    tablet: { name: PuppeteerDeviceName; specs: Device };
}

export const devicesConfig = {
    mobile: { name: 'iPhone 11', specs: KnownDevices['iPhone 11'] },
    tablet: { name: 'iPad Mini', specs: KnownDevices['iPad Mini'] },
    desktop: {
        name: 'Desktop',
        specs: { viewport: { width: 1920, height: 1080, isMobile: false, deviceScaleFactor: 1 } }
    }
};

export const viewports = {
    mobile: devicesConfig.mobile.specs.viewport,
    tablet: devicesConfig.tablet.specs.viewport
};