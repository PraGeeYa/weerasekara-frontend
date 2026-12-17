// Starter catalogue used only when the products collection is empty.
// Prices are sample values and products without a photo show a placeholder: update them from the Admin > Products page.
const CATALOG = [
    {
        name: 'Hollow Concrete Block', slug: 'hollow-block-4-inch', code: 'WC-HB-004',
        category: 'Concrete Blocks', size: '4 inch', price: 95, unit: 'block', minOrder: 50, stockQty: 4000,
        image: '/stone.jpeg', featured: true,
        description: 'Lightweight 4-inch hollow block for partition walls and boundary walls.',
        uses: ['Partition walls', 'Boundary walls', 'Garden walls'],
        specs: [{ label: 'Face size', value: '16 × 8 in' }, { label: 'Thickness', value: '4 in' }, { label: 'Approx. weight', value: '9 kg' }]
    },
    {
        name: 'Hollow Concrete Block', slug: 'hollow-block-6-inch', code: 'WC-HB-006',
        category: 'Concrete Blocks', size: '6 inch', price: 150, unit: 'block', minOrder: 50, stockQty: 6000,
        image: '/stone 2.jpeg', featured: true,
        description: 'Our best-selling 6-inch hollow block for load-bearing house walls.',
        uses: ['House walls', 'Load-bearing walls', 'Boundary walls'],
        specs: [{ label: 'Face size', value: '16 × 8 in' }, { label: 'Thickness', value: '6 in' }, { label: 'Approx. weight', value: '13 kg' }]
    },
    {
        name: 'Solid Concrete Block', slug: 'solid-block-6-inch', code: 'WC-SB-006',
        category: 'Concrete Blocks', size: '6 inch', price: 185, unit: 'block', minOrder: 50, stockQty: 2500,
        image: '/stone.jpeg',
        description: 'Dense solid block for foundations, retaining walls and heavy-duty structures.',
        uses: ['Foundations', 'Retaining walls', 'Heavy structures'],
        specs: [{ label: 'Face size', value: '16 × 8 in' }, { label: 'Thickness', value: '6 in' }, { label: 'Approx. weight', value: '18 kg' }]
    },
    {
        name: 'Interlocking Paving Block', slug: 'paving-block-60mm', code: 'WC-PV-060',
        category: 'Interlocking Blocks', size: '60 mm', price: 75, unit: 'block', minOrder: 100, stockQty: 8000,
        image: '', featured: true,
        description: 'Interlocking paving block for driveways, footpaths and courtyards.',
        uses: ['Driveways', 'Footpaths', 'Courtyards'],
        specs: [{ label: 'Thickness', value: '60 mm' }, { label: 'Blocks per sq. ft.', value: '≈ 4.5' }]
    },
    {
        name: 'Concrete Well Ring', slug: 'well-ring-3ft', code: 'WC-WR-036',
        category: 'Concrete Rings', size: '3 ft diameter', price: 4500, unit: 'ring', minOrder: 1, stockQty: 60,
        image: '', featured: true,
        description: 'Reinforced concrete ring for wells, soakage pits and septic tanks.',
        uses: ['Wells', 'Soakage pits', 'Septic tanks'],
        specs: [{ label: 'Inner diameter', value: '3 ft' }, { label: 'Height', value: '1 ft' }]
    },
    {
        name: 'Concrete Drainage Pipe', slug: 'drainage-pipe-12-inch', code: 'WC-DP-012',
        category: 'Concrete Pipes', size: '12 inch', price: 6500, unit: 'pipe', minOrder: 1, stockQty: 30,
        image: '',
        description: 'Precast concrete pipe for culverts and roadside drainage.',
        uses: ['Culverts', 'Road drainage', 'Storm water'],
        specs: [{ label: 'Inner diameter', value: '12 in' }, { label: 'Length', value: '4 ft' }]
    },
    {
        name: 'Concrete Fence Post', slug: 'fence-post-7ft', code: 'WC-FP-007',
        category: 'Concrete Posts', size: '7 ft', price: 1200, unit: 'post', minOrder: 10, stockQty: 400,
        image: '', featured: true,
        description: 'Reinforced fence post for boundary and security fencing.',
        uses: ['Boundary fencing', 'Estate fencing', 'Security fencing'],
        specs: [{ label: 'Length', value: '7 ft' }, { label: 'Section', value: '4 × 4 in' }]
    },
    {
        name: 'Precast Slab / Cover', slug: 'precast-slab-2x2', code: 'WC-PS-022',
        category: 'Precast Products', size: '2 × 2 ft', price: 1800, unit: 'slab', minOrder: 1, stockQty: 120,
        image: '',
        description: 'Precast concrete slab for drain covers, manholes and walkways.',
        uses: ['Drain covers', 'Manhole covers', 'Walkways'],
        specs: [{ label: 'Size', value: '2 × 2 ft' }, { label: 'Thickness', value: '3 in' }]
    }
];

export default CATALOG.map((p) => ({ ...p, _id: p.slug, inStock: true }));
