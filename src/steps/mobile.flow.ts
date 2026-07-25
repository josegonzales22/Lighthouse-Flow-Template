import { Navigation } from './navigation.js';
import { LighthouseUtil } from '../utils/LighthouseUtil.js';
import { LogsUtil } from '../utils/LogsUtil.js';

export class MobileFlow extends Navigation {
    private readonly hamburgerButton = "//button[@aria-label='Abrir menú']";
    private readonly navButtons = {
        about: "(//a[@routerLink='/about-me'])[2]",
        projects: "(//a[@routerLink='/projects'])[2]",
        experience: "(//a[@routerLink='/experience'])[2]",
        contact: "(//a[@routerLink='/contact'])[2]"
    };

    public async executeFlow(lhUtil: LighthouseUtil): Promise<void> {
        LogsUtil.info('Starting step 1: Loading the page Home page...');
        await lhUtil.navigateTo(this.page.url(), '1. Initial Loaded - Home Screen');

        await this.goToMobileStep(lhUtil, this.navButtons.about, '2. Page Loaded - About Screen');
        await this.goToMobileStep(lhUtil, this.navButtons.projects, '3. Page Loaded - Projects Screen');
        await this.goToMobileStep(lhUtil, this.navButtons.experience, '4. Page Loaded - Experience Screen');
        await this.goToMobileStep(lhUtil, this.navButtons.contact, '5. Page Loaded - Contact Screen');

        LogsUtil.info('Automation steps completed successfully.');
    }

    private async goToMobileStep(lhUtil: LighthouseUtil, selector: string, auditName: string): Promise<void> {
        await this.safeClick(this.hamburgerButton);
        await this.safeClick(selector);
        await this.page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 5000 }).catch(() => {
            LogsUtil.warn('Auto navigation took longer than expected or it is a strict SPA.');
        });
        await lhUtil.navigateTo(this.page.url(), auditName);
    }
}