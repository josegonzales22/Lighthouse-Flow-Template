import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 120000,
    maxWorkers: 1,
    fileParallelism: false,
    
    reporters: [
      'default',
      'html'
    ],

    outputFile: {
      html: './html/vitest/index.html'
    },
  }
});