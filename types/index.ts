export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'arrived_pickup'
  | 'loading'
  | 'in_transit'
  | 'arrived_delivery'
  | 'completed'
  | 'cancelled';

export interface Material {
  id: string;
  type: string;
  weight: number;
  quantity: number;
  description: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface Driver {
  id: string;
  phone: string;
  name: string;
  email: string;
  licenseNumber: string;
  insuranceNumber: string;
  avatar: string;
  rating: number;
  totalDeliveries: number;
  totalEarnings: number;
  isOnline: boolean;
  createdAt: Date;
  bankAccount?: BankAccount;
  acceptanceRate: number;
  completionRate: number;
  cancellationRate: number;
  vehicleType: string;
  vehiclePlate: string;
}

export interface Order {
  id: string;
  orderId: string;
  status: OrderStatus;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationAddress: string;
  destinationLat: number;
  destinationLng: number;
  materials: Material[];
  totalWeight: number;
  specialInstructions: string;
  estimatedPay: number;
  actualPay?: number;
  driverId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  distance: number;
  estimatedDuration: number;
  createdAt: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  photos: string[];
  signature?: string;
}

export interface Earning {
  id: string;
  driverId: string;
  orderId: string;
  amount: number;
  date: Date;
  status: 'pending' | 'paid';
  orderAddress: string;
}

export interface DeliveryProof {
  id: string;
  orderId: string;
  photos: string[];
  signature?: string;
  timestamp: Date;
  location: {
    lat: number;
    lng: number;
  };
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'new_order' | 'status_update' | 'payment' | 'system';
  read: boolean;
  createdAt: Date;
  data?: Record<string, string>;
}