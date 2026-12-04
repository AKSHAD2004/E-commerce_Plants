// Real images from public/images/
export const categories = [
  { slug: 'indoor', name: 'Indoor Plants', kind: 'leafy', bg: '#e3efdc', pot: '#c9784f', image: '/images/categories/cat-indoor.jpg' },
  { slug: 'succulents', name: 'Succulents', kind: 'succulent', bg: '#efe9d6', pot: '#7c8f7a', image: '/images/categories/cat-succulents.jpg' },
  { slug: 'air-purifying', name: 'Air Purifying', kind: 'snake', bg: '#dcebe6', pot: '#e8e1d2', image: '/images/categories/cat-air-purifying.jpg' },
  { slug: 'flowering', name: 'Flowering', kind: 'flower', bg: '#f6e1e4', pot: '#b86a5a', image: '/images/categories/cat-flowering.jpg' },
  { slug: 'herbs', name: 'Herbs & Edibles', kind: 'herb', bg: '#e8efd0', pot: '#3d4a3a', image: '/images/categories/cat-herbs.jpg' },
  { slug: 'planters', name: 'Planters & Pots', kind: 'pot', bg: '#f1e4d3', pot: '#c9784f', image: '/images/categories/cat-planters.jpg' },
]

const c = (slug) => categories.find((x) => x.slug === slug)

const make = (id, name, category, price, mrp, rating, reviews, light, care, desc, extra = {}) => ({
  id,
  name,
  category,
  price,
  mrp,
  rating,
  reviews,
  light,
  care,
  desc,
  kind: c(category).kind,
  bg: c(category).bg,
  pot: c(category).pot,
  ...extra,
})

export const products = [
  make(1, 'Money Plant Golden', 'indoor', 299, 399, 4.8, 412, 'Low to bright indirect', 'Easy', 'A classic, forgiving climber that thrives in water or soil. Perfect for shelves, desks and sunny corners.', { tag: 'Bestseller', image: '/images/products/p1-money-plant.jpg' }),
  make(2, 'Monstera Deliciosa', 'indoor', 649, 849, 4.7, 258, 'Bright indirect', 'Moderate', 'Statement split leaves that bring instant jungle energy to any living room.', { tag: 'Trending', kind: 'monstera', image: '/images/products/p2-monstera.jpg' }),
  make(3, 'Rubber Plant Burgundy', 'indoor', 549, 699, 4.6, 134, 'Bright indirect', 'Easy', 'Glossy deep-burgundy leaves with a sculptural upright habit.', { kind: 'rubber', image: '/images/products/p3-rubber-plant.jpg' }),
  make(4, 'Areca Palm', 'indoor', 799, 999, 4.5, 97, 'Bright indirect', 'Moderate', 'Feathery arching fronds create a soft, tropical corner.', { kind: 'palm', image: '/images/products/p4-areca-palm.jpg' }),
  make(5, 'Snake Plant Laurentii', 'air-purifying', 449, 599, 4.9, 603, 'Low to bright', 'Very easy', 'Almost unkillable. Releases oxygen at night, ideal for bedrooms.', { tag: 'Bestseller', image: '/images/products/p5-snake-plant.jpg' }),
  make(6, 'Peace Lily', 'air-purifying', 399, 499, 4.6, 221, 'Low to medium', 'Easy', 'Elegant white blooms and glossy leaves; a proven air-purifying favourite.', { kind: 'flower', image: '/images/products/p6-peace-lily.jpg' }),
  make(7, 'Spider Plant', 'air-purifying', 249, 329, 4.7, 189, 'Medium indirect', 'Very easy', 'Striped arching leaves with baby plantlets; great in hanging pots.', { kind: 'leafy', image: '/images/products/p7-spider-plant.jpg' }),
  make(8, 'ZZ Plant', 'air-purifying', 599, 749, 4.8, 340, 'Low to bright', 'Very easy', 'Shiny, waxy leaves that tolerate neglect and low light.', { kind: 'snake', tag: 'Low light', image: '/images/products/p8-zz-plant.jpg' }),
  make(9, 'Jade Plant', 'succulents', 279, 349, 4.7, 276, 'Bright light', 'Very easy', 'The friendship tree. Thick stems and plump leaves said to bring good luck.', { image: '/images/products/p9-jade-plant.jpg' }),
  make(10, 'Echeveria Rosette', 'succulents', 199, 269, 4.6, 154, 'Full sun', 'Easy', 'A perfect pastel rosette that looks like a living flower.', { tag: 'New', image: '/images/products/p10-echeveria.jpg' }),
  make(11, 'Aloe Vera', 'succulents', 229, 299, 4.8, 512, 'Bright light', 'Very easy', 'Soothing gel, striking spikes. Grows happily on a sunny sill.', { tag: 'Bestseller', kind: 'snake', image: '/images/products/p11-aloe-vera.jpg' }),
  make(12, 'Cactus Trio Set', 'succulents', 499, 649, 4.5, 88, 'Full sun', 'Very easy', 'Three mini cacti in ceramic pots, a ready-to-gift desk set.', { kind: 'cactus', image: '/images/products/p12-cactus-trio.jpg' }),
  make(13, 'Hibiscus Red', 'flowering', 349, 449, 4.5, 143, 'Full sun', 'Moderate', 'Big, bold blooms nearly all year round with a little sunshine.', { image: '/images/products/p13-hibiscus.jpg' }),
  make(14, 'Rose Miniature', 'flowering', 329, 429, 4.4, 119, 'Full sun', 'Moderate', 'Compact rose bush that keeps flowering on balconies and window ledges.', { image: '/images/products/p14-rose.jpg' }),
  make(15, 'Jasmine Mogra', 'flowering', 379, 479, 4.7, 201, 'Full sun', 'Moderate', 'Intensely fragrant white flowers that fill the evening air.', { tag: 'Fragrant', image: '/images/products/p15-jasmine.jpg' }),
  make(16, 'Orchid Phalaenopsis', 'flowering', 899, 1199, 4.6, 76, 'Bright indirect', 'Moderate', 'Long-lasting arching sprays of elegant blooms.', { tag: 'Gifting', image: '/images/products/p16-orchid.jpg' }),
  make(17, 'Tulsi Holy Basil', 'herbs', 149, 199, 4.9, 698, 'Full sun', 'Very easy', 'Sacred, aromatic and medicinal. A must-have for every home.', { tag: 'Bestseller', image: '/images/products/p17-tulsi.jpg' }),
  make(18, 'Mint Pudina', 'herbs', 129, 179, 4.6, 230, 'Medium to bright', 'Very easy', 'Fast-growing and refreshing. Snip leaves for chai and chutneys.', { image: '/images/products/p18-mint.jpg' }),
  make(19, 'Kitchen Herb Kit', 'herbs', 599, 799, 4.7, 164, 'Bright light', 'Easy', 'Basil, mint, coriander and oregano with pots, soil and seeds.', { kind: 'herb', tag: 'Kit', image: '/images/products/p19-kitchen-herb-kit.jpg' }),
  make(20, 'Lemongrass', 'herbs', 169, 229, 4.5, 92, 'Full sun', 'Easy', 'Zesty grass for teas, cooking and mosquito-repelling.', { image: '/images/products/p20-lemongrass.jpg' }),
  make(21, 'Terracotta Classic Pot', 'planters', 249, 329, 4.6, 310, '—', '—', 'Hand-finished clay planter with a drainage hole and saucer.', { tag: 'Eco', image: '/images/products/p21-terracotta-pot.jpg' }),
  make(22, 'Ceramic Matte Planter', 'planters', 449, 599, 4.7, 188, '—', '—', 'Soft matte glaze in a calming sage tone. Pairs well with any plant.', { pot: '#9cb59a', image: '/images/products/p22-ceramic-planter.jpg' }),
  make(23, 'Hanging Macramé Pot', 'planters', 399, 499, 4.5, 74, '—', '—', 'Cotton macramé hanger with a minimal white pot.', { pot: '#efe6d5', image: '/images/products/p23-hanging-macrame.jpg' }),
  make(24, 'Self-Watering Planter', 'planters', 549, 699, 4.6, 101, '—', '—', 'Built-in reservoir keeps roots happy for up to two weeks.', { pot: '#3d4a3a', image: '/images/products/p24-self-watering.jpg' }),
]

export const getProduct = (id) => products.find((p) => p.id === Number(id))
export const money = (n) => '₹' + n.toLocaleString('en-IN')
export const discount = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100)
