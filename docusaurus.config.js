module.exports = {
  title: 'NetDaemon',
  tagline: 'C# Automation platform for Home Assistant',
  url: 'https://netdaemon.xyz',
  baseUrl: '',
  favicon: 'img/favicon.png',
  organizationName: 'net-daemon', // Usually your GitHub org/user name.
  projectName: 'docs', // Usually your repo name.
  trailingSlash: true,
  markdown: {
    mermaid: true,
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    localeConfigs: {
      en: {
        htmlLang: 'en-US',
      },
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
    algolia: {
      // The application ID provided by Algolia
      appId: 'BD12ZZ1ACW',

      // Public API key: it is safe to commit it
      apiKey: 'cbc42a382bc223bf28b6947b86d874ab',

      indexName: 'netdaemon',

      // Optional: see doc section below
      contextualSearch: false,

      // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
      //externalUrlRegex: 'external\\.com|domain\\.com',

      // Optional: Replace parts of the item URLs from Algolia. Useful when using the same search index for multiple deployments using a different baseUrl. You can use regexp or string in the `from` param. For example: localhost:3000 vs myCompany.com/docs
      //replaceSearchResultPathname: {
      //  from: '/docs/', // or as RegExp: /\/docs\//
      //  to: '/',
      //},

      // Optional: Algolia search parameters
      //searchParameters: {},

      // Optional: path for search page that enabled by default (`false` to disable it)
      searchPagePath: 'search',

      //... other Algolia params
    },
    prism: {
      additionalLanguages: ['csharp', 'powershell'],
      darkTheme: {
        plain: { color: '#dce6fa', backgroundColor: '#0d192e' },
        styles: [
          { types: ['keyword', 'boolean', 'tag'], style: { color: '#c3a9ff' } },
          { types: ['class-name', 'function', 'property', 'attr-name'], style: { color: '#8edbff' } },
          { types: ['string', 'attr-value'], style: { color: '#ace8bd' } },
          { types: ['number', 'operator'], style: { color: '#f4c283' } },
          { types: ['comment', 'prolog'], style: { color: '#95a6c5' } },
        ],
      },
    },
    navbar: {
      title: 'NetDaemon',
      logo: { alt: '', src: 'img/favicon.png' },
      items: [
        { to: '/docs/user/', label: 'Docs', position: 'left' },
        { to: '/docs/developer/', label: 'Developer', position: 'left' },
        { href: 'https://github.com/net-daemon/netdaemon', label: 'GitHub', position: 'left' },
        { type: 'search', position: 'right' },
        {
          to: '/docs/user/whats_new_v5/',
          label: 'V7 · .NET 11',
          position: 'right',
          className: 'navbar-version',
        },
        {
          to: '/docs/user/started/get_started/',
          label: 'Get started',
          position: 'right',
          className: 'navbar-get-started',
        },
      ],
    },
    footer: {
      links: [
        { label: 'NetDaemon', to: '/', className: 'footer-brand' },
        { label: 'Docs', to: '/docs/user/' },
        { label: 'Developer', to: '/docs/developer/' },
        { label: 'GitHub', href: 'https://github.com/net-daemon/netdaemon' },
        { label: 'Discord', href: 'https://discord.gg/K3xwfcX' },
        { label: 'Sponsor', to: '/docs/community/sponsor/' },
        { label: 'Issues', href: 'https://github.com/net-daemon/netdaemon/issues' },
      ],
      copyright: `
        <a href="https://www.home-assistant.io/developers/credits/#contributors">Home Assistant</a>
        <a href="https://github.com/ludeeus">HACS</a>
        <a href="https://www.netlify.com/">Netlify</a>`,
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl:
            'https://github.com/net-daemon/docs/edit/main',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {},
      },
    ],
  ],
    plugins: [
    ],
};
