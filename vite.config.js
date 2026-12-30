import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        lesson00: resolve(__dirname, 'lessons/00-preview.html'),
        lesson01: resolve(__dirname, 'lessons/01-install.html'),
        lesson02: resolve(__dirname, 'lessons/02-basics.html'),
        lesson03: resolve(__dirname, 'lessons/03-connect-mcp.html'),
        lesson04: resolve(__dirname, 'lessons/04-first-prompt.html'),
        lesson05: resolve(__dirname, 'lessons/05-prompt-craft.html'),
        lesson06: resolve(__dirname, 'lessons/06-room-build.html'),
        lesson07: resolve(__dirname, 'lessons/07-fix-ai.html'),
        lesson08: resolve(__dirname, 'lessons/08-render-export.html'),
        lesson09: resolve(__dirname, 'lessons/09-generate3d.html'),
        appTroubleshooting: resolve(__dirname, 'appendix/troubleshooting.html'),
        appPrompts: resolve(__dirname, 'appendix/prompts.html'),
        appShortcuts: resolve(__dirname, 'appendix/shortcuts.html'),
      },
    },
  },
});
