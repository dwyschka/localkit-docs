import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: "localkit",
  
  title: "Localkit",
  description: "Documentation",
  // Dark only, like the panel, without the switch in the nav.
  appearance: 'force-dark',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
  ],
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
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/dwyschka/localkit' }
    ]
  }
})
