import { useEffect, useMemo, useState, useCallback } from "react";
import { Player, Offer, Transaction, Notification, GymSettings } from "./types";
import {
  todayISO,
  addMonths,
  diffDays,
  genCode,
  uid,
  fmtEGP,
} from "./utils/helpers";
import { usePersistedState } from "./hooks/usePersistedState";
import { useToasts } from "./hooks/useToasts";
import { ToastContainer } from "./components/ToastContainer";
import { LandingPage } from "./components/LandingPage";
import { NewPlayerForm } from "./components/NewPlayerForm";
import { LoginForm } from "./components/LoginForm";
import { PlayerDashboard } from "./components/PlayerDashboard";
import { AdminLogin } from "./components/AdminLogin";
import { AdminDashboard } from "./components/AdminDashboard";
import { SplashScreen } from "./components/SplashScreen";
import { InstallBanner } from "./components/InstallBanner";
import { validateNewPlayer, validateAdminLogin } from "./validators";

// ===== Default Settings =====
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

// ===== Seed Data =====
const seedPlayers: Player[] = [
  {
    id: uid(),
    name: "أحمد علي",
    phone: "01001234567",
    email: "ahmed.ali@gmail.com",
    code: "GYM-DEMO-1234",
    startDate: todayISO(),
    durationMonths: 1,
    endDate: addMonths(todayISO(), 1),
    status: "active",
    walletLinked: true,
    instapayLinked: true,
    lastRenewal: todayISO(),
    createdAt: todayISO(),
  },
  {
    id: uid(),
    name: "سارة محمد",
    phone: "01122334455",
    email: "sara.m@gmail.com",
    code: "GYM-SARA-5678",
    startDate: todayISO(),
    durationMonths: 3,
    endDate: addMonths(todayISO(), 3),
    status: "active",
    walletLinked: false,
    instapayLinked: true,
    createdAt: todayISO(),
  },
  {
    id: uid(),
    name: "محمد حسن",
    phone: "01234567890",
    email: "mohamed.h@gmail.com",
    code: "GYM-MOH-9012",
    startDate: addMonths(todayISO(), -2),
    durationMonths: 1,
    endDate: addMonths(todayISO(), -1),
    status: "expired",
    walletLinked: true,
    instapayLinked: false,
    createdAt: addMonths(todayISO(), -2),
  },
];

const seedOffers: Offer[] = [
  {
    id: uid(),
    title: "عرض رمضان – ٣ شهور",
    desc: "اشتراك 3 شهور بسعر خاص + 2 جلسة تدريب شخصي مجاناً",
    months: 3,
    priceEGP: 1200,
    originalPrice: 1500,
    active: true,
    startsAt: todayISO(),
    endsAt: addMonths(todayISO(), 2),
  },
  {
    id: uid(),
    title: "باقة الصيف – ٦ شهور",
    desc: "خصم الصيف الكبير، مع تجميد أسبوعين مجاناً",
    months: 6,
    priceEGP: 2100,
    originalPrice: 3000,
    active: true,
    startsAt: todayISO(),
    endsAt: addMonths(todayISO(), 3),
  },
  {
    id: uid(),
    title: "عرض السنة الكاملة",
    desc: "اشترك سنة كاملة بخصم 40% + شهرين مجاناً",
    months: 12,
    priceEGP: 3500,
    originalPrice: 6000,
    active: true,
    startsAt: todayISO(),
    endsAt: addMonths(todayISO(), 6),
  },
];

type AppView = "splash" | "landing" | "newPlayer" | "login" | "playerDashboard" | "adminLogin" | "adminDashboard";

// Admin credentials (hashed in production - use Firebase Auth)
const ADMIN_CREDENTIALS = { username: "admin", password: "admin123" };

export default function App() {
  // State
  const [players, setPlayers] = usePersistedState<Player[]>("gym.players", seedPlayers);
  const [offers, setOffers] = usePersistedState<Offer[]>("gym.offers", seedOffers);
  const [transactions, setTransactions] = usePersistedState<Transaction[]>("gym.transactions", []);
  const [notifications, setNotifications] = usePersistedState<Notification[]>("gym.notifications", []);
  const [gymSettings, setGymSettings] = usePersistedState<GymSettings>("gym.settings", defaultSettings);
  
  const [currentView, setCurrentView] = useState<AppView>("splash");
  const [loggedInPlayerId, setLoggedInPlayerId] = usePersistedState<string | null>("gym.loggedInPlayer", null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = usePersistedState<boolean>("gym.isAdmin", false);
  const [loginError, setLoginError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  const { toasts, push, dismiss } = useToasts();

  // Current player
  const currentPlayer = useMemo(
    () => players.find((p) => p.id === loggedInPlayerId) || null,
    [players, loggedInPlayerId]
  );

  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAdminLoggedIn) {
        setCurrentView("adminDashboard");
      } else if (loggedInPlayerId && currentPlayer) {
        setCurrentView("playerDashboard");
      } else {
        setCurrentView("landing");
      }
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if app is installed (PWA)
  useEffect(() => {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    const isIOSStandalone = (window.navigator as any).standalone === true;
    if (!isStandalone && !isIOSStandalone) {
      const timer = setTimeout(() => setShowInstallBanner(true), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Update player statuses on load
  useEffect(() => {
    const today = todayISO();
    let changed = false;
    const updated = players.map((p) => {
      const daysToEnd = diffDays(p.endDate, today);
      let status: Player["status"] = "active";
      if (daysToEnd < 0) status = "expired";
      else if (daysToEnd <= 3) status = "expiring";
      if (status !== p.status) changed = true;
      return { ...p, status };
    });
    if (changed) setPlayers(updated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Notification Helper (Push only - no SMS/Email icons) =====
  const sendNotification = useCallback((playerId: string, title: string, body: string) => {
    const pushNotif: Notification = {
      id: uid(),
      playerId,
      type: "push",
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [pushNotif, ...prev]);
  }, [setNotifications]);

  // ===== Broadcast to ALL players =====
  const broadcastNotification = useCallback((title: string, body: string) => {
    const newNotifs: Notification[] = players.map((player) => ({
      id: uid(),
      playerId: player.id,
      type: "push" as const,
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    }));
    setNotifications((prev) => [...newNotifs, ...prev]);
    push({
      title: `📢 إشعار جماعي (${players.length} لاعب)`,
      body: title,
      type: "info",
      icon: "📢",
    });
  }, [players, push, setNotifications]);

  // ===== Actions =====
  const handleNewPlayer = (data: {
    name: string;
    phone: string;
    email: string;
    durationMonths: number;
    paymentMethod: "instapay" | "wallet";
  }) => {
    // Validate
    const existingPhones = players.map((p) => p.phone);
    const existingEmails = players.map((p) => p.email);
    const validation = validateNewPlayer(data, existingPhones, existingEmails);
    
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      push({ title: "خطأ في البيانات", body: firstError, type: "error", icon: "❌" });
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const id = uid();
      const code = genCode();
      const startDate = todayISO();
      const endDate = addMonths(startDate, data.durationMonths);
      const amount = gymSettings.pricing[data.durationMonths as 1 | 3 | 6 | 12] || 500;

      const newPlayer: Player = {
        id,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        code,
        startDate,
        durationMonths: data.durationMonths,
        endDate,
        status: "active",
        walletLinked: data.paymentMethod === "wallet",
        instapayLinked: data.paymentMethod === "instapay",
        lastRenewal: startDate,
        createdAt: startDate,
      };

      setPlayers((prev) => [newPlayer, ...prev]);

      const tx: Transaction = {
        id: uid(),
        playerId: id,
        amount,
        method: data.paymentMethod,
        type: "new_subscription",
        createdAt: new Date().toISOString(),
        note: `اشتراك جديد - ${data.durationMonths} ${data.durationMonths === 1 ? "شهر" : "شهور"}`,
      };
      setTransactions((prev) => [tx, ...prev]);

      // Send push notification with code
      sendNotification(id, `مرحباً بك في ${gymSettings.gymName}! 🎉`, 
        `كود اشتراكك: ${code}\nتاريخ الانتهاء: ${endDate}\nالمبلغ: ${fmtEGP(amount)}`
      );

      push({
        title: "تم التسجيل بنجاح! 🎉",
        body: `كود اشتراكك: ${code}`,
        type: "success",
      });

      setLoggedInPlayerId(id);
      setCurrentView("playerDashboard");
      setIsLoading(false);
    }, 2000);
  };

  const handleLogin = (phone: string, code: string) => {
    const player = players.find(
      (p) => p.phone === phone && p.code.toUpperCase() === code.toUpperCase()
    );

    if (player) {
      setLoggedInPlayerId(player.id);
      setLoginError("");
      setCurrentView("playerDashboard");
      push({
        title: `مرحباً ${player.name}! 👋`,
        body: "تم تسجيل الدخول بنجاح",
        type: "success",
      });
    } else {
      setLoginError("رقم الموبايل أو كود الاشتراك غير صحيح");
    }
  };

  const handleAdminLogin = (username: string, password: string): boolean => {
    const validation = validateAdminLogin(username, password);
    if (!validation.valid) {
      return false;
    }
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setIsAdminLoggedIn(true);
      setCurrentView("adminDashboard");
      return true;
    }
    return false;
  };

  const handlePlayerLogout = () => {
    setLoggedInPlayerId(null);
    setCurrentView("landing");
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setCurrentView("landing");
  };

  const handleRenew = (months: number, method: "instapay" | "wallet", amount: number) => {
    if (!currentPlayer) return;

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== currentPlayer.id) return p;
        const baseDate = p.status === "expired" ? todayISO() : p.endDate;
        const newEnd = addMonths(baseDate, months);
        return {
          ...p,
          startDate: p.status === "expired" ? todayISO() : p.startDate,
          durationMonths: p.durationMonths + months,
          endDate: newEnd,
          status: "active" as const,
          lastRenewal: todayISO(),
          walletLinked: method === "wallet" ? true : p.walletLinked,
          instapayLinked: method === "instapay" ? true : p.instapayLinked,
        };
      })
    );

    const tx: Transaction = {
      id: uid(),
      playerId: currentPlayer.id,
      amount,
      method,
      type: "renewal",
      createdAt: new Date().toISOString(),
      note: `تجديد ${months} ${months === 1 ? "شهر" : "شهور"}`,
    };
    setTransactions((prev) => [tx, ...prev]);

    const newEnd = addMonths(
      currentPlayer.status === "expired" ? todayISO() : currentPlayer.endDate,
      months
    );

    sendNotification(
      currentPlayer.id,
      "تم تجديد اشتراكك بنجاح! ✅",
      `تم تجديد اشتراكك حتى ${newEnd}. المبلغ: ${fmtEGP(amount)}`
    );

    push({
      title: "تم التجديد بنجاح! ✅",
      body: `اشتراكك ممتد حتى ${newEnd}`,
      type: "success",
    });
  };

  const handleRegisterOffer = (offer: Offer, method: "instapay" | "wallet") => {
    if (!currentPlayer) return;

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== currentPlayer.id) return p;
        const baseDate = p.status === "expired" ? todayISO() : p.endDate;
        const newEnd = addMonths(baseDate, offer.months);
        return {
          ...p,
          endDate: newEnd,
          durationMonths: p.durationMonths + offer.months,
          status: "active" as const,
          lastRenewal: todayISO(),
        };
      })
    );

    const tx: Transaction = {
      id: uid(),
      playerId: currentPlayer.id,
      amount: offer.priceEGP,
      method,
      type: "offer",
      createdAt: new Date().toISOString(),
      note: `عرض: ${offer.title}`,
    };
    setTransactions((prev) => [tx, ...prev]);

    const newEnd = addMonths(
      currentPlayer.status === "expired" ? todayISO() : currentPlayer.endDate,
      offer.months
    );

    sendNotification(
      currentPlayer.id,
      `تم الاشتراك في "${offer.title}"! 🎁`,
      `تم تمديد اشتراكك حتى ${newEnd}. المبلغ: ${fmtEGP(offer.priceEGP)}`
    );

    push({
      title: "تم الاشتراك في العرض! 🎁",
      body: offer.title,
      type: "success",
    });
  };

  // Admin actions with broadcast notifications
  const handleAddOffer = (offerData: Omit<Offer, "id">) => {
    const newOffer: Offer = { id: uid(), ...offerData };
    setOffers((prev) => [newOffer, ...prev]);
    broadcastNotification("🎁 عرض جديد!", `تم إضافة عرض: "${offerData.title}" بسعر ${fmtEGP(offerData.priceEGP)}`);
    push({ title: "تمت إضافة العرض! ✅", body: offerData.title, type: "success" });
  };

  const handleDeleteOffer = (id: string) => {
    const offer = offers.find((o) => o.id === id);
    setOffers((prev) => prev.filter((o) => o.id !== id));
    if (offer) broadcastNotification("📢 تحديث", `تم إزالة عرض "${offer.title}"`);
    push({ title: "تم حذف العرض", body: "", type: "warning" });
  };

  const handleToggleOffer = (id: string) => {
    const offer = offers.find((o) => o.id === id);
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o)));
    if (offer) {
      const isActive = !offer.active;
      broadcastNotification(
        isActive ? "✅ عرض متاح!" : "⏸️ عرض متوقف",
        isActive ? `"${offer.title}" أصبح متاحاً!` : `تم إيقاف "${offer.title}"`
      );
    }
  };

  const handleDeletePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    push({ title: "تم حذف اللاعب", body: "", type: "warning" });
  };

  const handleUpdateSettings = (settings: GymSettings) => {
    const oldPricing = gymSettings.pricing;
    setGymSettings(settings);
    
    // Notify about price changes
    if (settings.pricing[1] !== oldPricing[1] || settings.pricing[3] !== oldPricing[3] ||
        settings.pricing[6] !== oldPricing[6] || settings.pricing[12] !== oldPricing[12]) {
      broadcastNotification("💰 تحديث الأسعار", "تم تحديث أسعار الاشتراكات. تابع العروض للتفاصيل.");
    }
    
    push({ title: "تم حفظ الإعدادات ✅", body: "", type: "success" });
  };

  // ===== Render =====
  if (currentView === "splash") {
    return <SplashScreen gymName={gymSettings.gymName} logo={gymSettings.gymLogo} />;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-900">
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      
      {showInstallBanner && (
        <InstallBanner onClose={() => setShowInstallBanner(false)} />
      )}

      {currentView === "landing" && (
        <LandingPage
          gymName={gymSettings.gymName}
          logo={gymSettings.gymLogo}
          onNewPlayer={() => setCurrentView("newPlayer")}
          onExistingPlayer={() => setCurrentView("login")}
          onAdminLogin={() => setCurrentView("adminLogin")}
        />
      )}

      {currentView === "newPlayer" && (
        <NewPlayerForm
          gymName={gymSettings.gymName}
          pricing={gymSettings.pricing}
          instapayNumber={gymSettings.instapayNumber}
          walletNumber={gymSettings.walletNumber}
          onSubmit={handleNewPlayer}
          onBack={() => setCurrentView("landing")}
          isLoading={isLoading}
        />
      )}

      {currentView === "login" && (
        <LoginForm
          gymName={gymSettings.gymName}
          onLogin={handleLogin}
          onBack={() => setCurrentView("landing")}
          error={loginError}
        />
      )}

      {currentView === "playerDashboard" && currentPlayer && (
        <PlayerDashboard
          player={currentPlayer}
          gymName={gymSettings.gymName}
          logo={gymSettings.gymLogo}
          offers={offers}
          notifications={notifications}
          transactions={transactions}
          pricing={gymSettings.pricing}
          instapayNumber={gymSettings.instapayNumber}
          walletNumber={gymSettings.walletNumber}
          onRenew={handleRenew}
          onRegisterOffer={handleRegisterOffer}
          onLogout={handlePlayerLogout}
        />
      )}

      {currentView === "adminLogin" && (
        <AdminLogin
          onLogin={handleAdminLogin}
          onBack={() => setCurrentView("landing")}
        />
      )}

      {currentView === "adminDashboard" && (
        <AdminDashboard
          players={players}
          offers={offers}
          transactions={transactions}
          gymSettings={gymSettings}
          onAddOffer={handleAddOffer}
          onDeleteOffer={handleDeleteOffer}
          onToggleOffer={handleToggleOffer}
          onDeletePlayer={handleDeletePlayer}
          onUpdateSettings={handleUpdateSettings}
          onLogout={handleAdminLogout}
        />
      )}
    </div>
  );
}
