interface LandingPageProps {
  gymName: string;
  logo: string;
  onNewPlayer: () => void;
  onExistingPlayer: () => void;
  onAdminLogin: () => void;
}

export function LandingPage({
  gymName,
  logo,
  onNewPlayer,
  onExistingPlayer,
  onAdminLogin,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex flex-col">
      {/* Status Bar Spacer */}
      <div className="status-bar-spacer" />
      
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Logo */}
        <div className="mb-6 animate-bounce-slow">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-500/30">
            <span className="text-5xl">{logo}</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-5xl font-black text-white text-center mb-3">
          <span className="bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
            {gymName}
          </span>
        </h1>
        <p className="text-base text-gray-300 text-center mb-10 max-w-md px-4">
          نظام إدارة الاشتراكات الذكي - سجل الآن واحصل على كود اشتراكك الفوري
        </p>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-4 w-full max-w-lg px-4">
          {/* New Player Card */}
          <button
            onClick={onNewPlayer}
            className="group bg-gradient-to-br from-green-500/90 to-emerald-600/90 p-6 rounded-2xl shadow-xl hover:shadow-green-500/30 touch-feedback text-right"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-3xl">🆕</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">لاعب جديد</h2>
                <p className="text-green-100 text-sm">سجل اشتراكك الأول</p>
              </div>
            </div>
            <ul className="text-green-100 text-xs space-y-1.5 mr-2">
              <li>✓ احصل على كود اشتراك فوري</li>
              <li>✓ استلم الكود على الموبايل والإيميل</li>
              <li>✓ اشترك في العروض الحصرية</li>
            </ul>
          </button>

          {/* Existing Player Card */}
          <button
            onClick={onExistingPlayer}
            className="group bg-gradient-to-br from-blue-500/90 to-indigo-600/90 p-6 rounded-2xl shadow-xl hover:shadow-blue-500/30 touch-feedback text-right"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-3xl">👤</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">لاعب مسجل</h2>
                <p className="text-blue-100 text-sm">تسجيل الدخول</p>
              </div>
            </div>
            <ul className="text-blue-100 text-xs space-y-1.5 mr-2">
              <li>✓ تابع حالة اشتراكك</li>
              <li>✓ جدد اشتراكك بضغطة</li>
              <li>✓ اطلع على العروض الجديدة</li>
            </ul>
          </button>
        </div>


      </div>

      {/* Admin Link */}
      <div className="p-4 text-center pb-8">
        <button
          onClick={onAdminLogin}
          className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
        >
          🔐 دخول المسؤول
        </button>
      </div>
    </div>
  );
}
