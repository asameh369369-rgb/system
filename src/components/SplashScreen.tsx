interface SplashScreenProps {
  gymName: string;
  logo: string;
}

export function SplashScreen({ gymName, logo }: SplashScreenProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900">
      {/* Animated Logo */}
      <div className="relative mb-8">
        <div className="w-28 h-28 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-orange-500/40 animate-pulse-glow">
          <span className="text-6xl">{logo}</span>
        </div>
        {/* Glow effect */}
        <div className="absolute inset-0 w-28 h-28 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl blur-xl opacity-30 animate-pulse" />
      </div>

      {/* App Name */}
      <h1 className="text-3xl font-black text-white mb-2 animate-fade-in">
        {gymName}
      </h1>
      <p className="text-gray-400 text-sm mb-12 animate-fade-in">
        نظام إدارة الاشتراكات الذكي
      </p>

      {/* Loading Spinner */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
        <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>

      {/* Version */}
      <div className="absolute bottom-8 text-gray-600 text-xs">
        الإصدار 2.0
      </div>
    </div>
  );
}
