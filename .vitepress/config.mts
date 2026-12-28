import { defineConfig } from 'vitepress'

const hostname = 'https://localkit.io'
const description = 'Localkit is a self-hosted, cloudfree server for PETKIT feeders, litter boxes and water fountains: local control, Home Assistant, camera live view.'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: "localkit",
  
  lang: 'en-US',
  title: "Localkit",
  titleTemplate: ':title | Localkit',
  description,
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname },
  // Dark only, like the panel, without the switch in the nav.
  appearance: 'force-dark',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#0f172a' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Localkit' }],
    ['meta', { property: 'og:image', content: `${hostname}/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Localkit — run your PETKIT devices without the cloud' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${hostname}/og-image.png` }],
  ],

  // Per page: the address search engines should index, and the title and
  // description link previews show.
  transformPageData(pageData) {
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const url = `${hostname}/${path}`
    const home = pageData.frontmatter.layout === 'home'
    const title = home ? pageData.title : `${pageData.title} | Localkit`
    const text = pageData.description || description

    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: text }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: text }],
    )

    if (home) {
      pageData.frontmatter.head.push(['script', { type: 'application/ld+json' }, JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Localkit',
        description,
        url: hostname,
        image: `${hostname}/og-image.png`,
        applicationCategory: 'HomeApplication',
        operatingSystem: 'Docker',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        codeRepository: 'https://github.com/dwyschka/localkit',
      })])
    }
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: '/logo.svg',
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Get Started', link: '/overview/installation' },
    ],

    sidebar: [
      {
        text: 'Localkit',
        items: [
          { text: 'Requirements', link: '/overview/requirements' },
          { text: 'Installation', link: '/overview/installation' },
          { text: 'DNS', link: '/overview/dns' },
          { text: 'Web UI', link: '/overview/web-ui' },
          { text: 'Configuration', link: '/overview/configuration' },
          { text: 'Bluetooth Provisioning', link: '/overview/provisioning' },
          { text: 'Media & Object Storage', link: '/overview/media' },
          { text: 'Activity Log', link: '/overview/activity-log' },
          { text: 'FAQ', link: '/overview/faq' },
          { text: 'Screenshot', link: '/overview/screenshot' },
          { text: 'Changelog', link: '/overview/changelog' },
          { text: 'Credits', link: '/overview/credits' },
        ]
      },
      {
        text: 'Integrations',
        items: [
          { text: 'Home Assistant', link: '/overview/homeassistant' },
        ]
      },
      {
        text: 'Devices',
        items: [
          { text: 'Overview', link: '/supported-devices' },
          { text: 'My Device Is Not Supported', link: '/unsupported-device' },
          {
            text: 'Litter',
            items: [
              { text: 'Petkit Pura Max', link: '/devices/pura-max' },
              { text: 'Petkit Purobot Crystal', link: '/devices/purobot-crystal' },
              { text: '🔨 Petkit Purobot Max', link: '/devices/purobot-max' },
              { text: '🔨 Petkit Purobot Ultra', link: '/devices/purobot-ultra' },
            ]
          },
          {
            text: 'Feeder',
            items: [
              { text: '🔨 Petkit Fresh Element 3', link: '/devices/fresh-element-3' },
              { text: 'Petkit Fresh Element Solo', link: '/devices/fresh-element-solo' },
              { text: 'Petkit Yumshare Dual (Gen 2)', link: '/devices/yumshare-dual2' },
              { text: 'Petkit Yumshare Solo (Gen 1)', link: '/devices/yumshare-solo' },
            ]
          },
          {
            text: 'Water Fountain',
            items: [
              { text: 'Petkit Eversweet Ultra', link: '/devices/eversweet-ultra' },
            ]
          },
        ]
      },
      {
        text: 'Bluetooth Devices',
        items: [
          { text: 'Overview', link: '/bluetooth-devices/overview' },
          { text: 'Petkit W5 (Water Fountain)', link: '/bluetooth-devices/w5' },
          { text: 'Petkit K3 (Odor Spray)', link: '/bluetooth-devices/k3' },
        ]
      },
      {
        text: 'Links',
        items: [
          { text: 'Localkit', link: 'https://github.com/dwyschka/localkit' },
          { text: 'Localkit Broker', link: 'https://github.com/dwyschka/localkit-broker' },
          { text: 'Discord', link: 'https://discord.gg/pprJVBsESd' },
          { text: 'Support', link: '/support' },
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/dwyschka/localkit' }
    ]
  }
})
