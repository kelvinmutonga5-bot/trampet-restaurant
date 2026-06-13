export const mockOrders = [
  {
    id: "TRP10041",
    customer: "Grace Wambui",
    phone: "0712345678",
    address: "Westlands, Nairobi — Sarit Centre, 2nd floor",
    items: [
      { name: "Nyama Choma (500g)", price: 650, qty: 1 },
      { name: "Ugali & Sukuma Wiki", price: 180, qty: 1 },
      { name: "Fresh Passion Juice", price: 120, qty: 2 },
    ],
    total: 1070,
    deliveryFee: 80,
    payment: "M-Pesa",
    status: "preparing",
    placedAt: "12:34",
    eta: "25–35 min"
  },
  {
    id: "TRP10040",
    customer: "Samuel Kipchoge",
    phone: "0723456789",
    address: "Karen, Nairobi — Karen Shopping Centre",
    items: [
      { name: "Pilau Rice", price: 280, qty: 2 },
      { name: "Mutura (Kenyan Sausage)", price: 150, qty: 3 },
    ],
    total: 1010,
    deliveryFee: 80,
    payment: "Cash",
    status: "pending",
    placedAt: "12:41",
    eta: "30–40 min"
  },
  {
    id: "TRP10039",
    customer: "Amina Hassan",
    phone: "0734567890",
    address: "Kilimani, Nairobi — Yaya Centre",
    items: [
      { name: "Githeri Special", price: 220, qty: 1 },
      { name: "Mandazi (3 pcs)", price: 80, qty: 2 },
      { name: "Chai Masala", price: 60, qty: 2 },
    ],
    total: 500,
    deliveryFee: 80,
    payment: "M-Pesa",
    status: "ready",
    placedAt: "12:18",
    eta: "10–15 min"
  },
  {
    id: "TRP10038",
    customer: "Brian Omondi",
    phone: "0745678901",
    address: "Lavington, Nairobi — Lavington Mall",
    items: [
      { name: "Nyama Choma (500g)", price: 650, qty: 2 },
      { name: "Fresh Passion Juice", price: 120, qty: 2 },
    ],
    total: 1540,
    deliveryFee: 80,
    payment: "M-Pesa",
    status: "delivered",
    placedAt: "11:55",
    eta: "Delivered"
  },
  {
    id: "TRP10037",
    customer: "Mercy Njeri",
    phone: "0756789012",
    address: "Parklands, Nairobi — Westgate Mall",
    items: [
      { name: "Ugali & Sukuma Wiki", price: 180, qty: 3 },
      { name: "Chai Masala", price: 60, qty: 3 },
    ],
    total: 720,
    deliveryFee: 80,
    payment: "Cash",
    status: "delivered",
    placedAt: "11:30",
    eta: "Delivered"
  },
  {
    id: "TRP10036",
    customer: "Peter Kamau",
    phone: "0767890123",
    address: "Upperhill, Nairobi — UAP Tower",
    items: [
      { name: "Pilau Rice", price: 280, qty: 1 },
      { name: "Nyama Choma (500g)", price: 650, qty: 1 },
    ],
    total: 930,
    deliveryFee: 80,
    payment: "M-Pesa",
    status: "cancelled",
    placedAt: "11:10",
    eta: "Cancelled"
  },
];

export const mockMenuItems = [
  { id: 1, name: "Nyama Choma (500g)", category: "Mains", price: 650, available: true, popular: true, desc: "Slow-roasted goat served with kachumbari" },
  { id: 2, name: "Ugali & Sukuma Wiki", category: "Mains", price: 180, available: true, popular: true, desc: "Classic maize ugali with sautéed kale" },
  { id: 3, name: "Githeri Special", category: "Mains", price: 220, available: true, popular: false, desc: "Mixed beans and maize with a touch of spice" },
  { id: 4, name: "Pilau Rice", category: "Mains", price: 280, available: true, popular: false, desc: "Spiced Swahili-style pilau with beef" },
  { id: 5, name: "Mutura (Kenyan Sausage)", category: "Snacks", price: 150, available: false, popular: false, desc: "Grilled traditional sausage, two pieces" },
  { id: 6, name: "Mandazi (3 pcs)", category: "Snacks", price: 80, available: true, popular: false, desc: "Freshly fried Swahili doughnuts" },
  { id: 7, name: "Chai Masala", category: "Drinks", price: 60, available: true, popular: false, desc: "Spiced milk tea" },
  { id: 8, name: "Fresh Passion Juice", category: "Drinks", price: 120, available: true, popular: true, desc: "Blended fresh passionfruit" },
];

export const mockEarnings = {
  today: { revenue: 18450, orders: 24, deliveries: 22 },
  week: { revenue: 124300, orders: 163, deliveries: 158 },
  month: { revenue: 487200, orders: 612, deliveries: 594 },
  dailyBreakdown: [
    { day: "Mon", revenue: 15200, orders: 19 },
    { day: "Tue", revenue: 18900, orders: 24 },
    { day: "Wed", revenue: 22400, orders: 29 },
    { day: "Thu", revenue: 17800, orders: 23 },
    { day: "Fri", revenue: 31200, orders: 41 },
    { day: "Sat", revenue: 38700, orders: 50 },
    { day: "Sun", revenue: 28100, orders: 37 },
  ],
  topItems: [
    { name: "Nyama Choma (500g)", sold: 186, revenue: 120900 },
    { name: "Pilau Rice", sold: 143, revenue: 40040 },
    { name: "Fresh Passion Juice", sold: 201, revenue: 24120 },
    { name: "Ugali & Sukuma Wiki", sold: 298, revenue: 53640 },
    { name: "Mandazi (3 pcs)", sold: 167, revenue: 13360 },
  ]
};
