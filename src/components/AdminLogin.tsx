import { useState } from "react";

interface AdminLoginProps {
  onLogin: (username: string, password: string) => boolean;
  onBack: () => void;
}

export function AdminLogin({ onLogin, onBack }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("يرجى إدخال اسم المستخدم وكلمة المرور");
      return;
    }
    const success = onLogin(username, password);
    if (!success) {
      setError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="p-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
        >
          <span>→</span>
          <span>رجوع</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full flex items-center justify-center border-2 border-gray-600">
                <span className="text-4xl">🔐</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-2">
              لوحة التحكم
            </h2>
            <p className="text-gray-400 text-center mb-8">
              دخول المسؤولين فقط
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-gray-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500 rounded-xl p-3 text-red-300 text-sm text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-gray-700 to-gray-800 text-white font-bold rounded-xl hover:opacity-90 transition-opacity border border-gray-600"
              >
                دخول
              </button>
            </form>

            <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
              <p className="text-amber-300 text-sm text-center">
                ⚠️ للتجربة: اسم المستخدم: <span className="font-mono">admin</span> | كلمة المرور: <span className="font-mono">admin123</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
