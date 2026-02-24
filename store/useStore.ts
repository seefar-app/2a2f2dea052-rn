import { create } from 'zustand';
import { Order, Earning, OrderStatus, Notification } from '@/types';

interface StoreState {
  orders: Order[];
  activeOrder: Order | null;
  earnings: Earning[];
  notifications: Notification[];
  isLoadingOrders: boolean;
  filterStatus: OrderStatus | 'all';

  setFilterStatus: (status: OrderStatus | 'all') => void;
  fetchOrders: () => Promise<void>;
  acceptOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  addDeliveryPhoto: (orderId: string, photoUri: string) => void;
  addSignature: (orderId: string, signatureUri: string) => void;
  completeDelivery: (orderId: string) => Promise<void>;
  markNotificationRead: (notifId: string) => void;
  simulateNewOrder: () => void;
}

const mockOrders: Order[] = [
  {
    id: 'ord_001',
    orderId: 'MAT-2024-001',
    status: 'accepted',
    pickupAddress: '1247 Industrial Blvd, Oakland, CA 94621',
    pickupLat: 37.7527,
    pickupLng: -122.2041,
    destinationAddress: '8830 Alameda Ave, Fremont, CA 94538',
    destinationLat: 37.5485,
    destinationLng: -121.9886,
    materials: [
      { id: 'm1', type: 'Concrete Blocks', weight: 2400, quantity: 120, description: 'Standard 8x8x16 CMU blocks' },
      { id: 'm2', type: 'Rebar Steel', weight: 800, quantity: 40, description: '#5 Grade 60 rebar, 20ft lengths' },
    ],
    totalWeight: 3200,
    specialInstructions: 'Use forklift for unloading. Contact site manager John at (415) 555-0198 upon arrival.',
    estimatedPay: 285.50,
    driverId: 'drv_001',
    customerId: 'cust_001',
    customerName: 'Pacific Construction Co.',
    customerPhone: '+1 (415) 555-0198',
    distance: 18.4,
    estimatedDuration: 35,
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
    acceptedAt: new Date(Date.now() - 10 * 60 * 1000),
    photos: [],
  },
  {
    id: 'ord_002',
    orderId: 'MAT-2024-002',
    status: 'pending',
    pickupAddress: '3500 Harbor Bay Pkwy, Alameda, CA 94502',
    pickupLat: 37.7282,
    pickupLng: -122.2343,
    destinationAddress: '2100 Powell St, Emeryville, CA 94608',
    destinationLat: 37.8408,
    destinationLng: -122.2921,
    materials: [
      { id: 'm3', type: 'Lumber (2x4)', weight: 1200, quantity: 200, description: 'Pressure treated pine, 8ft' },
      { id: 'm4', type: 'Plywood Sheets', weight: 600, quantity: 60, description: '3/4" CDX Plywood 4x8' },
    ],
    totalWeight: 1800,
    specialInstructions: 'Fragile stack – no side loading. Keep dry.',
    estimatedPay: 195.00,
    customerId: 'cust_002',
    customerName: 'Bay Area Builders LLC',
    customerPhone: '+1 (510) 555-0342',
    distance: 14.2,
    estimatedDuration: 28,
    createdAt: new Date(Date.now() - 5 * 60 * 1000),
    photos: [],
  },
  {
    id: 'ord_003',
    orderId: 'MAT-2024-003',
    status: 'pending',
    pickupAddress: '900 Maritime St, Oakland, CA 94607',
    pickupLat: 37.8005,
    pickupLng: -122.3013,
    destinationAddress: '1750 Cesar Chavez St, San Francisco, CA 94107',
    destinationLat: 37.7507,
    destinationLng: -122.3907,
    materials: [
      { id: 'm5', type: 'Sand (Fine)', weight: 5000, quantity: 10, description: '500kg bags of fine construction sand' },
    ],
    totalWeight: 5000,
    specialInstructions: 'Weight limit on bridge – take alternate route via Bay Bridge lower deck.',
    estimatedPay: 340.00,
    customerId: 'cust_003',
    customerName: 'SFO Development Group',
    customerPhone: '+1 (415) 555-0876',
    distance: 22.1,
    estimatedDuration: 42,
    createdAt: new Date(Date.now() - 2 * 60 * 1000),
    photos: [],
  },
  {
    id: 'ord_004',
    orderId: 'MAT-2024-004',
    status: 'completed',
    pickupAddress: '5100 3rd St, San Francisco, CA 94124',
    pickupLat: 37.7347,
    pickupLng: -122.3889,
    destinationAddress: '420 Market St, San Francisco, CA 94105',
    destinationLat: 37.7911,
    destinationLng: -122.3996,
    materials: [
      { id: 'm6', type: 'Granite Tiles', weight: 900, quantity: 450, description: '12x12 polished granite floor tiles' },
    ],
    totalWeight: 900,
    specialInstructions: 'Handle with extreme care. No stacking.',
    estimatedPay: 175.00,
    actualPay: 175.00,
    driverId: 'drv_001',
    customerId: 'cust_004',
    customerName: 'Prestige Interiors Inc.',
    customerPhone: '+1 (415) 555-0221',
    distance: 8.3,
    estimatedDuration: 22,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    acceptedAt: new Date(Date.now() - 2.8 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
    photos: ['https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400'],
    signature: 'signed',
  },
  {
    id: 'ord_005',
    orderId: 'MAT-2024-005',
    status: 'completed',
    pickupAddress: '7800 Edgewater Dr, Oakland, CA 94621',
    pickupLat: 37.7365,
    pickupLng: -122.2146,
    destinationAddress: '1000 Broadway, Oakland, CA 94607',
    destinationLat: 37.8041,
    destinationLng: -122.2712,
    materials: [
      { id: 'm7', type: 'Cement Bags', weight: 2500, quantity: 100, description: 'Portland Type I/II, 25kg bags' },
      { id: 'm8', type: 'Gravel', weight: 1500, quantity: 5, description: 'Crushed stone 3/4" aggregate' },
    ],
    totalWeight: 4000,
    specialInstructions: 'Dock access via rear entrance only.',
    estimatedPay: 310.00,
    actualPay: 310.00,
    driverId: 'drv_001',
    customerId: 'cust_005',
    customerName: 'Oakland Contractors Union',
    customerPhone: '+1 (510) 555-0453',
    distance: 19.6,
    estimatedDuration: 38,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    acceptedAt: new Date(Date.now() - 7.8 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    photos: [],
    signature: 'signed',
  },
];

const mockEarnings: Earning[] = [
  { id: 'e1', driverId: 'drv_001', orderId: 'ord_004', amount: 175.00, date: new Date(), status: 'paid', orderAddress: '420 Market St, SF' },
  { id: 'e2', driverId: 'drv_001', orderId: 'ord_005', amount: 310.00, date: new Date(), status: 'paid', orderAddress: '1000 Broadway, Oakland' },
  { id: 'e3', driverId: 'drv_001', orderId: 'ord_006', amount: 225.50, date: new Date(Date.now() - 86400000), status: 'paid', orderAddress: '500 Pine St, SF' },
  { id: 'e4', driverId: 'drv_001', orderId: 'ord_007', amount: 189.00, date: new Date(Date.now() - 86400000), status: 'paid', orderAddress: '2200 Market St, SF' },
  { id: 'e5', driverId: 'drv_001', orderId: 'ord_008', amount: 445.00, date: new Date(Date.now() - 2 * 86400000), status: 'paid', orderAddress: '800 Embarcadero, SF' },
  { id: 'e6', driverId: 'drv_001', orderId: 'ord_009', amount: 320.00, date: new Date(Date.now() - 2 * 86400000), status: 'paid', orderAddress: '1400 Howard St, SF' },
  { id: 'e7', driverId: 'drv_001', orderId: 'ord_010', amount: 275.00, date: new Date(Date.now() - 3 * 86400000), status: 'paid', orderAddress: '3100 Webster St, Oakland' },
];

const mockNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'New Order Available',
    body: 'High-value order near you: Sand delivery to SF — $340',
    type: 'new_order',
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 1000),
    data: { orderId: 'ord_003' },
  },
  {
    id: 'n2',
    title: 'Payment Received',
    body: '$175.00 has been deposited to your account',
    type: 'payment',
    read: false,
    createdAt: new Date(Date.now() - 90 * 60 * 1000),
  },
  {
    id: 'n3',
    title: 'Order Completed',
    body: 'Great work! Order MAT-2024-004 marked complete.',
    type: 'status_update',
    read: true,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
];

export const useStore = create<StoreState>((set, get) => ({
  orders: mockOrders,
  activeOrder: mockOrders.find((o) => o.status === 'accepted') || null,
  earnings: mockEarnings,
  notifications: mockNotifications,
  isLoadingOrders: false,
  filterStatus: 'all',

  setFilterStatus: (status) => set({ filterStatus: status }),

  fetchOrders: async () => {
    set({ isLoadingOrders: true });
    await new Promise((r) => setTimeout(r, 1000));
    set({ isLoadingOrders: false });
  },

  acceptOrder: async (orderId) => {
    await new Promise((r) => setTimeout(r, 800));
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'accepted' as OrderStatus, acceptedAt: new Date(), driverId: 'drv_001' }
          : o
      ),
      activeOrder: state.orders.find((o) => o.id === orderId)
        ? { ...state.orders.find((o) => o.id === orderId)!, status: 'accepted', acceptedAt: new Date() }
        : state.activeOrder,
    }));
  },

  updateOrderStatus: async (orderId, status) => {
    await new Promise((r) => setTimeout(r, 500));
    set((state) => {
      const updatedOrders = state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      );
      const updatedOrder = updatedOrders.find((o) => o.id === orderId);
      return {
        orders: updatedOrders,
        activeOrder:
          updatedOrder && ['accepted', 'arrived_pickup', 'loading', 'in_transit', 'arrived_delivery'].includes(status)
            ? updatedOrder
            : status === 'completed' || status === 'cancelled'
            ? null
            : state.activeOrder,
      };
    });
  },

  addDeliveryPhoto: (orderId, photoUri) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, photos: [...o.photos, photoUri] } : o
      ),
    }));
  },

  addSignature: (orderId, signatureUri) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, signature: signatureUri } : o
      ),
    }));
  },

  completeDelivery: async (orderId) => {
    await new Promise((r) => setTimeout(r, 1000));
    const order = get().orders.find((o) => o.id === orderId);
    if (order) {
      const newEarning: Earning = {
        id: `e_${Date.now()}`,
        driverId: 'drv_001',
        orderId,
        amount: order.estimatedPay,
        date: new Date(),
        status: 'pending',
        orderAddress: order.destinationAddress,
      };
      set((state) => ({
        orders: state.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'completed', completedAt: new Date(), actualPay: o.estimatedPay }
            : o
        ),
        activeOrder: null,
        earnings: [newEarning, ...state.earnings],
      }));
    }
  },

  markNotificationRead: (notifId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  },

  simulateNewOrder: () => {
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderId: `MAT-2024-${Math.floor(Math.random() * 900) + 100}`,
      status: 'pending',
      pickupAddress: '2500 Telegraph Ave, Oakland, CA 94612',
      pickupLat: 37.8099,
      pickupLng: -122.2625,
      destinationAddress: '550 Montgomery St, San Francisco, CA 94111',
      destinationLat: 37.7942,
      destinationLng: -122.4027,
      materials: [
        { id: `m_${Date.now()}`, type: 'Steel Beams', weight: 3500, quantity: 8, description: 'W8x31 structural steel beams, 20ft' },
      ],
      totalWeight: 3500,
      specialInstructions: 'Crane required for unloading. Contact site before arrival.',
      estimatedPay: 420.00,
      customerId: 'cust_new',
      customerName: 'Metro Construction',
      customerPhone: '+1 (415) 555-0999',
      distance: 21.5,
      estimatedDuration: 40,
      createdAt: new Date(),
      photos: [],
    };
    set((state) => ({ orders: [newOrder, ...state.orders] }));
  },
}));