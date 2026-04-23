import { useState } from "react";
import { Player, Offer, Transaction, GymSettings } from "../types";
import { diffDays, fmtEGP, formatDate, todayISO, formatDateTime } from "../utils/helpers";

interface AdminDashboardProps {
  players: Player[];
  offers: Offer[];
  transactions: Transaction[];
  gymSettings: GymSettings;
  onAddOffer: (offer: Omit<Offer, "id">) => void;
  onDeleteOffer: (id: string) => void;
  onToggleOffer: (id: string) => void;
  onDeletePlayer: (id: string) => void;
  onUpdateSettings: (settings: GymSettings) => void;
  onLogout: () => void;
}

export function AdminDashboard({
  players,
  offers,
  transactions,
  gymSettings,
  onAddOffer,
  onDeleteOffer,
  onToggleOffer,
  onDeletePlayer,
  onUpdateSettings,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "players" | "offers" | "transactions" | "settings">("overview");
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Settings form
  const [settingsForm, setSettingsForm] = useState({
    gymName: gymSettings.gymName,
    gymLogo: gymSettings.gymLogo,
    phone: gymSettings.phone,
    address: gymSettings.address,
    workingHours: gymSettings.workingHours,
    instapayNumber: gymSettings.instapayNumber,
    walletNumber: gymSettings.walletNumber,
    pricing: { ...gymSettings.pricing },
  });

  // New Offer Form
  const [newOffer, setNewOffer] = useState({
    title: "",
    desc: "",
    months: 3,
    priceEGP: 1000,
    originalPrice: 1500,
    startsAt: todayISO(),
    endsAt: "",
  });

  const today = todayISO();
  const activePlayers = players.filter((p) => p.status === "active").length;
  const expiringPlayers = players.filter((p) => p.status === "expiring").length;
  const expiredPlayers = players.filter((p) => p.status === "expired").length;

  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const monthlyRevenue = transactions
    .filter((t) => t.createdAt.startsWith(today.slice(0, 7)))
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredPlayers = players.filter(
    (p) =>
      p.name.includes(searchQuery) ||
      p.phone.includes(searchQuery) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddOffer = () => {
    if (!newOffer.title || !newOffer.desc || !newOffer.endsAt) {
      alert("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    onAddOffer({
      title: newOffer.title,
      desc: newOffer.desc,
      months: newOffer.months,
      priceEGP: newOffer.priceEGP,
      originalPrice: newOffer.originalPrice,
      startsAt: newOffer.startsAt,
      endsAt: newOffer.endsAt,
      active: true,
    });
    setNewOffer({
      title: "",
      desc: "",
      months: 3,
      priceEGP: 1000,
      originalPrice: 1500,
      startsAt: todayISO(),
      endsAt: "",
    });
    setShowAddOffer(false);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-xl">💪</span>
            </div>
            <div>
              <h1 className="text-white font-bold">{gymSettings.gymName}</h1>
              <p className="text-gray-500 text-sm">لوحة تحكم المسؤول</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
          >
            🚪 خروج
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-slate-800/50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {[
              { id: "overview", label: "نظرة عامة", icon: "📊" },
              { id: "players", label: "اللاعبين", icon: "👥" },
              { id: "offers", label: "العروض", icon: "🎁" },
              { id: "transactions", label: "المعاملات", icon: "💳" },
              { id: "settings", label: "الإعدادات", icon: "⚙️" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-orange-500 border-b-2 border-orange-500"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30">
                <div className="text-3xl mb-2">👥</div>
                <div className="text-3xl font-bold text-white">{activePlayers}</div>
                <div className="text-green-400">مشتركين نشطين</div>
              </div>
              <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl p-6 border border-amber-500/30">
                <div className="text-3xl mb-2">⚠️</div>
                <div className="text-3xl font-bold text-white">{expiringPlayers}</div>
                <div className="text-amber-400">ينتهي قريباً</div>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-6 border border-red-500/30">
                <div className="text-3xl mb-2">❌</div>
                <div className="text-3xl font-bold text-white">{expiredPlayers}</div>
                <div className="text-red-400">اشتراك منتهي</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl p-6 border border-blue-500/30">
                <div className="text-3xl mb-2">💰</div>
                <div className="text-3xl font-bold text-white">{fmtEGP(monthlyRevenue)}</div>
                <div className="text-blue-400">إيرادات الشهر</div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-white font-bold mb-4">📈 ملخص الإيرادات</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">إجمالي الإيرادات</span>
                    <span className="text-white font-bold">{fmtEGP(totalRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">إيرادات هذا الشهر</span>
                    <span className="text-green-400 font-bold">{fmtEGP(monthlyRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">عدد المعاملات</span>
                    <span className="text-white">{transactions.length}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-white font-bold mb-4">🎯 العروض النشطة</h3>
                <div className="space-y-3">
                  {offers.filter((o) => o.active).length === 0 ? (
                    <p className="text-gray-500">لا توجد عروض نشطة</p>
                  ) : (
                    offers
                      .filter((o) => o.active)
                      .slice(0, 3)
                      .map((offer) => (
                        <div key={offer.id} className="flex justify-between items-center">
                          <span className="text-white">{offer.title}</span>
                          <span className="text-green-400">{fmtEGP(offer.priceEGP)}</span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>

            {/* Recent Players */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold mb-4">👤 آخر المشتركين</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-gray-400 text-sm">
                      <th className="text-right pb-3">الاسم</th>
                      <th className="text-right pb-3">الموبايل</th>
                      <th className="text-right pb-3">الكود</th>
                      <th className="text-right pb-3">الحالة</th>
                      <th className="text-right pb-3">ينتهي</th>
                    </tr>
                  </thead>
                  <tbody className="text-white">
                    {players.slice(0, 5).map((player) => (
                      <tr key={player.id} className="border-t border-white/5">
                        <td className="py-3">{player.name}</td>
                        <td className="py-3 font-mono" dir="ltr">{player.phone}</td>
                        <td className="py-3 font-mono text-sm" dir="ltr">{player.code}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              player.status === "active"
                                ? "bg-green-500/20 text-green-400"
                                : player.status === "expiring"
                                ? "bg-amber-500/20 text-amber-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {player.status === "active" ? "نشط" : player.status === "expiring" ? "قريب" : "منتهي"}
                          </span>
                        </td>
                        <td className="py-3 text-gray-400">{formatDate(player.endDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "players" && (
          <div className="space-y-4">
            {/* Search */}
            <div className="flex gap-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالاسم أو الموبايل أو الكود..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Players Table */}
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr className="text-gray-400 text-sm">
                      <th className="text-right p-4">الاسم</th>
                      <th className="text-right p-4">الموبايل</th>
                      <th className="text-right p-4">الإيميل</th>
                      <th className="text-right p-4">الكود</th>
                      <th className="text-right p-4">الحالة</th>
                      <th className="text-right p-4">تاريخ الانتهاء</th>
                      <th className="text-right p-4">المتبقي</th>
                      <th className="text-right p-4">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="text-white">
                    {filteredPlayers.map((player) => {
                      const daysLeft = diffDays(player.endDate, today);
                      return (
                        <tr key={player.id} className="border-t border-white/5 hover:bg-white/5">
                          <td className="p-4 font-bold">{player.name}</td>
                          <td className="p-4 font-mono" dir="ltr">{player.phone}</td>
                          <td className="p-4 font-mono text-sm text-gray-400" dir="ltr">{player.email}</td>
                          <td className="p-4">
                            <code className="bg-slate-700 px-2 py-1 rounded text-sm">{player.code}</code>
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                player.status === "active"
                                  ? "bg-green-500/20 text-green-400"
                                  : player.status === "expiring"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : "bg-red-500/20 text-red-400"
                              }`}
                            >
                              {player.status === "active" ? "نشط" : player.status === "expiring" ? "ينتهي قريباً" : "منتهي"}
                            </span>
                          </td>
                          <td className="p-4 text-gray-400">{formatDate(player.endDate)}</td>
                          <td className="p-4">
                            <span className={daysLeft > 7 ? "text-green-400" : daysLeft > 0 ? "text-amber-400" : "text-red-400"}>
                              {daysLeft > 0 ? `${daysLeft} يوم` : "انتهى"}
                            </span>
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من حذف ${player.name}؟`)) {
                                  onDeletePlayer(player.id);
                                }
                              }}
                              className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                            >
                              🗑️ حذف
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "offers" && (
          <div className="space-y-4">
            {/* Add Offer Button */}
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddOffer(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                ➕ إضافة عرض جديد
              </button>
            </div>

            {/* Offers Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`rounded-xl p-6 border ${
                    offer.active
                      ? "bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30"
                      : "bg-white/5 border-white/10 opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-white">{offer.title}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        offer.active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {offer.active ? "نشط" : "متوقف"}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">{offer.desc}</p>
                  <div className="flex items-baseline gap-2 mb-4">
                    {offer.originalPrice && (
                      <span className="text-gray-500 line-through">{fmtEGP(offer.originalPrice)}</span>
                    )}
                    <span className="text-2xl font-bold text-green-400">{fmtEGP(offer.priceEGP)}</span>
                    <span className="text-gray-400 text-sm">/ {offer.months} شهور</span>
                  </div>
                  <div className="text-gray-500 text-sm mb-4">
                    {formatDate(offer.startsAt)} - {formatDate(offer.endsAt)}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onToggleOffer(offer.id)}
                      className={`flex-1 py-2 rounded-lg transition-colors ${
                        offer.active
                          ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                          : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      }`}
                    >
                      {offer.active ? "⏸️ إيقاف" : "▶️ تفعيل"}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("هل أنت متأكد من حذف هذا العرض؟")) {
                          onDeleteOffer(offer.id);
                        }
                      }}
                      className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Offer Modal */}
            {showAddOffer && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                <div className="bg-slate-800 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                  <h3 className="text-xl font-bold text-white mb-6">➕ إضافة عرض جديد</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">عنوان العرض</label>
                      <input
                        type="text"
                        value={newOffer.title}
                        onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                        placeholder="عرض رمضان المميز"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm mb-2">وصف العرض</label>
                      <textarea
                        value={newOffer.desc}
                        onChange={(e) => setNewOffer({ ...newOffer, desc: e.target.value })}
                        placeholder="اشترك الآن واحصل على خصم 30% + تدريب شخصي مجاني"
                        rows={3}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">المدة (شهور)</label>
                        <input
                          type="number"
                          value={newOffer.months}
                          onChange={(e) => setNewOffer({ ...newOffer, months: parseInt(e.target.value) || 1 })}
                          min={1}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">السعر (ج.م)</label>
                        <input
                          type="number"
                          value={newOffer.priceEGP}
                          onChange={(e) => setNewOffer({ ...newOffer, priceEGP: parseInt(e.target.value) || 0 })}
                          min={0}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-300 text-sm mb-2">السعر الأصلي قبل الخصم (اختياري)</label>
                      <input
                        type="number"
                        value={newOffer.originalPrice}
                        onChange={(e) => setNewOffer({ ...newOffer, originalPrice: parseInt(e.target.value) || 0 })}
                        min={0}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">تاريخ البداية</label>
                        <input
                          type="date"
                          value={newOffer.startsAt}
                          onChange={(e) => setNewOffer({ ...newOffer, startsAt: e.target.value })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">تاريخ النهاية</label>
                        <input
                          type="date"
                          value={newOffer.endsAt}
                          onChange={(e) => setNewOffer({ ...newOffer, endsAt: e.target.value })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowAddOffer(false)}
                      className="flex-1 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={handleAddOffer}
                      className="flex-[2] py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl"
                    >
                      ✓ إضافة العرض
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "transactions" && (
          <div className="space-y-4">
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr className="text-gray-400 text-sm">
                      <th className="text-right p-4">التاريخ</th>
                      <th className="text-right p-4">اللاعب</th>
                      <th className="text-right p-4">النوع</th>
                      <th className="text-right p-4">طريقة الدفع</th>
                      <th className="text-right p-4">المبلغ</th>
                      <th className="text-right p-4">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="text-white">
                    {transactions.map((tx) => {
                      const player = players.find((p) => p.id === tx.playerId);
                      return (
                        <tr key={tx.id} className="border-t border-white/5 hover:bg-white/5">
                          <td className="p-4 text-gray-400">{formatDateTime(tx.createdAt)}</td>
                          <td className="p-4">{player?.name || "غير معروف"}</td>
                          <td className="p-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                tx.type === "renewal"
                                  ? "bg-blue-500/20 text-blue-400"
                                  : tx.type === "offer"
                                  ? "bg-purple-500/20 text-purple-400"
                                  : "bg-green-500/20 text-green-400"
                              }`}
                            >
                              {tx.type === "renewal" ? "تجديد" : tx.type === "offer" ? "عرض" : "اشتراك جديد"}
                            </span>
                          </td>
                          <td className="p-4">
                            {tx.method === "instapay" ? "🏦 إنستا باي" : "📱 المحفظة"}
                          </td>
                          <td className="p-4 font-bold text-green-400">{fmtEGP(tx.amount)}</td>
                          <td className="p-4 text-gray-400">{tx.note || "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">⚙️ إعدادات الجيم</h2>

            {/* Gym Info */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">🏋️ معلومات الجيم</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">اسم الجيم</label>
                  <input
                    type="text"
                    value={settingsForm.gymName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, gymName: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">شعار الجيم (إيموجي)</label>
                  <input
                    type="text"
                    value={settingsForm.gymLogo}
                    onChange={(e) => setSettingsForm({ ...settingsForm, gymLogo: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center text-2xl"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">رقم التليفون</label>
                  <input
                    type="tel"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    dir="ltr"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-left"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">العنوان</label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-gray-300 text-sm mb-2">ساعات العمل</label>
                  <input
                    type="text"
                    value={settingsForm.workingHours}
                    onChange={(e) => setSettingsForm({ ...settingsForm, workingHours: e.target.value })}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            {/* Payment Numbers */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">💳 أرقام الدفع والمحافظ</h3>
              <p className="text-gray-400 text-sm mb-4">الأرقام دي اللي اللاعبين هيدفعوا عليها</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">🏦 رقم إنستا باي</label>
                  <input
                    type="tel"
                    value={settingsForm.instapayNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, instapayNumber: e.target.value })}
                    dir="ltr"
                    placeholder="010xxxxxxxx"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-left"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">📱 رقم المحفظة الإلكترونية</label>
                  <input
                    type="tel"
                    value={settingsForm.walletNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, walletNumber: e.target.value })}
                    dir="ltr"
                    placeholder="010xxxxxxxx"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-left"
                  />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">💰 أسعار الاشتراكات</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">شهر واحد</label>
                  <input
                    type="number"
                    value={settingsForm.pricing[1]}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pricing: { ...settingsForm.pricing, 1: parseInt(e.target.value) || 0 } })}
                    min={0}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center"
                  />
                  <p className="text-gray-500 text-xs mt-1">ج.م</p>
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">3 شهور</label>
                  <input
                    type="number"
                    value={settingsForm.pricing[3]}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pricing: { ...settingsForm.pricing, 3: parseInt(e.target.value) || 0 } })}
                    min={0}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center"
                  />
                  <p className="text-gray-500 text-xs mt-1">ج.م</p>
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">6 شهور</label>
                  <input
                    type="number"
                    value={settingsForm.pricing[6]}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pricing: { ...settingsForm.pricing, 6: parseInt(e.target.value) || 0 } })}
                    min={0}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center"
                  />
                  <p className="text-gray-500 text-xs mt-1">ج.م</p>
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">12 شهر</label>
                  <input
                    type="number"
                    value={settingsForm.pricing[12]}
                    onChange={(e) => setSettingsForm({ ...settingsForm, pricing: { ...settingsForm.pricing, 12: parseInt(e.target.value) || 0 } })}
                    min={0}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-center"
                  />
                  <p className="text-gray-500 text-xs mt-1">ج.م</p>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={() => {
                  onUpdateSettings({
                    gymName: settingsForm.gymName,
                    gymLogo: settingsForm.gymLogo,
                    phone: settingsForm.phone,
                    address: settingsForm.address,
                    workingHours: settingsForm.workingHours,
                    instapayNumber: settingsForm.instapayNumber,
                    walletNumber: settingsForm.walletNumber,
                    pricing: { ...settingsForm.pricing },
                  });
                }}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                💾 حفظ الإعدادات
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
