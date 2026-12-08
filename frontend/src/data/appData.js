// ── NAV LINKS ──────────────────────────────────────────────────────────────
export const NAV_LINKS = [
  { path: '/dashboard', icon: 'bi-grid-1x2-fill', label: 'Dashboard', section: 'Main' },
  { path: '/calendar', icon: 'bi-calendar3', label: 'Calendar', section: 'Main' },
  { path: '/bookings', icon: 'bi-journal-check', label: 'Event Bookings', section: 'Main', badge: '3' },
  { path: '/staff', icon: 'bi-person-gear', label: 'Staff & Accounts', section: 'Operations', roles: ['Admin', 'Manager', 'SuperAdmin'] },
  { path: '/bookings/new', icon: 'bi-plus-circle-fill', label: 'New Booking', section: 'Main', badge: 'NEW', badgeColor: '#c18d0a' },
  // { path: '/availability', icon: 'bi-clock-history',       label: 'Check Availability', section: 'Main' },
  { path: '/packages', icon: 'bi-gift-fill', label: 'Event Packages', section: 'Main' },
  { path: '/services', icon: 'bi-stars', label: 'Services', section: 'Operations' },
  { path: '/clients', icon: 'bi-people-fill', label: 'Clients', section: 'Operations' },
  // { path: '/crew',         icon: 'bi-person-workspace',    label: 'Crew & Staff',       section: 'Operations' },
  // { path: '/equipment',    icon: 'bi-tools',               label: 'Equipment',          section: 'Operations' },
  { path: '/invoices', icon: 'bi-receipt', label: 'Invoices', section: 'Finance' },
  { path: '/reports', icon: 'bi-bar-chart-line-fill', label: 'Revenue & Finance', section: 'Finance' },
  { path: '/recycle-bin', icon: 'bi-trash-fill', label: 'Recycle Bin', section: 'Account' },
]

export const PAGE_META = {
  '/dashboard': { title: 'Dashboard', },
  '/calendar': { title: 'Calendar', sub: 'View & manage your schedule' },
  '/bookings': { title: 'Event Bookings', sub: 'Manage all event bookings' },
  '/staff': { title: 'Staff & Accounts', sub: 'Create accounts and manage staff' },
  '/bookings/new': { title: 'New Booking', sub: 'Create a new event booking' },
  '/availability': { title: 'Check Availability', sub: 'Crew & equipment slot viewer' },
  '/packages': { title: 'Event Packages', sub: 'Wedding, Birthday, Corporate & more' },
  '/services': { title: 'Services', sub: 'Your service catalog' },
  '/clients': { title: 'Clients', sub: 'Client directory & profiles' },
  // '/crew':         { title: 'Crew & Staff',       sub: 'Manage your team' },
  '/equipment': { title: 'Equipment', sub: 'Tools & machinery tracker' },
  '/invoices': { title: 'Invoices', sub: 'Billing & payments' },
  '/reports': { title: 'Revenue & Finance', sub: 'Business & Financial insights' },
  '/recycle-bin': { title: 'Recycle Bin', sub: 'View & restore deleted records' },
}

// ── PACKAGES ───────────────────────────────────────────────────────────────
export const PACKAGES = [
  {
    id: 'blossom', cat: 'wedding', emoji: '💒', etype: 'Wedding',
    name: 'Blossom Bride', price: ' ₹20,000', color: '#b83a60',
    bg: 'linear-gradient(135deg,#fff0f5,#fce7ef)', featured: false,
    desc: 'A graceful garden setup for intimate ceremonies up to 80 guests.',
    features: ['Lawn mowing & edging (day before)', 'Floral arch installation', 'White petal aisle runner', 'String-light canopy setup', 'On-site crew (4 hrs)', 'Post-event cleanup'],
  },
  {
    id: 'royal', cat: 'wedding', emoji: '👰', etype: 'Wedding',
    name: 'Royal Garden', price: ' ₹4,00,000', color: '#a67c00',
    bg: 'linear-gradient(135deg,#fffbe6,#fff3c4)', featured: true,
    desc: 'Full luxury garden wedding for up to 200 guests with complete floral décor.',
    features: ['2-day lawn prep & fertilization', 'Grand floral arch + side arrangements', '360° fairy-light canopy', 'Aisle runner + rose petal scatter', 'Tent peg area preparation', 'Full-day crew (8 hrs)', 'Premium post-event cleanup', 'Complimentary re-mow next week'],
  },
  {
    id: 'party', cat: 'birthday', emoji: '🎂', etype: 'Birthday',
    name: 'Party Patch', price: ' ₹30,000', color: '#e65c00',
    bg: 'linear-gradient(135deg,#fff8f0,#ffe8cc)', featured: false,
    desc: 'Fun, colorful outdoor birthday setup - perfect for kids & adults alike.',
    features: ['Lawn mow + edge + fresh trim', 'Colorful balloon arch (doorway)', 'Outdoor game area prep', 'Seating area layout', 'Crew on site (3 hrs)', 'Basic cleanup'],
  },
  {
    id: 'celeb', cat: 'birthday', emoji: '🎉', etype: 'Birthday',
    name: 'Celebration Garden', price: ' ₹40,000', color: '#00695c',
    bg: 'linear-gradient(135deg,#e0f7f4,#b2ebe6)', featured: false,
    desc: 'A fully themed birthday lawn experience with décor, lighting, and more.',
    features: ['Full lawn prep (day before)', 'Themed balloon & flower décor', 'LED string lights setup', 'Activity zones layout', 'Photo backdrop garden area', 'Full-day crew (6 hrs)', 'Complete post-event cleanup'],
  },
  {
    id: 'exec', cat: 'corporate', emoji: '🏢', etype: 'Corporate',
    name: 'Executive Greens', price: ' ₹70,000', color: '#4527a0',
    bg: 'linear-gradient(135deg,#ede7f6,#d1c4e9)', featured: false,
    desc: 'Professional outdoor corporate event space - ideal for team days & launches.',
    features: ['2-day premium lawn preparation', 'Branded entrance banner area prep', 'Stage/podium area leveling', 'Seating zones marked & cleared', 'Outdoor lighting rig setup', 'Full-day crew (8 hrs)', 'Professional post-event restoration'],
  },
  {
    id: 'forever', cat: 'anniversary', emoji: '💝', etype: 'Anniversary',
    name: 'Forever Lawn', price: ' ₹50,000', color: '#ad1457',
    bg: 'linear-gradient(135deg,#fce4ec,#f8bbd0)', featured: false,
    desc: 'A romantic outdoor setting for milestone anniversaries - intimate & elegant.',
    features: ['Lawn mow, edge & weed removal', 'Rose petal pathway', 'Fairy-light canopy (small)', 'Floral centrepiece area setup', 'Crew on site (4 hrs)', 'Cleanup included'],
  },
  {
    id: 'cap', cat: 'graduation', emoji: '🎓', etype: 'Graduation',
    name: 'Cap & Garden', price: ' ₹10,000', color: '#2e7d32',
    bg: 'linear-gradient(135deg,#e8f5e9,#c8e6c9)', featured: false,
    desc: 'Celebrate your grad outdoors - a cheerful, fresh lawn setting for the big day.',
    features: ['Full lawn prep & edging', 'Photo spot garden styling', 'Festive arch (caps & confetti theme)', 'Seating layout (50 guests)', 'Crew (4 hrs) + cleanup'],
  },
  {
    id: 'homecoming', cat: 'reunion', emoji: '🎊', etype: 'Reunion',
    name: 'Homecoming Green', price: ' ₹15,000', color: '#1565c0',
    bg: 'linear-gradient(135deg,#e3f2fd,#bbdefb)', featured: false,
    desc: 'Perfect for family or class reunions - spacious, well-kept lawn for big groups.',
    features: ['Large area mow + aeration', 'Picnic zone layout + markings', 'BBQ & activity areas prep', 'Shaded seating nook setup', 'Full-day crew (7 hrs)', 'Complete cleanup'],
  },
]

// ── BOOKINGS ───────────────────────────────────────────────────────────────
export const BOOKINGS = [
  { id: '#1092', client: 'Ashish Sharma', email: 'sarmaashish11@email.com', pkg: 'Royal Garden', etype: 'Wedding', date: 'Mar 22, 2026', time: '9:00 AM', crew: 'Team Alpha', amount: '₹1,899', status: 'confirmed' },
  { id: '#1091', client: 'Asmita chaudhary', email: 'asmitac@email.com', pkg: 'Party Patch', etype: 'Birthday', date: 'Mar 20, 2026', time: '10:30 AM', crew: 'Team Beta', amount: '₹349', status: 'pending' },
  { id: '#1090', client: 'kayra Roy', email: '@royykayraemail.com', pkg: 'Aeration Svc', etype: 'Maintenance', date: 'Mar 21, 2026', time: '8:00 AM', crew: 'Team Alpha', amount: '₹195', status: 'confirmed' },
  { id: '#1089', client: 'parth Salunke', email: 'parth@email.com', pkg: 'Exec Greens', etype: 'Corporate', date: 'Mar 22, 2026', time: '2:00 PM', crew: 'Team Gamma', amount: '₹1,199', status: 'pending' },
  { id: '#1088', client: 'MR Sheikh', email: 'linda@email.com', pkg: 'Forever Lawn', etype: 'Anniversary', date: 'Mar 23, 2026', time: '11:00 AM', crew: 'Team Beta', amount: '₹599', status: 'confirmed' },
  { id: '#1087', client: 'David Kim', email: 'sheikh@email.com', pkg: 'Cap & Garden', etype: 'Graduation', date: 'Mar 15, 2026', time: '9:30 AM', crew: 'Team Alpha', amount: '₹449', status: 'completed' },
  { id: '#1086', client: 'Veed singhaniya', email: 'veed@email.com', pkg: 'Lawn Mowing', etype: 'Maintenance', date: 'Mar 14, 2026', time: '1:00 PM', crew: 'Team Gamma', amount: '₹85', status: 'completed' },
  { id: '#1085', client: 'virat kohli', email: 'kohlivirat@email.com', pkg: 'Blossom Bride', etype: 'Wedding', date: 'Mar 13, 2026', time: '3:00 PM', crew: 'Team Beta', amount: '₹799', status: 'cancelled' },
]

// ── CLIENTS ────────────────────────────────────────────────────────────────
export const CLIENTS = [
  { id: 'C001', name: 'Sarah khan', email: 'sarah@email.com', phone: '(555) 201-3344', address: '42 Oak St, Springfield', jobs: 14, revenue: '₹4,820', since: 'Jan 2024', status: 'active', tags: ['Wedding', 'Regular'] },
  { id: 'C002', name: 'lavesh tayde', email: 'taydelavesh@email.com', phone: '(555) 334-5678', address: '17 Maple Ave, Riverside', jobs: 9, revenue: '₹2,100', since: 'Mar 2024', status: 'active', tags: ['Birthday'] },
  { id: 'C003', name: 'chaitanya bhange', email: 'chaitanya@email.com', phone: '(555) 445-6789', address: '8 Birch Ln, Greenfield', jobs: 22, revenue: '₹7,340', since: 'Nov 2023', status: 'active', tags: ['Corporate', 'Regular'] },
  { id: 'C004', name: 'Aradhya akkie', email: 'aradhya@email.com', phone: '(555) 556-7890', address: '55 Pine Rd, Lakewood', jobs: 5, revenue: '₹890', since: 'Feb 2025', status: 'inactive', tags: [] },
  { id: 'C005', name: 'Ram charan', email: 'ramcharan@email.com', phone: '(555) 667-8901', address: '29 Elm St, Cloverdale', jobs: 17, revenue: '₹6,110', since: 'Aug 2023', status: 'active', tags: ['Anniversary', 'Regular'] },
  { id: 'C006', name: 'Anushkha sharma', email: 'anushkasharma@email.com', phone: '(555) 778-9012', address: '61 Cedar Ave, Westport', jobs: 8, revenue: '₹2,450', since: 'Apr 2024', status: 'active', tags: ['Graduation'] },
]

// ── CREW ───────────────────────────────────────────────────────────────────
export const CREW = [
  { id: 'E001', name: 'Radha shankar', role: 'Team Alpha Lead', team: 'Alpha', status: 'On Duty', jobs: 4, rating: 4.9, phone: '(555) 111-2222', email: 'mike@gkpro.com', joined: 'Jan 2022', initials: 'MA', gradient: '135deg,#2fb06a,#c18d0a' },
  { id: 'E002', name: 'Ashwariya raibachan', role: 'Team Beta Lead', team: 'Beta', status: 'On Duty', jobs: 3, rating: 4.8, phone: '(555) 222-3333', email: 'jake@gkpro.com', joined: 'Mar 2022', initials: 'JB', gradient: '135deg,#4338ca,#7c3aed' },
  { id: 'E003', name: 'Abir Roy', role: 'Team Gamma Lead', team: 'Gamma', status: 'Off Duty', jobs: 0, rating: 4.7, phone: '(555) 333-4444', email: 'chris@gkpro.com', joined: 'Jun 2022', initials: 'CL', gradient: '135deg,#e07b3a,#c18d0a' },
  { id: 'E004', name: 'Amy Patel', role: 'Senior Technician', team: 'Alpha', status: 'On Duty', jobs: 3, rating: 4.9, phone: '(555) 444-5555', email: 'amy@gkpro.com', joined: 'Sep 2022', initials: 'AP', gradient: '135deg,#b83a60,#e07b3a' },
  { id: 'E005', name: 'samantha s', role: 'Equipment Specialist', team: 'Beta', status: 'On Duty', jobs: 2, rating: 4.6, phone: '(555) 555-6666', email: 'ben@gkpro.com', joined: 'Dec 2022', initials: 'BT', gradient: '135deg,#0891b2,#0e7490' },
  { id: 'E006', name: 'Alia bhatt', role: 'Horticulturist', team: 'Gamma', status: 'Leave', jobs: 0, rating: 5.0, phone: '(555) 666-7777', email: 'lisa@gkpro.com', joined: 'Feb 2023', initials: 'LW', gradient: '135deg,#059669,#065f46' },
]

// ── EQUIPMENT ─────────────────────────────────────────────────────────────
export const EQUIPMENT = [
  { id: 'EQ001', name: 'Mower #1', type: 'Riding Mower', serial: 'RM-2201', lastService: 'Feb 12', nextService: 'May 12', status: 'operational', condition: 92 },
  { id: 'EQ002', name: 'Mower #2', type: 'Push Mower', serial: 'PM-1103', lastService: 'Mar 1', nextService: 'Jun 1', status: 'operational', condition: 88 },
  { id: 'EQ003', name: 'Mower #3', type: 'Zero Turn', serial: 'ZT-0052', lastService: 'Jan 5', nextService: 'Apr 5', status: 'due-service', condition: 65 },
  { id: 'EQ004', name: 'Aerator #1', type: 'Core Aerator', serial: 'CA-0331', lastService: 'Mar 8', nextService: 'Sep 8', status: 'operational', condition: 95 },
  { id: 'EQ005', name: 'Sprayer #1', type: 'Fert. Sprayer', serial: 'FS-9901', lastService: 'Feb 20', nextService: 'May 20', status: 'operational', condition: 80 },
  { id: 'EQ006', name: 'Edger #1', type: 'Lawn Edger', serial: 'LE-4401', lastService: 'Mar 10', nextService: 'Jun 10', status: 'out-of-service', condition: 20 },
  { id: 'EQ007', name: 'Blower #1', type: 'Leaf Blower', serial: 'LB-0011', lastService: 'Mar 5', nextService: 'Jun 5', status: 'operational', condition: 90 },
]

// ── INVOICES ──────────────────────────────────────────────────────────────
export const INVOICES = [
  { id: 'INV-1092', client: 'Sarah sheikh', pkg: 'Royal Garden Pkg', amount: '₹1,899', issued: 'Mar 18', due: 'Mar 25', status: 'unpaid' },
  { id: 'INV-1091', client: 'sarah Ali khan', pkg: 'Party Patch Pkg', amount: '₹349', issued: 'Mar 17', due: 'Mar 24', status: 'paid' },
  { id: 'INV-1090', client: 'vicky kaushak', pkg: 'Aeration Service', amount: '₹195', issued: 'Mar 16', due: 'Mar 23', status: 'paid' },
  { id: 'INV-1089', client: 'Tamanna bhatia', pkg: 'Executive Greens Pkg', amount: '₹1,199', issued: 'Mar 15', due: 'Mar 22', status: 'overdue' },
  { id: 'INV-1088', client: 'Aditi rao', pkg: 'Forever Lawn Pkg', amount: '₹599', issued: 'Mar 14', due: 'Mar 21', status: 'paid' },
  { id: 'INV-1087', client: 'Salim sheikh', pkg: 'Cap & Garden Pkg', amount: '₹449', issued: 'Mar 13', due: 'Mar 20', status: 'paid' },
  { id: 'INV-1086', client: 'Madhuri ji', pkg: 'Lawn Mowing', amount: '₹85', issued: 'Mar 12', due: 'Mar 19', status: 'paid' },
]

// ── CALENDAR EVENTS ────────────────────────────────────────────────────────
export const CAL_EVENTS = {
  4: [{ t: 'Mowing - Oak St', c: 'ev-green' }],
  7: [{ t: 'Fertilize - Maple', c: 'ev-amber' }],
  10: [{ t: 'Sprinkler Svc', c: 'ev-blue' }],
  12: [{ t: 'Aeration', c: 'ev-green' }, { t: 'Hedge Trim', c: 'ev-amber' }],
  14: [{ t: 'Team Meeting', c: 'ev-blue' }],
  18: [{ t: 'Mowing x3', c: 'ev-green' }, { t: 'Fertilize', c: 'ev-amber' }],
  19: [{ t: 'Aeration', c: 'ev-green' }],
  21: [{ t: 'Sprinkler', c: 'ev-blue' }],
  22: [{ t: 'Royal Garden - Wedding', c: 'ev-rose' }],
  24: [{ t: 'Leaf Removal', c: 'ev-amber' }],
  26: [{ t: 'Mowing', c: 'ev-green' }],
  28: [{ t: 'Weed Control', c: 'ev-green' }, { t: 'Billing Run', c: 'ev-blue' }],
  29: [{ t: 'Party Patch - Birthday', c: 'ev-amber' }],
  31: [
    { t: 'Mowing - 42 Oak St', bc: '#c9a227', c: 'ev-amber' },
    { t: 'Fertilization - 17 Maple', bc: '#c9a227', c: 'ev-amber' },
    { t: 'Sprinkler check - 29 Elm', bc: '#4338ca', c: 'ev-blue' }
  ],
}

// ── REVENUE DATA ───────────────────────────────────────────────────────────
export const MONTHLY_REVENUE = [
  { month: 'Sep', revenue: 18400, bookings: 82 },
  { month: 'Oct', revenue: 21800, bookings: 97 },
  { month: 'Nov', revenue: 19200, bookings: 88 },
  { month: 'Dec', revenue: 16500, bookings: 74 },
  { month: 'Jan', revenue: 22100, bookings: 101 },
  { month: 'Feb', revenue: 25300, bookings: 114 },
  { month: 'Mar', revenue: 29200, bookings: 142 },
]

export const SERVICE_REVENUE = [
  { name: 'Lawn Mowing', value: 8230 },
  { name: 'Event Pkgs', value: 7600 },
  { name: 'Fertilization', value: 5400 },
  { name: 'Aeration', value: 4875 },
  { name: 'Hedge Trim', value: 3100 },
]