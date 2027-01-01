import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hsuting.com',
  devToolbar: { enabled: false },
  vite: {
    plugins: [
      {
        // Astro pre-bundles the dev toolbar even when it is off, and its virtual
        // import cannot be resolved under Yarn Plug'n'Play.
        name: 'skip-dev-toolbar-prebundle',
        enforce: 'post',
        configResolved({ environments }) {
          const deps = environments.client.optimizeDeps;
          deps.include = deps.include.filter((id) => !id.includes('dev-toolbar'));
        },
      },
    ],
  },
});
