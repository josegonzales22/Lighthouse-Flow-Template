import fs from 'node:fs';
import path from 'node:path';

export class DashboardGenerator {
    private static readonly ICONS = {
        vitest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M10 4v6l-4.797 6.853C4.275 18.18 5.223 20 6.84 20h10.32c1.618 0 2.566-1.821 1.638-3.147L14 10V4m-4 0h4m-4 0H8m6 0h2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        desktop: `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M477.984 39.203H34.016C15.219 39.203 0 54.438 0 73.219v283.969c0 18.781 15.219 34.016 34.016 34.016H220v7.578c0 18.781-15.219 34.016-34.016 34.016H136v40h240v-40h-49.984c-18.797 0-34.016-15.234-34.016-34.016v-7.578h185.984c18.797 0 34.016-15.234 34.016-34.016V73.219c0-18.781-15.219-34.016-34.016-34.016M464 315.859c0 6.266-5.078 11.344-11.344 11.344H59.344c-6.266 0-11.344-5.078-11.344-11.344V98.547c0-6.266 5.078-11.344 11.344-11.344h393.313c6.266 0 11.344 5.078 11.344 11.344z" fill="currentColor"/></svg>`,
        tablet: `<svg viewBox="-4 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M21.000,32.000 L3.000,32.000 C1.346,32.000 0.000,30.654 0.000,29.000 L0.000,3.000 C0.000,1.346 1.346,-0.000 3.000,-0.000 L21.000,-0.000 C22.654,-0.000 24.000,1.346 24.000,3.000 L24.000,29.000 C24.000,30.654 22.654,32.000 21.000,32.000 ZM22.000,3.000 C22.000,2.449 21.552,2.000 21.000,2.000 L3.000,2.000 C2.448,2.000 2.000,2.449 2.000,3.000 L2.000,29.000 C2.000,29.551 2.448,30.000 3.000,30.000 L21.000,30.000 C21.552,30.000 22.000,29.551 22.000,29.000 L22.000,3.000 ZM14.000,5.000 L10.000,5.000 C9.447,5.000 9.000,4.552 9.000,4.000 C9.000,3.448 9.447,3.000 10.000,3.000 L14.000,3.000 C14.553,3.000 15.000,3.448 15.000,4.000 C15.000,4.552 14.553,5.000 14.000,5.000 ZM12.000,25.000 C13.102,25.000 14.000,25.897 14.000,27.000 C14.000,28.103 13.102,29.000 12.000,29.000 C10.897,29.000 10.000,28.103 10.000,27.000 C10.000,25.897 10.897,25.000 12.000,25.000 Z" fill="currentColor"/></svg>`,
        mobile: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M8 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3zM7 5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1zm3 12a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2z" fill="currentColor"/></svg>`
    };

    public static generate(): void {
        const lighthousePath = path.resolve('./html/lighthouse');
        const devices = [
            { id: 'desktop', icon: this.ICONS.desktop, desc: 'Validation of the 4 Core Web Vitals and SEO audit results for desktop viewport.' },
            { id: 'mobile', icon: this.ICONS.mobile, desc: 'Validation of the 4 Core Web Vitals and responsive delivery audit results for mobile.' },
            { id: 'tablet', icon: this.ICONS.tablet, desc: 'Validation of the 4 Core Web Vitals and cross-device metrics for tablet.' }
        ];

        const cards = devices.map(device => {
            const deviceFolderPath = path.join(lighthousePath, device.id);
            const files = fs.existsSync(deviceFolderPath) ? fs.readdirSync(deviceFolderPath) : [];
            const reportFile = files.find(file => file.endsWith('.html'));

            return `
                <div class="card">
                    <div class="svg-icon">${device.icon}</div>
                    <h2>Lighthouse ${device.id.charAt(0).toUpperCase() + device.id.slice(1)}</h2>
                    <p>${device.desc}</p>
                    <div class="card-footer">
                        ${reportFile ? `<a target="_blank" href="./lighthouse/${device.id}/${reportFile}">Open Report →</a>` : '<span class="disabled">No report available</span>'}
                    </div>
                </div>`;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>QA Automation Reports</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #000; color: white; padding: 60px; margin: 0; }
                    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; align-items: stretch; }
                    .card { background: #111; border: 1px solid #222; border-radius: 16px; padding: 30px; transition: 0.2s; display: flex; flex-direction: column; }
                    .card:hover { border-color: #444; transform: translateY(-5px); }
                    .svg-icon { width: 40px; height: 40px; margin-bottom: 20px; color: #fff; }
                    h2 { margin: 0 0 15px 0; font-size: 1.4rem; }
                    p { color: #888; font-size: 0.95rem; line-height: 1.5; margin-bottom: 25px; flex-grow: 1; }
                    .card-footer { margin-top: auto; }
                    a { color: #fff; text-decoration: none; font-weight: 500; font-size: 0.9rem; }
                    a:hover { text-decoration: underline; }
                    .disabled { color: #444; font-size: 0.9rem; }
                </style>
            </head>
            <body>
                <h1>QA Automation</h1>
                <div style="color: #888; margin-bottom: 40px;"><strong>QA Automation Reports</strong><br>Access generated execution reports for system validation and performance metrics.</div>
                <div class="grid">
                    <div class="card">
                        <div class="svg-icon">${this.ICONS.vitest}</div>
                        <h2>Vitest Report</h2>
                        <p>Static execution results for unit and integration suites.</p>
                        <div class="card-footer">
                            <a target="_blank" href="./vitest/index.html">Open Report →</a>
                        </div>
                    </div>
                    ${cards}
                </div>
            </body>
            </html>
        `;

        fs.writeFileSync(path.resolve('./html/index.html'), html);
    }
}