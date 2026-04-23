import { useState } from "react";
import { isValidPhone } from "../utils/helpers";

interface LoginFormProps {
  gymName: string;
  onLogin: (phone: string, code: string) => void;
  onBack: () => void;
  error?: string;
}

export function LoginForm({ gymName, onLogin, onBack, error }: LoginFormProps) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setLocalError("رقم الموبايل مطلوب");
      return;
    }
    if (!isValidPhone(phone)) {
      setLocalError("رقم موبايل غير صحيح");
      return;
    }
    if (!code.trim()) {
      setLocalError("كود الاشتراك مطلوب");
      return;
    }
    setLocalError("");
    onLogin(phone.trim(), code.trim().toUpperCase());
  };

  const displayError = error || localError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col">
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
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-4xl">👤</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white text-center mb-1">
              مرحباً بعودتك!
            </h2>
            <p className="text-orange-400 text-center mb-2 text-sm">{gymName}</p>
            <p className="text-gray-400 text-center mb-8 text-sm">
              سجل دخولك برقم الموبايل وكود الاشتراك
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  رقم الموبايل
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  dir="ltr"
                  className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors text-left"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  كود الاشتراك
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="GYM-XXXX-XXXX"
                  dir="ltr"
                  className="w-full px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition-colors text-left uppercase"
                />
                <p className="text-gray-500 text-xs mt-1">
                  الكود اللي وصلك على الموبايل أو الإيميل
                </p>
              </div>

              {displayError && (
                <div className="bg-red-500/20 border border-red-500 rounded-xl p-3 text-red-300 text-sm text-center">
                  {displayError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                تسجيل الدخول
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                نسيت كود الاشتراك؟{" "}
                <button className="text-blue-400 hover:text-blue-300">
                  أرسله لي مرة تانية
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
