import {readFile, writeFile} from 'node:fs/promises';
import {renderSite} from '../components/site.js';
import {BUSINESS, GOOGLE, products} from '../data/site.js';
import {writeIcons} from './icons.mjs';
const origin = 'https://www.alifgalleria.com';
const schema = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  '@id': `${origin}/#business`,
  name: BUSINESS.name,
  url: `${origin}/`,
  description: 'Steel doors, wooden doors, UPVC windows, architectural panels and fabrication at Mattur Main Road, Urgadur Circle, Shivamogga, Karnataka.',
  image: `${origin}/assets/images/brand/hero-poster.jpg`,
  logo: `${origin}/icon-512.png`,
  telephone: `+${BUSINESS.primary}`,
  contactPoint: [BUSINESS.primary, BUSINESS.secondary].map(number => ({
    '@type': 'ContactPoint', telephone: `+${number}`, contactType: 'sales'
  })),
  address: {
    '@type': 'PostalAddress', streetAddress: 'Mattur Main Road, Urgadur Circle',
    addressLocality: 'Shivamogga', addressRegion: 'Karnataka', postalCode: '577205', addressCountry: 'IN'
  },
  geo: {'@type': 'GeoCoordinates', latitude: 13.910869, longitude: 75.578156},
  areaServed: {'@type':'City', name:'Shivamogga'},
  mainEntityOfPage: `${origin}/`,
  hasMap: GOOGLE.mapsUrl,
  sameAs: [GOOGLE.mapsUrl],
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    opens: '10:00', closes: '20:00'
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Doors, windows, panels and fabrication',
    itemListElement: products.map(product => ({'@type': 'OfferCatalog', name: product.title}))
  }
};
const template = await readFile(new URL('./index.template.html', import.meta.url), 'utf8');
const html = template.replace('{{SITE_CONTENT}}', renderSite())
  .replace('{{STRUCTURED_DATA}}', JSON.stringify(schema).replaceAll('<', '\\u003c'));
await writeFile(new URL('../index.html', import.meta.url), html);
await writeIcons();
console.log('Generated index.html with static content and business structured data.');
