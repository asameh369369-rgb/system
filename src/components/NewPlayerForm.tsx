import { useState } from "react";
import { isValidEmail, isValidPhone } from "../utils/helpers";

interface NewPlayerFormProps {
  gymName: string;
  pricing: { 1: number; 3: number; 6: number; 12: number };
  instapayNumber: string;
  walletNumber: string;
  onSubmit: (data: {
    name: string;
    phone: string;
    email: string;
    durationMonths: number;
    paymentMethod: "instapay" | "wallet";
  }) => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function NewPlayerForm({ gymName, pricing, instapayNumber, walletNumber, onSubmit, onBack, isLoading }: NewPlayerFormProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [durationMonths, setDurationMonths] = useState<1 | 3 | 6 | 12>(1);
  const [paymentMethod, setPaymentMethod] = useState<"instapay" | "wallet">("instapay");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "الاسم مطلوب";
    if (!phone.trim()) newErrors.phone = "رقم الموبايل مطلوب";
    else if (!isValidPhone(phone)) newErrors.phone = "رقم موبايل غير صحيح";
    if (!email.trim()) newErrors.email = "البريد الإلكتروني مطلوب";
    else if (!isValidEmail(email)) newErrors.email = "بريد إلكتروني غير صحيح";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = () => {
    onSubmit({ name, phone, email, durationMonths, paymentMethod });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 flex flex-col">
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

      {/* Progress */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-center gap-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? "bg-green-500 text-white" : "bg-gray-700 text-gray-400"}`}>
            1
          </div>
          <div className={`h-1 w-20 rounded ${step >= 2 ? "bg-green-500" : "bg-gray-700"}`} />
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? "bg-green-500 text-white" : "bg-gray-700 text-gray-400"}`}>
            2
          </div>
        </div>
        <div className="flex justify-center gap-16 mt-2 text-sm text-gray-400">
          <span>البيانات</span>
          <span>الدفع</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 pb-8">
        <div className="max-w-md mx-auto">
          {step === 1 && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-white text-center mb-2">
                🆕 تسجيل لاعب جديد
              </h2>
              <p className="text-gray-400 text-center mb-6 text-sm">في {gymName}</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">الاسم بالكامل</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="محمد أحمد"
                    className={`w-full px-4 py-3 bg-white/10 border-2 ${errors.name ? "border-red-500" : "border-white/20"} rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:outline-none transition-colors`}
                  />
                  {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">رقم الموبايل</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01012345678"
                    dir="ltr"
                    className={`w-full px-4 py-3 bg-white/10 border-2 ${errors.phone ? "border-red-500" : "border-white/20"} rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:outline-none transition-colors text-left`}
                  />
                  {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
                  <p className="text-gray-500 text-xs mt-1">سيتم إرسال كود الاشتراك على هذا الرقم</p>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm mb-2">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    dir="ltr"
                    className={`w-full px-4 py-3 bg-white/10 border-2 ${errors.email ? "border-red-500" : "border-white/20"} rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:outline-none transition-colors text-left`}
                  />
                  {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
                  <p className="text-gray-500 text-xs mt-1">سيتم إرسال كود الاشتراك على الإيميل أيضاً</p>
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity mt-6"
                >
                  التالي ←
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl">
              <h2 className="text-2xl font-bold text-white text-center mb-6">
                💳 اختر باقتك
              </h2>

              {/* Duration Selection */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {([1, 3, 6, 12] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setDurationMonths(m)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      durationMonths === m
                        ? "border-green-500 bg-green-500/20"
                        : "border-white/20 bg-white/5 hover:border-white/40"
                    }`}
                  >
                    <div className="text-2xl font-bold text-white">{m}</div>
                    <div className="text-gray-300 text-sm">{m === 1 ? "شهر" : m === 12 ? "سنة" : "شهور"}</div>
                    <div className="text-green-400 font-bold mt-1">{pricing[m as 1 | 3 | 6 | 12]} ج.م</div>
                  </button>
                ))}
              </div>

              {/* Payment Info - Admin Wallet Numbers */}
              <div className="mb-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-4">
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

              {/* Payment Method */}
              <div className="mb-6">
                <label className="block text-gray-300 text-sm mb-3">اختر طريقة الدفع اللي استخدمتها</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod("instapay")}
                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                      paymentMethod === "instapay"
                        ? "border-blue-500 bg-blue-500/20"
                        : "border-white/20 bg-white/5 hover:border-white/40"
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
                        : "border-white/20 bg-white/5 hover:border-white/40"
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

              {/* Summary */}
              <div className="bg-white/5 rounded-xl p-4 mb-6">
                <div className="flex justify-between text-gray-300 mb-2">
                  <span>الاسم:</span>
                  <span className="text-white">{name}</span>
                </div>
                <div className="flex justify-between text-gray-300 mb-2">
                  <span>الموبايل:</span>
                  <span className="text-white" dir="ltr">{phone}</span>
                </div>
                <div className="flex justify-between text-gray-300 mb-2">
                  <span>المدة:</span>
                  <span className="text-white">{durationMonths} {durationMonths === 1 ? "شهر" : durationMonths === 12 ? "سنة" : "شهور"}</span>
                </div>
                <hr className="border-white/10 my-3" />
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-300">الإجمالي:</span>
                  <span className="text-green-400">{pricing[durationMonths]} ج.م</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 bg-gray-700 text-white font-bold rounded-xl hover:bg-gray-600 transition-colors"
                >
                  ← رجوع
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-[2] py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="animate-spin">⏳</span>
                      جاري التسجيل...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      تأكيد ودفع
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
