import { useState } from "react";
import { Player, Offer, Notification, Transaction } from "../types";
import { diffDays, fmtEGP, formatDate, todayISO, formatDateTime } from "../utils/helpers";

interface PlayerDashboardProps {
  player: Player;
  gymName: string;
  logo: string;
  offers: Offer[];
  notifications: Notification[];
  transactions: Transaction[];
  pricing: { 1: number; 3: number; 6: number; 12: number };
  instapayNumber: string;
  walletNumber: string;
  onRenew: (months: number, method: "instapay" | "wallet", amount: number) => void;
  onRegisterOffer: (offer: Offer, method: "instapay" | "wallet") => void;
  onLogout: () => void;
}

export function PlayerDashboard({
  player,
  gymName,
  logo,
  offers,
  notifications,
  transactions,
  pricing,
  instapayNumber,
  walletNumber,
  onRenew,
  onRegisterOffer,
  onLogout,
}: PlayerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"home" | "offers" | "renew" | "notifications" | "profile">("home");
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"instapay" | "wallet">("instapay");

  const today = todayISO();
  const daysRemaining = diffDays(player.endDate, today);
  const totalDays = diffDays(player.endDate, player.startDate);
  const progressPercent = Math.max(0, Math.min(100, (daysRemaining / totalDays) * 100));

  const getStatusColor = () => {
    if (player.status === "expired") return "from-red-500 to-red-600";
    if (player.status === "expiring") return "from-amber-500 to-orange-600";
    return "from-green-500 to-emerald-600";
  };

  const getStatusText = () => {
    if (player.status === "expired") return "منتهي";
    if (player.status === "expiring") return "ينتهي قريباً";
    return "نشط";
  };

  const activeOffers = offers.filter(o => o.active && o.endsAt >= today);
  const playerNotifications = notifications.filter(n => n.playerId === player.id).slice(0, 10);
  const playerTransactions = transactions.filter(t => t.playerId === player.id).slice(0, 10);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 shadow-lg">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <span className="text-xl">{logo}</span>
            </div>
            <div>
              <h1 className="text-white font-bold text-sm">{gymName}</h1>
              <p className="text-gray-400 text-xs">أهلاً بك يا {player.name.split(" ")[0]} 👋</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-gray-400 hover:text-white transition-colors text-sm"
          >
            🚪 خروج
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 pb-24">
        {activeTab === "home" && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className={`bg-gradient-to-br ${getStatusColor()} rounded-2xl p-6 shadow-xl`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    أهلاً {player.name}! 🎉
                  </h2>
                  <p className="text-white/80">
                    حالة الاشتراك: <span className="font-bold">{getStatusText()}</span>
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                  player.status === "active" ? "bg-white/20 text-white" :
                  player.status === "expiring" ? "bg-yellow-300 text-yellow-900" :
                  "bg-red-300 text-red-900"
                }`}>
                  {getStatusText()}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-white/80 text-sm mb-2">
                  <span>الأيام المتبقية</span>
                  <span className="font-bold text-white">
                    {daysRemaining > 0 ? `${daysRemaining} يوم` : "انتهى الاشتراك"}
                  </span>
                </div>
                <div className="h-4 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-white/60 text-xs mt-1">
                  <span>{formatDate(player.startDate)}</span>
                  <span>{formatDate(player.endDate)}</span>
                </div>
              </div>

              {/* Subscription Code */}
              <div className="bg-white/10 rounded-xl p-4">
                <div className="text-white/70 text-sm mb-1">كود الاشتراك</div>
                <div className="text-white text-2xl font-mono font-bold tracking-wider" dir="ltr">
                  {player.code}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="text-gray-400 text-sm mb-1">تاريخ الاشتراك</div>
                <div className="text-white font-bold">{formatDate(player.startDate)}</div>
              </div>
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="text-gray-400 text-sm mb-1">تاريخ الانتهاء</div>
                <div className="text-white font-bold">{formatDate(player.endDate)}</div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
              <h3 className="text-white font-bold mb-3">طرق الدفع المربوطة</h3>
              <div className="flex gap-4">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  player.instapayLinked ? "bg-blue-500/20 text-blue-300" : "bg-gray-700 text-gray-500"
                }`}>
                  <span>🏦</span>
                  <span>إنستا باي</span>
                  {player.instapayLinked && <span>✓</span>}
                </div>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  player.walletLinked ? "bg-orange-500/20 text-orange-300" : "bg-gray-700 text-gray-500"
                }`}>
                  <span>📱</span>
                  <span>المحفظة</span>
                  {player.walletLinked && <span>✓</span>}
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            {playerTransactions.length > 0 && (
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <h3 className="text-white font-bold mb-3">آخر المعاملات</h3>
                <div className="space-y-2">
                  {playerTransactions.slice(0, 3).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {tx.type === "renewal" ? "🔄" : tx.type === "offer" ? "🎁" : "✨"}
                        </span>
                        <div>
                          <div className="text-white text-sm">{tx.note}</div>
                          <div className="text-gray-500 text-xs">{formatDateTime(tx.createdAt)}</div>
                        </div>
                      </div>
                      <div className="text-green-400 font-bold">{fmtEGP(tx.amount)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "offers" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">🎁 العروض المتاحة</h2>
            
            {activeOffers.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📭</span>
                <p className="text-gray-400">لا توجد عروض حالياً</p>
              </div>
            ) : (
              activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur rounded-2xl p-6 border border-purple-500/30"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-white">{offer.title}</h3>
                    <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">عرض خاص</span>
                  </div>
                  <p className="text-gray-300 mb-4">{offer.desc}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      {offer.originalPrice && (
                        <span className="text-gray-500 line-through text-sm ml-2">
                          {fmtEGP(offer.originalPrice)}
                        </span>
                      )}
                      <span className="text-2xl font-bold text-green-400">{fmtEGP(offer.priceEGP)}</span>
                      <span className="text-gray-400 text-sm mr-2">/ {offer.months} شهور</span>
                    </div>
                    <button
                      onClick={() => setSelectedOffer(offer)}
                      className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
                    >
                      اشترك الآن
                    </button>
                  </div>
                  <div className="mt-3 text-gray-500 text-sm">
                    ينتهي العرض: {formatDate(offer.endsAt)}
                  </div>
                </div>
              ))
            )}

            {/* Offer Registration Modal */}
            {selectedOffer && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
                  <h3 className="text-xl font-bold text-white mb-4">تأكيد الاشتراك في العرض</h3>
                  <div className="bg-white/5 rounded-xl p-4 mb-4">
                    <div className="text-white font-bold">{selectedOffer.title}</div>
                    <div className="text-green-400 text-2xl font-bold mt-2">{fmtEGP(selectedOffer.priceEGP)}</div>
                  </div>

                  {/* Payment Info */}
                  <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-3 mb-4">
                    <h4 className="text-amber-400 font-bold text-sm mb-2">💳 حوّل المبلغ على:</h4>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">🏦 إنستا باي</span>
                        <span className="text-white font-mono" dir="ltr">{instapayNumber}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">📱 المحفظة</span>
                        <span className="text-white font-mono" dir="ltr">{walletNumber}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-gray-300 text-sm mb-2">اختر طريقة الدفع</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setPaymentMethod("instapay")}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          paymentMethod === "instapay"
                            ? "border-blue-500 bg-blue-500/20"
                            : "border-white/20"
                        }`}
                      >
                        <span className="text-2xl">🏦</span>
                        <div className="text-white text-sm mt-1">إنستا باي</div>
                      </button>
                      <button
                        onClick={() => setPaymentMethod("wallet")}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          paymentMethod === "wallet"
                            ? "border-orange-500 bg-orange-500/20"
                            : "border-white/20"
                        }`}
                      >
                        <span className="text-2xl">📱</span>
                        <div className="text-white text-sm mt-1">المحفظة</div>
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedOffer(null)}
                      className="flex-1 py-3 bg-gray-700 text-white rounded-xl"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={() => {
                        onRegisterOffer(selectedOffer, paymentMethod);
                        setSelectedOffer(null);
                      }}
                      className="flex-[2] py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl"
                    >
                      تأكيد الدفع
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "renew" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">🔄 تجديد الاشتراك</h2>

            {/* Payment Info - Admin Wallet Numbers */}
            <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-4">
              <h4 className="text-amber-400 font-bold mb-3">💳 معلومات الدفع</h4>
              <p className="text-gray-300 text-sm mb-3">حول المبلغ على الرقم التالي ثم اختر طريقة الدفع:</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                  <span className="text-gray-400 text-sm">🏦 إنستا باي</span>
                  <span className="text-white font-mono font-bold" dir="ltr">{instapayNumber}</span>
                </div>
                <div className="flex items-center justify-between bg-white/5 rounded-lg p-3">
                  <span className="text-gray-400 text-sm">📱 المحفظة الإلكترونية</span>
                  <span className="text-white font-mono font-bold" dir="ltr">{walletNumber}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {([1, 3, 6, 12] as const).map((months) => (
                <button
                  key={months}
                  onClick={() => onRenew(months, paymentMethod, pricing[months])}
                  className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 p-6 rounded-xl border border-blue-500/30 hover:border-blue-400 transition-all"
                >
                  <div className="text-3xl font-bold text-white">{months}</div>
                  <div className="text-gray-300">{months === 1 ? "شهر" : months === 12 ? "سنة" : "شهور"}</div>
                  <div className="text-green-400 font-bold mt-2 text-xl">
                    {fmtEGP(pricing[months])}
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <label className="block text-gray-300 text-sm mb-3">اختر طريقة الدفع اللي استخدمتها</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod("instapay")}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    paymentMethod === "instapay"
                      ? "border-blue-500 bg-blue-500/20"
                      : "border-white/20"
                  }`}
                >
                  <span className="text-3xl">🏦</span>
                  <div className="text-right">
                    <div className="text-white font-bold">إنستا باي</div>
                    <div className="text-gray-400 text-xs">تحويل فوري</div>
                  </div>
                </button>
                <button
                  onClick={() => setPaymentMethod("wallet")}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    paymentMethod === "wallet"
                      ? "border-orange-500 bg-orange-500/20"
                      : "border-white/20"
                  }`}
                >
                  <span className="text-3xl">📱</span>
                  <div className="text-right">
                    <div className="text-white font-bold">المحفظة</div>
                    <div className="text-gray-400 text-xs">فودافون كاش</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">🔔 الإشعارات</h2>
            
            {playerNotifications.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🔕</span>
                <p className="text-gray-400">لا توجد إشعارات</p>
              </div>
            ) : (
              playerNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`bg-white/5 backdrop-blur rounded-xl p-4 border ${
                    notif.read ? "border-white/10" : "border-blue-500/50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">
                      {notif.type === "sms" ? "📱" : "📧"}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-white font-bold">{notif.title}</h4>
                        <span className="text-gray-500 text-xs">{formatDateTime(notif.sentAt)}</span>
                      </div>
                      <p className="text-gray-300 text-sm">{notif.body}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">👤 الملف الشخصي</h2>

            <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                  <span className="text-4xl">💪</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{player.name}</h3>
                  <p className="text-gray-400">عضو منذ {formatDate(player.createdAt)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">📱 رقم الموبايل</span>
                  <span className="text-white font-mono" dir="ltr">{player.phone}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">📧 البريد الإلكتروني</span>
                  <span className="text-white font-mono text-sm" dir="ltr">{player.email}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">🔑 كود الاشتراك</span>
                  <span className="text-white font-mono font-bold" dir="ltr">{player.code}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-white/10">
        <div className="max-w-4xl mx-auto flex justify-around">
          {[
            { id: "home", icon: "🏠", label: "الرئيسية" },
            { id: "offers", icon: "🎁", label: "العروض" },
            { id: "renew", icon: "🔄", label: "تجديد" },
            { id: "notifications", icon: "🔔", label: "الإشعارات" },
            { id: "profile", icon: "👤", label: "حسابي" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors ${
                activeTab === tab.id
                  ? "text-orange-500"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
