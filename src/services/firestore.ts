import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Player, Offer, Transaction, Notification, GymSettings } from "../types";

// ===== Collection Names =====
const COLLECTIONS = {
  PLAYERS: "players",
  OFFERS: "offers",
  TRANSACTIONS: "transactions",
  NOTIFICATIONS: "notifications",
  SETTINGS: "settings",
  PAYMENTS: "payments", // For manual payment confirmation
} as const;

// ===== Helper: Convert Firestore doc to typed data =====
function docToData<T>(docSnap: any): T | null {
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as T;
}

function docsToData<T>(snapshot: any): T[] {
  return snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() })) as T[];
}

// ===== PLAYERS =====
export async function getAllPlayers(): Promise<Player[]> {
  const q = query(collection(db, COLLECTIONS.PLAYERS), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return docsToData<Player>(snapshot);
}

export async function getPlayerById(id: string): Promise<Player | null> {
  const docRef = doc(db, COLLECTIONS.PLAYERS, id);
  const docSnap = await getDoc(docRef);
  return docToData<Player>(docSnap);
}

export async function getPlayerByPhone(phone: string): Promise<Player | null> {
  const q = query(collection(db, COLLECTIONS.PLAYERS), where("phone", "==", phone));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Player;
}

export async function getPlayerByCode(code: string): Promise<Player | null> {
  const q = query(collection(db, COLLECTIONS.PLAYERS), where("code", "==", code.toUpperCase()));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Player;
}

export async function createPlayer(player: Omit<Player, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.PLAYERS), {
    ...player,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updatePlayer(id: string, data: Partial<Player>): Promise<void> {
  const docRef = doc(db, COLLECTIONS.PLAYERS, id);
  await updateDoc(docRef, data);
}

export async function deletePlayer(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.PLAYERS, id));
}

// ===== OFFERS =====
export async function getAllOffers(): Promise<Offer[]> {
  const q = query(collection(db, COLLECTIONS.OFFERS), orderBy("startsAt", "desc"));
  const snapshot = await getDocs(q);
  return docsToData<Offer>(snapshot);
}

export async function createOffer(offer: Omit<Offer, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.OFFERS), offer);
  return docRef.id;
}

export async function updateOffer(id: string, data: Partial<Offer>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.OFFERS, id), data);
}

export async function deleteOffer(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.OFFERS, id));
}

// ===== TRANSACTIONS =====
export async function getAllTransactions(): Promise<Transaction[]> {
  const q = query(collection(db, COLLECTIONS.TRANSACTIONS), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return docsToData<Transaction>(snapshot);
}

export async function getPlayerTransactions(playerId: string): Promise<Transaction[]> {
  const q = query(
    collection(db, COLLECTIONS.TRANSACTIONS),
    where("playerId", "==", playerId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return docsToData<Transaction>(snapshot);
}

export async function createTransaction(tx: Omit<Transaction, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.TRANSACTIONS), {
    ...tx,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

// ===== NOTIFICATIONS =====
export async function getPlayerNotifications(playerId: string): Promise<Notification[]> {
  const q = query(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    where("playerId", "==", playerId),
    orderBy("sentAt", "desc")
  );
  const snapshot = await getDocs(q);
  return docsToData<Notification>(snapshot);
}

export async function createNotification(notif: Omit<Notification, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    ...notif,
    sentAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, id), { read: true });
}

// ===== SETTINGS =====
export async function getGymSettings(): Promise<GymSettings | null> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, "main");
  const docSnap = await getDoc(docRef);
  return docToData<GymSettings>(docSnap);
}

export async function updateGymSettings(settings: Partial<GymSettings>): Promise<void> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, "main");
  await setDoc(docRef, settings, { merge: true });
}

export async function initGymSettings(settings: GymSettings): Promise<void> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, "main");
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) {
    await setDoc(docRef, settings);
  }
}

// ===== PAYMENTS (Manual Confirmation) =====
export type PaymentRequest = {
  id?: string;
  playerId: string;
  playerPhone: string;
  playerName: string;
  amount: number;
  method: "instapay" | "wallet";
  type: "new_subscription" | "renewal" | "offer";
  durationMonths?: number;
  offerId?: string;
  status: "pending" | "confirmed" | "rejected";
  createdAt: string;
  confirmedAt?: string;
  confirmedBy?: string;
  note?: string;
};

export async function createPaymentRequest(payment: Omit<PaymentRequest, "id" | "status" | "createdAt">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTIONS.PAYMENTS), {
    ...payment,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function getPendingPayments(): Promise<PaymentRequest[]> {
  const q = query(
    collection(db, COLLECTIONS.PAYMENTS),
    where("status", "==", "pending"),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return docsToData<PaymentRequest>(snapshot);
}

export async function confirmPayment(paymentId: string, adminName: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PAYMENTS, paymentId), {
    status: "confirmed",
    confirmedAt: new Date().toISOString(),
    confirmedBy: adminName,
  });
}

export async function rejectPayment(paymentId: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PAYMENTS, paymentId), {
    status: "rejected",
    confirmedAt: new Date().toISOString(),
  });
}
