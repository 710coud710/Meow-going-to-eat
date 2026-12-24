import { mergeConfig, defineConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    // Dùng bản trình duyệt của Svelte; mặc định Vitest chọn bản chạy trên máy chủ.
    resolve: { conditions: ['browser'] },
    test: {
      environment: 'jsdom',
      // Node 26 có sẵn localStorage riêng, che mất bản của jsdom.
      execArgv: ['--no-experimental-webstorage'],
    },
  }),
)
