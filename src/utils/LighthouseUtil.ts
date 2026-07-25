import fs from 'node:fs';
import path from 'node:path';
import { Page } from 'puppeteer';
import { startFlow, UserFlow } from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { devicesConfig } from '../config/devices.js';
import { LogsUtil } from '../utils/LogsUtil.js';
import { urlTest } from '../config/config.js';

export class LighthouseUtil {
    private flow: UserFlow | null = null;
    private readonly flowName: string;
    private modoActual: 'desktop' | 'mobile' | 'tablet' = 'desktop';

    constructor(flowName: string = 'Auditoría de Flujo de Usuario') {
        this.flowName = flowName;
    }

    public static prepareDeviceReportFolder(modo: 'desktop' | 'mobile' | 'tablet'): string {
        const reportsRoot = path.resolve('./html/lighthouse');
        const devicePath = path.join(reportsRoot, modo);

        if (!fs.existsSync(reportsRoot)) {
            fs.mkdirSync(reportsRoot, { recursive: true });
        }

        if (fs.existsSync(devicePath)) {
            LogsUtil.info(`Previous folder detected for [${modo.toUpperCase()}]. Cleaning up old content...`);
            fs.rmSync(devicePath, { recursive: true, force: true });
        }
        fs.mkdirSync(devicePath, { recursive: true });
        LogsUtil.info(`Destination folder for [${modo.toUpperCase()}] initialized from scratch.`);

        return devicePath;
    }

    public static cleanAndPrepareReports(): void {
        const reportsPath = path.resolve('./reports');
        if (fs.existsSync(reportsPath)) {
            LogsUtil.info('Existing "reports" folder detected. Cleaning contents...');
            fs.rmSync(reportsPath, { recursive: true, force: true });
        }
        fs.mkdirSync(reportsPath, { recursive: true });
        LogsUtil.info('New "reports" folder initialized from scratch.');
    }

    public static generateFolderTimestamp(): string {
        const ahora = new Date();
        const dd = String(ahora.getDate()).padStart(2, '0');
        const yyyy = ahora.getFullYear();
        const mmShort = ahora.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').replace(/^\w/, (c) => c.toUpperCase());
        const hh = String(ahora.getHours()).padStart(2, '0');
        const min = String(ahora.getMinutes()).padStart(2, '0');
        const ss = String(ahora.getSeconds()).padStart(2, '0');

        return `${dd}-${mmShort}-${yyyy}_${hh}-${min}-${ss}`;
    }

    public async initFlow(page: Page, modo: 'desktop' | 'mobile' | 'tablet'): Promise<void> {
        this.modoActual = modo;

        const opcionesFlujo: any = {
            name: this.flowName,
            configContext: {
                settingsOverrides: {}
            }
        };

        if (modo === 'desktop') {
            LogsUtil.info(`Applying DESKTOP-CONFIG preset and locking screen emulation.`);
            opcionesFlujo.config = desktopConfig;
            opcionesFlujo.flags = {
                screenEmulation: { disabled: true }
            };
            opcionesFlujo.configContext.settingsOverrides = {
                formFactor: 'desktop',
                throttlingMethod: 'provided',
            };
        } else {
            const specsDispositivo = modo === 'mobile' ? devicesConfig.mobile.specs : devicesConfig.tablet.specs;
            const nombreDispositivo = modo === 'mobile' ? devicesConfig.mobile.name : devicesConfig.tablet.name;
            const userAgentActual = await page.browser().userAgent();

            const width = specsDispositivo.viewport.width;
            const height = specsDispositivo.viewport.height;
            const dpr = specsDispositivo.viewport.deviceScaleFactor || 2;

            LogsUtil.info(`Synchronizing emulation metadata for: ${nombreDispositivo} (${width}x${height} @${dpr}x)`);

            const isMobileView = modo === 'mobile' || modo === 'tablet';

            opcionesFlujo.flags = {
                formFactor: isMobileView ? 'mobile' : 'desktop',
                screenEmulation: {
                    mobile: isMobileView,
                    width: width,
                    height: height,
                    deviceScaleFactor: dpr,
                    disabled: false
                },
                emulatedUserAgent: userAgentActual
            };

            opcionesFlujo.configContext.settingsOverrides = {
                formFactor: isMobileView ? 'mobile' : 'desktop',
                observedDevice: nombreDispositivo,
                screenEmulation: {
                    mobile: isMobileView,
                    width: width,
                    height: height,
                    deviceScaleFactor: dpr,
                    disabled: false
                }
            };
        }

        if (page.url() === 'about:blank') {
            await page.goto(urlTest, { waitUntil: 'domcontentloaded' });
        }

        LogsUtil.info(`Pages before startFlow: ${(await page.browser().pages()).length}`);

        this.flow = await startFlow(page, opcionesFlujo);
        LogsUtil.info(`Pages after startFlow: ${(await page.browser().pages()).length}`);
        LogsUtil.info(`Flow "${this.flowName}" successfully initialized for mode ${modo.toUpperCase()}.`);
    }

    public async navigateTo(url: string, stepName: string): Promise<void> {
        if (!this.flow) {
            LogsUtil.error('The flow has not been initialized. First, call initFlow(page).');
            throw new Error('[LIGHTHOUSE ERROR] The flow has not been initialized. First, call initFlow(page).');
        }
        LogsUtil.info(`Auditing navigation towards: ${url} (${stepName})`);

        const opcionesNavegacion: any = {
            name: stepName,
            configContext: {
                settingsOverrides: {
                    disableStorageReset: true
                }
            }
        };

        if (this.modoActual !== 'desktop') {
            const specsDispositivo = this.modoActual === 'mobile' ? devicesConfig.mobile.specs : devicesConfig.tablet.specs;
            const nombreDispositivo = this.modoActual === 'mobile' ? devicesConfig.mobile.name : devicesConfig.tablet.name;
            const isMobileView = this.modoActual === 'mobile' || this.modoActual === 'tablet';

            opcionesNavegacion.configContext.settingsOverrides = {
                ...opcionesNavegacion.configContext.settingsOverrides,
                formFactor: isMobileView ? 'mobile' : 'desktop',
                observedDevice: nombreDispositivo,
                screenEmulation: {
                    mobile: isMobileView,
                    width: specsDispositivo.viewport.width,
                    height: specsDispositivo.viewport.height,
                    deviceScaleFactor: specsDispositivo.viewport.deviceScaleFactor || 2,
                    disabled: false
                }
            };
        }

        await this.flow.navigate(url, opcionesNavegacion);
    }

    public async generateAndSaveReports(targetDirectory: string, fileNamePrefix: string): Promise<void> {
        if (!this.flow) {
            LogsUtil.error('There is no active workflow for generating reports.');
            throw new Error('[LIGHTHOUSE ERROR] There is no active workflow for generating reports.');
        }

        try {
            LogsUtil.info(`Creating directories and saving in: ${targetDirectory}`);
            if (!fs.existsSync(targetDirectory)) {
                fs.mkdirSync(targetDirectory, { recursive: true });
            }

            const reportHtml: string = await this.flow.generateReport();
            const htmlPath = path.join(targetDirectory, `${fileNamePrefix}.html`);
            fs.writeFileSync(htmlPath, reportHtml);
            LogsUtil.info(`-> HTML report saved in: ${htmlPath}`);
        } catch (error: any) {
            LogsUtil.error(`Report creation failed: ${error.message}`);
        }
    }

    public getNativeFlow(): UserFlow {
        if (!this.flow) throw new Error('Uninitialized flow.');
        return this.flow;
    }

    public async assertThresholds(
        thresholds: Record<string, number>,
        metricThresholds?: Record<string, number>
    ): Promise<void> {
        if (!this.flow) throw new Error('[LIGHTHOUSE ERROR] The flow has not been initialized.');

        const flowResult = await this.flow.createFlowResult();
        const failures: string[] = [];
        const reportSummary: string[] = [];

        LogsUtil.info('--- DETAILED AUDIT RESULTS ---');

        for (const step of flowResult.steps) {
            reportSummary.push(`\nPaso: "${step.name}"`);
            const { categories, audits } = step.lhr;

            for (const [category, minScore] of Object.entries(thresholds)) {
                const categoryData = categories[category];
                if (categoryData && categoryData.score !== null) {
                    const actualScore = categoryData.score;
                    const status = actualScore < minScore ? '[FAIL]' : '[PASS]';
                    reportSummary.push(`  ${status} | ${category.toUpperCase()}: ${(actualScore * 100).toFixed(0)}% (Min: ${(minScore * 100).toFixed(0)}%)`);

                    if (actualScore < minScore) {
                        failures.push(`[${step.name}] -> ${category.toUpperCase()}: ${(actualScore * 100).toFixed(0)}% (Min: ${(minScore * 100).toFixed(0)}%)`);
                    }
                }
            }

            if (metricThresholds) {
                for (const [metricId, maxValue] of Object.entries(metricThresholds)) {
                    const audit = audits[metricId];
                    if (audit && audit.numericValue !== undefined) {
                        const actualValue = audit.numericValue;

                        const roundedActual = Math.round(actualValue * 100) / 100;

                        const status = roundedActual > maxValue ? '[FAIL]' : '[PASS]';
                        const unit = metricId.includes('shift') ? '' : 'ms';

                        reportSummary.push(`  ${status} | ${audit.title}: ${roundedActual.toFixed(2)}${unit} (Max: ${maxValue}${unit})`);

                        if (roundedActual > maxValue) {
                            failures.push(`[${step.name}] -> ${audit.title}: ${roundedActual.toFixed(2)}${unit} (Max: ${maxValue}${unit})`);
                        }
                    }
                }
            }
        }

        console.log(reportSummary.join('\n'));

        if (failures.length > 0) {
            const errorMessage = `\nQuality Audit Failure:\n${failures.join('\n')}`;
            LogsUtil.error(errorMessage);
            throw new Error(errorMessage);
        }
    }
}