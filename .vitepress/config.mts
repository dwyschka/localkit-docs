import path from 'node:path'
import { defineConfig } from 'vitepress'
import { imageSize } from './plugins/image-size'

const hostname = 'https://localkit.io'
const description = 'Localkit is a free, open-source server for PETKIT feeders, litter boxes and fountains: local control, Home Assistant via MQTT, camera live view. No cloud.'
const repository = 'https://github.com/dwyschka/localkit'
const license = 'https://www.gnu.org/licenses/agpl-3.0.html'

// Site-wide entities: who publishes the site and what the site is. Every
// page's own structured data points at these by @id.
const organization = {
  '@type': 'Organization',
  '@id': `${hostname}/#organization`,
  name: 'Localkit',
  url: `${hostname}/`,
  logo: `${hostname}/logo.svg`,
  email: 'support@localkit.io',
  founder: { '@id': `${hostname}/#maintainer` },
  sameAs: [
    repository,
    'https://github.com/dwyschka/localkit-broker',
    'https://github.com/dwyschka/localkit-docs',
  ],
}
const maintainer = {
  '@type': 'Person',
  '@id': `${hostname}/#maintainer`,
  name: 'Daniel Wyschka',
  url: 'https://github.com/dwyschka',
}
const website = {
  '@type': 'WebSite',
  '@id': `${hostname}/#website`,
  name: 'Localkit',
  alternateName: 'Localkit for PETKIT',
  url: `${hostname}/`,
  inLanguage: 'en',
  publisher: { '@id': `${hostname}/#organization` },
}
const software = {
  '@type': 'SoftwareApplication',
  '@id': `${hostname}/#software`,
  name: 'Localkit',
  description,
  url: `${hostname}/`,
  image: `${hostname}/og-image.png`,
  applicationCategory: 'HomeApplication',
  operatingSystem: 'Docker',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  license,
  isBasedOn: { '@id': `${hostname}/#source` },
  publisher: { '@id': `${hostname}/#organization` },
}
const source = {
  '@type': 'SoftwareSourceCode',
  '@id': `${hostname}/#source`,
  name: 'Localkit source code',
  codeRepository: repository,
  license,
  programmingLanguage: 'PHP',
  targetProduct: { '@id': `${hostname}/#software` },
}

// The level above a page in the breadcrumb trail, by its folder.
const parents: Record<string, { name: string, path: string }> = {
  devices: { name: 'Supported Devices', path: 'supported-devices' },
  'bluetooth-devices': { name: 'Bluetooth Devices', path: 'bluetooth-devices/overview' },
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: "localkit",

  markdown: {
    config(md) {
      imageSize(md, path.resolve(__dirname, '../localkit'))
    },
  },
  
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
    ['link', { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' }],
  ],

  // Per page: the address search engines should index, the title and
  // description link previews show, and the structured data.
  transformPageData(pageData) {
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const url = `${hostname}/${path}`
    const home = pageData.frontmatter.layout === 'home'
    const title = home || pageData.frontmatter.titleTemplate === false ? pageData.title : `${pageData.title} | Localkit`
    const text = pageData.description || description
    const modified = pageData.lastUpdated ? new Date(pageData.lastUpdated).toISOString() : undefined

    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: text }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: text }],
    )

    const crumbs = [{ name: 'Home', item: `${hostname}/` }]
    const parent = parents[path.split('/')[0]]
    if (parent && parent.path !== path) {
      crumbs.push({ name: parent.name, item: `${hostname}/${parent.path}` })
    }
    if (!home) crumbs.push({ name: pageData.title, item: url })

    const page: Record<string, unknown> = {
      '@type': home ? 'WebPage' : 'TechArticle',
      '@id': `${url}#webpage`,
      url,
      name: title,
      ...(home ? {} : { headline: pageData.title }),
      description: text,
      inLanguage: 'en',
      isPartOf: { '@id': `${hostname}/#website` },
      ...(home ? { about: { '@id': `${hostname}/#software` } } : {
        about: { '@id': `${hostname}/#software` },
        author: { '@id': `${hostname}/#maintainer` },
        publisher: { '@id': `${hostname}/#organization` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      }),
      ...(modified ? { dateModified: modified } : {}),
    }

    // Google does not follow @id across pages, so every page carries the
    // software it is about: in full on the homepage, as a short stub elsewhere.
    const graph: unknown[] = [organization, maintainer, website, page]
    if (home) graph.push(software, source)
    else graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${hostname}/#software`,
      name: 'Localkit',
      url: `${hostname}/`,
      applicationCategory: 'HomeApplication',
      operatingSystem: 'Docker',
      license,
    }, {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
    })

    pageData.frontmatter.head.push(['script', { type: 'application/ld+json' }, JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    })])
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: { src: '/logo.svg', width: 24, height: 24, alt: '' },
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Get Started', link: '/overview/quick-start' },
      { text: 'Devices', link: '/supported-devices' },
      { text: 'Compare', link: '/compare' },
    ],

    sidebar: [
      {
        text: 'Localkit',
        items: [
          { text: 'Quick Start', link: '/overview/quick-start' },
          { text: 'Requirements', link: '/overview/requirements' },
          { text: 'Installation', link: '/overview/installation' },
          { text: 'DNS', link: '/overview/dns' },
          { text: 'Web UI', link: '/overview/web-ui' },
          { text: 'Configuration', link: '/overview/configuration' },
          { text: 'Bluetooth Provisioning', link: '/overview/provisioning' },
          { text: 'Media & Object Storage', link: '/overview/media' },
          { text: 'Activity Log', link: '/overview/activity-log' },
          { text: 'FAQ', link: '/overview/faq' },
          { text: 'Localkit Compared', link: '/compare' },
          { text: 'Screenshot', link: '/overview/screenshot' },
          { text: 'Changelog', link: '/overview/changelog' },
          { text: 'Credits', link: '/overview/credits' },
          { text: 'About Localkit', link: '/about' },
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
              { text: 'PETKIT Pura Max', link: '/devices/pura-max' },
              { text: 'PETKIT Purobot Crystal', link: '/devices/purobot-crystal' },
              { text: 'PETKIT Purobot Max (Beta)', link: '/devices/purobot-max' },
              { text: 'PETKIT Purobot Ultra (Beta)', link: '/devices/purobot-ultra' },
            ]
          },
          {
            text: 'Feeder',
            items: [
              { text: 'PETKIT Fresh Element 3 (Beta)', link: '/devices/fresh-element-3' },
              { text: 'PETKIT Fresh Element Solo', link: '/devices/fresh-element-solo' },
              { text: 'PETKIT Yumshare Dual (Gen 2)', link: '/devices/yumshare-dual2' },
              { text: 'PETKIT Yumshare Solo (Gen 1)', link: '/devices/yumshare-solo' },
              { text: 'PETKIT Yumshare Solo (Gen 2)', link: '/devices/yumshare-solo2' },
            ]
          },
          {
            text: 'Water Fountain',
            items: [
              { text: 'PETKIT Eversweet Ultra', link: '/devices/eversweet-ultra' },
            ]
          },
        ]
      },
      {
        text: 'Bluetooth Devices',
        items: [
          { text: 'Overview', link: '/bluetooth-devices/overview' },
          { text: 'PETKIT W5 (Water Fountain)', link: '/bluetooth-devices/w5' },
          { text: 'PETKIT K3 (Odor Spray)', link: '/bluetooth-devices/k3' },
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
      { icon: 'github', link: 'https://github.com/dwyschka/localkit', ariaLabel: 'Localkit on GitHub' },
      { icon: 'discord', link: 'https://discord.gg/pprJVBsESd', ariaLabel: 'Localkit on Discord' },
    ]
  }
})
