// src/steps/FlowFactory.ts
import { Page } from 'puppeteer';
import { MobileFlow } from '../steps/mobile.flow.js'; 
import { DesktopFlow } from '../steps/desktop.flow.js'; 
import { TabletFlow } from '../steps/tablet.flow.js'; 

export class FlowFactory {
    static getFlow(modo: 'desktop' | 'mobile' | 'tablet', page: Page) {
        switch (modo) {
            case 'mobile': return new MobileFlow(page);
            case 'desktop': return new DesktopFlow(page);
            case 'tablet': return new TabletFlow(page);
            default: throw new Error(`Mode ${modo} not supported.`);
        }
    }
}