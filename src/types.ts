// ===== Types =====
export type Player = {
  id: string;
  name: string;
  phone: string;
  email: string;
  code: string;
  startDate: string;
  durationMonths: number;
  endDate: string;
  status: "active" | "expiring" | "expired";
  walletLinked: boolean;
  instapayLinked: boolean;
  lastRenewal?: string;
  createdAt: string;
  avatar?: string;
};

export type Offer = {
  id: string;
  title: string;
  desc: string;
  months: number;
  priceEGP: number;
  originalPrice?: number;
  active: boolean;
  startsAt: string;
  endsAt: string;
  imageUrl?: string;
  maxRegistrations?: number;
  currentRegistrations?: number;
};

export type OfferRegistration = {
  id: string;
  offerId: string;
  playerId: string;
  name: string;
  phone: string;
  paid: boolean;
  paymentMethod: "instapay" | "wallet";
  paidAt?: string;
  subscriptionCodeIssued?: string;
};

export type Transaction = {
  id: string;
  playerId: string;
  amount: number;
  method: "instapay" | "wallet";
  type: "renewal" | "offer" | "new_subscription";
  createdAt: string;
  note?: string;
};

export type Notification = {
  id: string;
  playerId: string;
  type: "sms" | "email" | "push";
  title: string;
  body: string;
  sentAt: string;
  read: boolean;
};

export type GymSettings = {
  gymName: string;
  gymLogo: string;
  phone: string;
  address: string;
  workingHours: string;
  instapayNumber: string;
  walletNumber: string;
  pricing: {
    1: number;
    3: number;
    6: number;
    12: number;
  };
};
