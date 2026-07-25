import { Navigation } from './navigation.js'; 
import { LighthouseUtil } from '../utils/LighthouseUtil.js';
import { LogsUtil } from '../utils/LogsUtil.js';

export class DesktopFlow extends Navigation {
    private readonly navButtons = {
        about: "(//a[@routerLink='/about-me'])[1]",
        projects: "(//a[@routerLink='/projects'])[1]",
        experience: "(//a[@routerLink='/experience'])[1]",
        contact: "(//a[@routerLink='/contact'])[1]"
    };

    public async executeFlow(lhUtil: LighthouseUtil): Promise<void> {
        LogsUtil.info('Starting step 1: Loading the page Home page...');
        await lhUtil.navigateTo(this.page.url(), '1. Initial Loaded - Home Screen');

        await this.goToStep(lhUtil, this.navButtons.about, '2. Page Loaded - About Screen');
        await this.goToStep(lhUtil, this.navButtons.projects, '3. Page Loaded - Projects Screen');
        await this.goToStep(lhUtil, this.navButtons.experience, '4. Page Loaded - Experience Screen');
        await this.goToStep(lhUtil, this.navButtons.contact, '5. Page Loaded - Contact Screen');

        LogsUtil.info('Automation steps completed successfully.');
    }

    private async goToStep(lhUtil: LighthouseUtil, selector: string, auditName: string): Promise<void> {
        await this.safeClick(selector);

        await this.page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 5000 }).catch(() => {
            LogsUtil.warn('Auto navigation took longer than expected or it is a strict SPA.');
        });

        await lhUtil.navigateTo(this.page.url(), auditName);
    }
}