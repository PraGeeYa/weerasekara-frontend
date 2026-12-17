import { BrickWall, CircleDot, Cylinder, Fence, Grid3x3, SquareStack, Sprout, Wrench } from 'lucide-react';

// Business details shown across the website. Edit here to update every page.
export const SITE = {
  name: 'Weerasekara Concrete Work',
  slogan: 'Built Strong. Built to Last.',
  since: 2015,
  address: '765, Kubukoya, Hadungamuwa, Matale, Hettipola 21536',
  area: 'Hadungamuwa, Matale',
  hours: 'Mon – Sun: 7.00 am – 6.00 pm',
  mapsLink: 'https://maps.app.goo.gl/UQjKsNwyYRRg1WnX9',
  mapEmbed: 'https://maps.google.com/maps?q=Hettipola,Matale&t=&z=14&ie=UTF8&iwloc=&output=embed',
  factoryPhone: '075 364 1229',
  factoryTel: '0753641229',
  email: 'prageeth.kweerasekara@gmail.com',
  whatsapp: '94711280013',
  contacts: [
    { name: 'W M J K Weerasekara', role: 'Founder / Owner', phone: '071 128 0013', whatsapp: '94711280013', photo: '/Image 01 owner.jpeg' },
    { name: 'W M P K Weerasekara', role: 'Co-Owner / Manager', phone: '076 718 4605', whatsapp: '94767184605', photo: '/PraGeeYa.jpeg' },
    { name: 'W M P S Weerasekara', role: 'Admin Management', phone: '076 858 2311', whatsapp: '94768582311', photo: '/238176.jpg' },
  ],
};

export const CATEGORIES = [
  { name: 'Concrete Blocks', icon: BrickWall, blurb: 'Hollow and solid blocks for walls and foundations.', image: '/stone.jpeg' },
  { name: 'Interlocking Blocks', icon: Grid3x3, blurb: 'Paving blocks for driveways and footpaths.' },
  { name: 'Concrete Rings', icon: CircleDot, blurb: 'Well rings, soakage pits and drainage rings.' },
  { name: 'Concrete Pipes', icon: Cylinder, blurb: 'Precast pipes for culverts and drainage.' },
  { name: 'Concrete Posts', icon: Fence, blurb: 'Fence posts and boundary posts.' },
  { name: 'Precast Products', icon: SquareStack, blurb: 'Slabs, covers and precast units.' },
  { name: 'Garden Products', icon: Sprout, blurb: 'Decorative concrete for gardens.' },
  { name: 'Custom Products', icon: Wrench, blurb: 'Made to your size and specification.' },
];

export const categoryIcon = (name) => CATEGORIES.find((c) => c.name === name)?.icon || BrickWall;

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Awaiting Payment',
  'Processing',
  'Ready for Dispatch',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const waLink = (number, text) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
