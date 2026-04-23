import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from "react";
import { Player, Offer, Transaction, Notification, GymSettings } from "../types";
import {
  getAllPlayers,
  getAllOffers,
  getAllTransactions,
  getGymSettings,
  createPlayer as createPlayerDB,
  updatePlayer as updatePlayerDB,
  deletePlayer as deletePlayerDB,
  createOffer as createOfferDB,
  updateOffer as updateOfferDB,
  deleteOffer as deleteOfferDB,
  createTransaction as createTransactionDB,
  createNotification as createNotificationDB,
  updateGymSettings as updateGymSettingsDB,
  initGymSettings,
  createPaymentRequest,
  PaymentRequest,
  getPendingPayments,
  confirmPayment as confirmPaymentDB,
  rejectPayment as rejectPaymentDB,
} from "../services/firestore";
import { todayISO, genCode, uid } from "../utils/helpers";

interface AppContextType {
  players: Player[];
  offers: Offer[];
  transactions: Transaction[];
  notifications: Notification[];
  gymSettings: GymSettings;
  pendingPayments: PaymentRequest[];
  loading: boolean;
  error: string | null;
  useFirebase: boolean;
  
  // Player actions
  createPlayer: (data: Omit<Player, "id" | "code" | "createdAt">) => Promise<string>;
  updatePlayer: (id: string, data: Partial<Player>) => Promise<void>;
  deletePlayer: (id: string) => Promise<void>;
  
  // Offer actions
  createOffer: (data: Omit<Offer, "id">) => Promise<string>;
  updateOffer: (id: string, data: Partial<Offer>) => Promise<void>;
  deleteOffer: (id: string) => Promise<void>;
  toggleOffer: (id: string) => Promise<void>;
  
  // Transaction actions
  createTransaction: (data: Omit<Transaction, "id">) => Promise<string>;
  
  // Notification actions
  sendNotification: (playerId: string, title: string, body: string) => Promise<void>;
  broadcastNotification: (title: string, body: string) => Promise<void>;
  
  // Settings actions
  updateSettings: (settings: Partial<GymSettings>) => Promise<void>;
  
  // Payment actions
  submitPayment: (data: Omit<PaymentRequest, "id" | "status" | "createdAt">) => Promise<string>;
  confirmPayment: (paymentId: string) => Promise<void>;
  rejectPayment: (paymentId: string) => Promise<void>;
  
  // Refresh data
  refreshData: () => Promise<void>;
}

const defaultSettings: GymSettings = {
  gymName: "FitZone GYM",
  gymLogo: "💪",
  phone: "01000000000",
  address: "القاهرة، مصر",
  workingHours: "6 صباحاً - 11 مساءً",
  instapayNumber: "01000000000",
  walletNumber: "01000000000",
  pricing: { 1: 500, 3: 1200, 6: 2000, 12: 3500 },
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [gymSettings, setGymSettings] = useState<GymSettings>(defaultSettings);
  const [pendingPayments, setPendingPayments] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useFirebase, setUseFirebase] = useState(false);

  // Check if Firebase is configured
  useEffect(() => {
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    const isConfigured = apiKey && apiKey !== "AIzaSyDemoKey-Replace-With-Yours";
    setUseFirebase(!!isConfigured);
  }, []);

  // Load data
  const refreshData = useCallback(async () => {
    if (!useFirebase) {
      // Load from localStorage
      try {
        const storedPlayers = localStorage.getItem("gym.players");
        const storedOffers = localStorage.getItem("gym.offers");
        const storedTxs = localStorage.getItem("gym.transactions");
        const storedNotifs = localStorage.getItem("gym.notifications");
        const storedSettings = localStorage.getItem("gym.settings");

        if (storedPlayers) setPlayers(JSON.parse(storedPlayers));
        if (storedOffers) setOffers(JSON.parse(storedOffers));
        if (storedTxs) setTransactions(JSON.parse(storedTxs));
        if (storedNotifs) setNotifications(JSON.parse(storedNotifs));
        if (storedSettings) setGymSettings(JSON.parse(storedSettings));
      } catch (e) {
        console.error("Error loading from localStorage:", e);
      }
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [playersData, offersData, txsData, settingsData] = await Promise.all([
        getAllPlayers(),
        getAllOffers(),
        getAllTransactions(),
        getGymSettings(),
      ]);

      if (playersData.length > 0) setPlayers(playersData);
      if (offersData.length > 0) setOffers(offersData);
      if (txsData.length > 0) setTransactions(txsData);
      if (settingsData) setGymSettings(settingsData);
      else {
        await initGymSettings(defaultSettings);
        setGymSettings(defaultSettings);
      }

      // Load pending payments
      try {
        const payments = await getPendingPayments();
        setPendingPayments(payments);
      } catch (e) {
        // Collection might not exist yet
      }
    } catch (err: any) {
      console.error("Error loading data:", err);
      setError(err.message);
      // Fallback to localStorage
      const storedPlayers = localStorage.getItem("gym.players");
      const storedOffers = localStorage.getItem("gym.offers");
      const storedSettings = localStorage.getItem("gym.settings");
      if (storedPlayers) setPlayers(JSON.parse(storedPlayers));
      if (storedOffers) setOffers(JSON.parse(storedOffers));
      if (storedSettings) setGymSettings(JSON.parse(storedSettings));
    } finally {
      setLoading(false);
    }
  }, [useFirebase]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // ===== Player Actions =====
  const createPlayer = async (data: Omit<Player, "id" | "code" | "createdAt">): Promise<string> => {
    const code = genCode();
    const playerData = { ...data, code, createdAt: todayISO() };

    if (useFirebase) {
      const id = await createPlayerDB(playerData);
      setPlayers((prev) => [{ id, ...playerData }, ...prev]);
      return id;
    } else {
      const id = uid();
      const newPlayer = { id, ...playerData };
      setPlayers((prev) => [newPlayer, ...prev]);
      localStorage.setItem("gym.players", JSON.stringify([{ id, ...playerData }, ...players]));
      return id;
    }
  };

  const updatePlayer = async (id: string, data: Partial<Player>): Promise<void> => {
    if (useFirebase) {
      await updatePlayerDB(id, data);
    }
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    if (!useFirebase) {
      const updated = players.map((p) => (p.id === id ? { ...p, ...data } : p));
      localStorage.setItem("gym.players", JSON.stringify(updated));
    }
  };

  const deletePlayer = async (id: string): Promise<void> => {
    if (useFirebase) {
      await deletePlayerDB(id);
    }
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    if (!useFirebase) {
      const filtered = players.filter((p) => p.id !== id);
      localStorage.setItem("gym.players", JSON.stringify(filtered));
    }
  };

  // ===== Offer Actions =====
  const createOffer = async (data: Omit<Offer, "id">): Promise<string> => {
    if (useFirebase) {
      const id = await createOfferDB(data);
      setOffers((prev) => [{ id, ...data }, ...prev]);
      return id;
    } else {
      const id = uid();
      setOffers((prev) => [{ id, ...data }, ...prev]);
      localStorage.setItem("gym.offers", JSON.stringify([{ id, ...data }, ...offers]));
      return id;
    }
  };

  const updateOffer = async (id: string, data: Partial<Offer>): Promise<void> => {
    if (useFirebase) {
      await updateOfferDB(id, data);
    }
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, ...data } : o)));
    if (!useFirebase) {
      const updated = offers.map((o) => (o.id === id ? { ...o, ...data } : o));
      localStorage.setItem("gym.offers", JSON.stringify(updated));
    }
  };

  const deleteOffer = async (id: string): Promise<void> => {
    if (useFirebase) {
      await deleteOfferDB(id);
    }
    setOffers((prev) => prev.filter((o) => o.id !== id));
    if (!useFirebase) {
      const filtered = offers.filter((o) => o.id !== id);
      localStorage.setItem("gym.offers", JSON.stringify(filtered));
    }
  };

  const toggleOffer = async (id: string): Promise<void> => {
    const offer = offers.find((o) => o.id === id);
    if (offer) {
      await updateOffer(id, { active: !offer.active });
    }
  };

  // ===== Transaction Actions =====
  const createTransaction = async (data: Omit<Transaction, "id">): Promise<string> => {
    const txData = { ...data, createdAt: data.createdAt || new Date().toISOString() };
    if (useFirebase) {
      const id = await createTransactionDB(txData);
      setTransactions((prev) => [{ id, ...txData }, ...prev]);
      return id;
    } else {
      const id = uid();
      setTransactions((prev) => [{ id, ...txData }, ...prev]);
      localStorage.setItem("gym.transactions", JSON.stringify([{ id, ...txData }, ...transactions]));
      return id;
    }
  };

  // ===== Notification Actions =====
  const sendNotification = async (playerId: string, title: string, body: string): Promise<void> => {
    const notif: Omit<Notification, "id"> = {
      playerId,
      type: "push",
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    };

    if (useFirebase) {
      await createNotificationDB(notif);
    }
    
    const newNotif = { id: uid(), ...notif };
    setNotifications((prev) => [newNotif, ...prev]);
    if (!useFirebase) {
      const updated = [newNotif, ...notifications];
      localStorage.setItem("gym.notifications", JSON.stringify(updated));
    }
  };

  const broadcastNotification = async (title: string, body: string): Promise<void> => {
    const newNotifs = players.map((player) => ({
      id: uid(),
      playerId: player.id,
      type: "push" as const,
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    }));

    if (useFirebase) {
      await Promise.all(newNotifs.map((n) => createNotificationDB(n)));
    }

    setNotifications((prev) => [...newNotifs, ...prev]);
    if (!useFirebase) {
      const updated = [...newNotifs, ...notifications];
      localStorage.setItem("gym.notifications", JSON.stringify(updated));
    }
  };

  // ===== Settings Actions =====
  const updateSettings = async (settings: Partial<GymSettings>): Promise<void> => {
    if (useFirebase) {
      await updateGymSettingsDB(settings);
    }
    setGymSettings((prev) => ({ ...prev, ...settings }));
    if (!useFirebase) {
      const updated = { ...gymSettings, ...settings };
      localStorage.setItem("gym.settings", JSON.stringify(updated));
    }
  };

  // ===== Payment Actions =====
  const submitPayment = async (data: Omit<PaymentRequest, "id" | "status" | "createdAt">): Promise<string> => {
    if (useFirebase) {
      return await createPaymentRequest(data);
    } else {
      const id = uid();
      const payment = { id, ...data, status: "pending" as const, createdAt: new Date().toISOString() };
      setPendingPayments((prev) => [payment, ...prev]);
      return id;
    }
  };

  const confirmPayment = async (paymentId: string): Promise<void> => {
    if (useFirebase) {
      await confirmPaymentDB(paymentId, "admin");
    }
    setPendingPayments((prev) => prev.filter((p) => p.id !== paymentId));
  };

  const rejectPayment = async (paymentId: string): Promise<void> => {
    if (useFirebase) {
      await rejectPaymentDB(paymentId);
    }
    setPendingPayments((prev) => prev.filter((p) => p.id !== paymentId));
  };

  return (
    <AppContext.Provider
      value={{
        players,
        offers,
        transactions,
        notifications,
        gymSettings,
        pendingPayments,
        loading,
        error,
        useFirebase,
        createPlayer,
        updatePlayer,
        deletePlayer,
        createOffer,
        updateOffer,
        deleteOffer,
        toggleOffer,
        createTransaction,
        sendNotification,
        broadcastNotification,
        updateSettings,
        submitPayment,
        confirmPayment,
        rejectPayment,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
