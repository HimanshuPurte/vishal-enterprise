import wpcPanel from '../image/wpc-panel.webp'
import soffitPanel from '../image/soffit-panel.webp'
import stonePanel from '../image/stone-panel.webp'
import steelRoofing from '../image/stone-coated-steel-roofing.webp'
import polygranite from '../image/polygranite.webp'
import pvc from '../image/pvc.webp'
import flooring from '../image/floor.webp'
import decorMarble from '../image/image1.webp'
import decorOak from '../image/image2.webp'
import decorCharcoal from '../image/image3.webp'

import heroLiving from '../image/hero/hero4.webp'
import heroKitchen from '../image/hero/pexels-the-ghazi-2152398165-33314763.webp'
import heroPanelling from '../image/hero/pexels-ranamatloob567-35189707.webp'
import heroDining from '../image/hero/hero3.webp'

// ---- home hero slideshow ----------------------------------------------------
export const heroPhotos = [
  { src: heroLiving, alt: 'Living room with black marble feature wall and wood door panels' },
  { src: heroKitchen, alt: 'Warm wood kitchen with stone island' },
  { src: heroPanelling, alt: 'Charcoal and walnut wall panelling with pendant light' },
  { src: heroDining, alt: 'Dining nook with fluted wood partition' },
]

// ---- scroll showcase ---------------------------------------------------------
// Products in pairs: [left, right]. Pair k sits in the top slots at state k.
export type ShowcaseItem = { img: string; tag: string; name: [string, string] }

export const showcase: ShowcaseItem[] = [
  { img: wpcPanel, tag: 'WPC Panels', name: ['WPC Exterior Panel', 'Weather-resistant cladding'] },
  { img: soffitPanel, tag: 'Soffit Panel', name: ['ARKCEIL Soffit Panel', 'Ventilated eaves'] },
  { img: stonePanel, tag: 'Stone Panel', name: ['Stone Panel', 'Lightweight stone finish'] },
  { img: steelRoofing, tag: 'Roofing', name: ['Stone Coated Steel', 'Roofing sheets'] },
  { img: polygranite, tag: 'Polygranite', name: ['Polygranite Sheet', 'Luxury collection'] },
  { img: pvc, tag: 'PVC Partition', name: ['PVC Partition', 'Wood-finish panels'] },
  { img: decorMarble, tag: 'Decorative Panels', name: ['Estella Decor', 'Decorative panels'] },
  { img: flooring, tag: 'Flooring', name: ['SPC & Herringbone', 'Flooring'] },
]

/** The showcase card that grows into the detail view. */
export const FEATURED = 6
/** Catalogue id the detail view's "Add to enquiry list" adds. */
export const FEATURED_ID = 'dec'

// The three Estella Decor looks the detail view steps through
export const colours = [
  { label: 'Marble', hero: decorMarble, name: 'Estella Decor - Marble' },
  { label: 'Oak flute', hero: decorOak, name: 'Estella Decor - Oak flute' },
  { label: 'Charcoal flute', hero: decorCharcoal, name: 'Estella Decor - Charcoal flute' },
]

// ---- catalogue ---------------------------------------------------------------
// To add a product, copy one entry and change it.
const CATALOGUE_BASE = 'https://pub-9bd40650e53a466d8ed4409c60275882.r2.dev/vishal-enterprise-catlogue/'
export const catalogueUrl = (file: string) => CATALOGUE_BASE + encodeURIComponent(file)

export type CatalogueProduct = {
  id: string
  cat: string
  name: string
  img: string
  more?: string[]
  desc: string
  /** [label, pdf filename] */
  docs: [string, string][]
}

export const catalogue: CatalogueProduct[] = [
  {
    id: 'wpc',
    cat: 'Wall panels',
    name: 'WPC Panels',
    img: wpcPanel,
    desc: 'Weather-resistant wood-plastic composite panels built for exterior cladding and facades, plus fluted panels for interiors.',
    docs: [
      ['WPC Exterior Panel', 'A4 Size WPC Exterior-1.pdf'],
      ['WPC Interior Fluted Panel', 'WPC Interior Fluted Panel.pdf'],
    ],
  },
  {
    id: 'stone',
    cat: 'Wall panels',
    name: 'Stone Panel',
    img: stonePanel,
    desc: 'Lightweight decorative stone-finish panels for striking interior and exterior walls.',
    docs: [['Stone Panel Catalogue', 'Stone Panel Catalog.pdf']],
  },
  {
    id: 'poly',
    cat: 'Wall panels',
    name: 'Polygranite Panels',
    img: polygranite,
    desc: 'The luxury polygranite collection: marble-look sheets for walls and feature surfaces.',
    docs: [['Polygranite Sheet', '1. Polygranite Sheet.pdf']],
  },
  {
    id: 'dec',
    cat: 'Wall panels',
    name: 'Decorative Panels',
    img: decorMarble,
    more: [decorOak, decorCharcoal],
    desc: 'Estella Decor wall panels in marble, fluted wood and glitter finishes, for TV walls and feature walls.',
    docs: [
      ['Estella Decor Crystal Series', 'Estella Decor Crystal Series.pdf'],
      ['Estella Decor Pixie Collection', 'Estella Decor Pixie Collection.pdf'],
      ['Estella Decor Goldfinch Collection', 'Estella decor Goldfinch Collection(1).pdf'],
      ['Glitter Pattern', 'Glitter Pattern.pdf'],
    ],
  },
  {
    id: 'pvc',
    cat: 'Wall panels',
    name: 'PVC Partition',
    img: pvc,
    desc: 'Wood-finish PVC panels for partitions.',
    docs: [['PVC Partition', 'PVC Partition.pdf']],
  },
  {
    id: 'soffit',
    cat: 'Ceiling & roofing',
    name: 'Soffit Panel',
    img: soffitPanel,
    desc: 'Ventilated soffit panels that protect eaves while keeping air flowing freely.',
    docs: [['ARKCEIL Soffit Panel', 'ARKCEIL_SOFFIT.pdf']],
  },
  {
    id: 'roof',
    cat: 'Ceiling & roofing',
    name: 'Stone Coated Steel Roofing',
    img: steelRoofing,
    desc: 'Durable stone-coated steel roofing sheets that pair strength with style.',
    docs: [['Stone Coated Steel Roofing', 'stone coated steel Roofing-1.pdf']],
  },
  {
    id: 'floor',
    cat: 'Flooring',
    name: 'Flooring',
    img: flooring,
    desc: 'GP, SPC and herringbone flooring.',
    docs: [
      ['GP Flooring Brochure', 'GP_FlooringBrochure.pdf'],
      ['SPC Flooring Catalogue', 'SPC Flooring Catalog.pdf'],
      ['Stunning Herringbone Flooring', 'ST - STUNNING Herringbone Flooring.pdf'],
    ],
  },
]
