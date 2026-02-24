import { create } from 'zustand';
import { Driver } from '@/types';

interface AuthState {
  driver: Driver | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  phoneNumber: string;
  otpSent: boolean;
  onboardingComplete: boolean;

  setPhoneNumber: (phone: string) => void;
  sendOTP: (phone: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<boolean>;
  completeOnboarding: (data: Partial<Driver>) => Promise<void>;
  updateDriver: (data: Partial<Driver>) => void;
  toggleOnlineStatus: () => void;
  logout: () => void;
}

const mockDriver: Driver = {
  id: 'drv_001',
  phone: '+1 (555) 234-5678',
  name: 'Marcus Johnson',
  email: 'marcus.j@matlogix.com',
  licenseNumber: 'DL-892-45671',
  insuranceNumber: 'INS-2024-XF7829',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  rating: 4.87,
  totalDeliveries: 347,
  totalEarnings: 28450.75,
  isOnline: true,
  createdAt: new Date('2023-01-15'),
  bankAccount: {
    bankName: 'Chase Bank',
    accountNumber: '****4521',
    accountHolder: 'Marcus Johnson',
  },
  acceptanceRate: 94,
  completionRate: 98,
  cancellationRate: 2,
  vehicleType: 'Flatbed Truck',
  vehiclePlate: 'TRK-4521-CA',
};

export const useAuthStore = create<AuthState>((set, get) => ({
  driver: mockDriver,
  isAuthenticated: true,
  isLoading: false,
  phoneNumber: '',
  otpSent: false,
  onboardingComplete: true,

  setPhoneNumber: (phone) => set({ phoneNumber: phone }),

  sendOTP: async (phone) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 1500));
    set({ isLoading: false, otpSent: true, phoneNumber: phone });
  },

  verifyOTP: async (otp) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 1500));
    if (otp === '123456') {
      set({
        isLoading: false,
        isAuthenticated: true,
        driver: mockDriver,
        onboardingComplete: true,
      });
      return true;
    }
    set({ isLoading: false });
    return false;
  },

  completeOnboarding: async (data) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 2000));
    const current = get().driver;
    set({
      isLoading: false,
      onboardingComplete: true,
      driver: current ? { ...current, ...data } : null,
    });
  },

  updateDriver: (data) => {
    const current = get().driver;
    if (current) {
      set({ driver: { ...current, ...data } });
    }
  },

  toggleOnlineStatus: () => {
    const current = get().driver;
    if (current) {
      set({ driver: { ...current, isOnline: !current.isOnline } });
    }
  },

  logout: () => {
    set({
      driver: null,
      isAuthenticated: false,
      otpSent: false,
      phoneNumber: '',
      onboardingComplete: false,
    });
  },
}));