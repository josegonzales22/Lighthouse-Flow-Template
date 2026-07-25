// src/steps/Navigation.ts
import { LighthouseUtil } from '../utils/LighthouseUtil.js';
import { BasePage } from '../pages/BasePage.js';

export abstract class Navigation extends BasePage {
  public abstract executeFlow(lhUtil: LighthouseUtil): Promise<void>;
}