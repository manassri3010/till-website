/**
 * Sample menu for the interactive kiosk demo. "Corner Café" is a made-up venue and every
 * price is an example, labelled as such on screen.
 *
 * Prices are whole cents to avoid rounding errors.
 */

export type KioskIcon =
  'burger' | 'veggie-burger' | 'wrap' | 'salad' | 'fries' | 'rings' | 'hot-drink' | 'cold-drink';

export interface KioskOption {
  id: string;
  label: string;
  /** Extra cost in cents. */
  price: number;
}

export interface KioskItem {
  id: string;
  name: string;
  price: number;
  icon: KioskIcon;
  /** Pick exactly one; the first is the default. */
  choice?: { label: string; options: KioskOption[] };
  /** Pick any. */
  extras?: KioskOption[];
}

export interface KioskCategory {
  id: string;
  label: string;
  items: KioskItem[];
}

export const kioskVenue = 'Corner Café';

const meal = {
  label: 'Make it a meal',
  options: [
    { id: 'single', label: 'On its own', price: 0 },
    { id: 'meal', label: 'With fries', price: 300 },
  ],
};

const size = (large: number) => ({
  label: 'Size',
  options: [
    { id: 'regular', label: 'Regular', price: 0 },
    { id: 'large', label: 'Large', price: large },
  ],
});

export const kioskMenu: KioskCategory[] = [
  {
    id: 'mains',
    label: 'Mains',
    items: [
      {
        id: 'classic-burger',
        name: 'Classic burger',
        price: 1250,
        icon: 'burger',
        choice: meal,
        extras: [{ id: 'cheese', label: 'Extra cheese', price: 100 }],
      },
      {
        id: 'veggie-burger',
        name: 'Veggie burger',
        price: 1150,
        icon: 'veggie-burger',
        choice: meal,
        extras: [{ id: 'cheese', label: 'Extra cheese', price: 100 }],
      },
      { id: 'chicken-wrap', name: 'Chicken wrap', price: 1000, icon: 'wrap', choice: meal },
      {
        id: 'garden-salad',
        name: 'Garden salad',
        price: 900,
        icon: 'salad',
        extras: [{ id: 'avocado', label: 'Add avocado', price: 200 }],
      },
    ],
  },
  {
    id: 'sides',
    label: 'Sides',
    items: [
      { id: 'fries', name: 'Fries', price: 400, icon: 'fries', choice: size(150) },
      { id: 'onion-rings', name: 'Onion rings', price: 450, icon: 'rings', choice: size(150) },
      { id: 'side-salad', name: 'Side salad', price: 350, icon: 'salad' },
    ],
  },
  {
    id: 'drinks',
    label: 'Drinks',
    items: [
      {
        id: 'latte',
        name: 'Latte',
        price: 450,
        icon: 'hot-drink',
        choice: size(75),
        extras: [{ id: 'shot', label: 'Extra shot', price: 75 }],
      },
      { id: 'iced-tea', name: 'Iced tea', price: 350, icon: 'cold-drink', choice: size(75) },
      { id: 'lemonade', name: 'Lemonade', price: 375, icon: 'cold-drink', choice: size(75) },
    ],
  },
];

/** Tip presets shown on the tip screen, as percentages. */
export const kioskTipPresets = [15, 18, 20];
