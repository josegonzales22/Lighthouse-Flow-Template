import puppeteer from 'puppeteer';
import { headlessMode } from '../config/config.js'; 

export const setupBrowser = async () => {
    return await puppeteer.launch({
        headless: headlessMode,
        defaultViewport: null,
        args: ['--no-default-browser-check', '--disable-blink-features=AutomationControlled']
    });
};