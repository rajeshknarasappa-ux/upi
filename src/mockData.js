export const MOCK_CONTACTS = [
  {
    id: 'ramesh',
    name: 'Ramesh',
    handle: 'ramesh@demo',
    phone: '+91 98765 43210',
    type: 'person',
    avatarBg: '#22c55e',
    avatarText: '#ffffff',
    initials: 'R',
    description: 'Farmer / Brother'
  },
  {
    id: 'sita',
    name: 'Sita',
    handle: 'sita@demo',
    phone: '+91 98765 43211',
    type: 'person',
    avatarBg: '#06b6d4',
    avatarText: '#ffffff',
    initials: 'S',
    description: 'Neighbor'
  },
  {
    id: 'prakash',
    name: 'Prakash',
    handle: 'prakash@demo',
    phone: '+91 98765 43212',
    type: 'person',
    avatarBg: '#3b82f6',
    avatarText: '#ffffff',
    initials: 'P',
    description: 'Electrician'
  },
  {
    id: 'lakshmi',
    name: 'Lakshmi',
    handle: 'lakshmi@demo',
    phone: '+91 98765 43213',
    type: 'person',
    avatarBg: '#ec4899',
    avatarText: '#ffffff',
    initials: 'L',
    description: 'Tailor'
  },
  {
    id: 'milkshop',
    name: 'Milk Shop',
    handle: 'milkshop@demo',
    phone: '+91 98765 43214',
    type: 'shop',
    avatarBg: '#f59e0b',
    avatarText: '#ffffff',
    initials: 'MS',
    description: 'Dairy & Fresh Milk'
  },
  {
    id: 'kirana',
    name: 'Kirana Store',
    handle: 'kirana@demo',
    phone: '+91 98765 43215',
    type: 'shop',
    avatarBg: '#8b5cf6',
    avatarText: '#ffffff',
    initials: 'KS',
    description: 'Grocery & Supplies'
  }
];

export const INITIAL_PROFILE = {
  name: 'Demo User',
  upiId: 'demo.user@sahajupi',
  phone: '+91 98765 00000',
  village: 'Rampur'
};

export const INITIAL_SETTINGS = {
  demoBalance: 5000,
  soundEnabled: true,
  demoPinEnabled: false,
  demoPin: '1234'
};

export const AVATAR_COLORS = [
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#ec4899',
  '#f59e0b',
  '#8b5cf6',
  '#14b8a6',
  '#ef4444'
];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    refId: 'SHJ849201734',
    contactId: 'kirana',
    contactName: 'Kirana Store',
    contactHandle: 'kirana@demo',
    amount: 350,
    type: 'SENT',
    date: 'Today, 09:15 AM',
    status: 'SUCCESS',
    note: 'Monthly Ration'
  },
  {
    id: 'tx-2',
    refId: 'SHJ738192045',
    contactId: 'ramesh',
    contactName: 'Ramesh',
    contactHandle: 'ramesh@demo',
    amount: 1200,
    type: 'RECEIVED',
    date: 'Yesterday, 04:30 PM',
    status: 'SUCCESS',
    note: 'Crop share'
  },
  {
    id: 'tx-3',
    refId: 'SHJ629104821',
    contactId: 'milkshop',
    contactName: 'Milk Shop',
    contactHandle: 'milkshop@demo',
    amount: 180,
    type: 'SENT',
    date: '17 Sep 2026',
    status: 'SUCCESS',
    note: 'Weekly Milk'
  },
  {
    id: 'tx-4',
    refId: 'SHJ510293847',
    contactId: 'sita',
    contactName: 'Sita',
    contactHandle: 'sita@demo',
    amount: 500,
    type: 'RECEIVED',
    date: '15 Sep 2026',
    status: 'SUCCESS',
    note: 'Returned loan'
  }
];
