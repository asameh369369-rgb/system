# 💪 FitZone GYM - نظام إدارة اشتراكات الجيم

## 📱 التطبيق ده إيه؟
تطبيق ويب تقدمي (PWA) لإدارة اشتراكات الجيم بشكل كامل. يقدر يتنزل على أي موبايل زي الأبلكيشن العادي.

## ✨ المميزات

### 👤 للاعبين:
- تسجيل جديد برقم الموبايل + الإيميل
- استلام كود اشتراك فوري
- تسجيل الدخول بالكود
- متابعة حالة الاشتراك (شريط الأيام المتبقية)
- تجديد الاشتراك
- الاشتراك في العروض
- إشعارات فورية
- الدفع عبر إنستا باي أو المحفظة الإلكترونية

### 🔐 للمسؤول (Admin):
- لوحة تحكم كاملة
- إضافة/حذف/تعديل العروض
- إدارة اللاعبين (بحث + حذف)
- تغيير أسعار الاشتراكات
- تغيير أرقام الدفع (إنستا باي + المحفظة)
- إشعارات جماعية تلقائية عند أي تغيير
- سجل المعاملات المالية

## 🏗️ البنية التقنية

```
src/
├── config/
│   └── firebase.ts          # إعدادات Firebase
├── services/
│   ├── auth.ts              # Firebase Authentication
│   └── firestore.ts         # Firestore CRUD operations
├── context/
│   ├── AuthContext.tsx      # Auth state management
│   └── AppContext.tsx       # App data state management
├── validators/
│   └── index.ts             # Validation functions
├── components/
│   ├── LandingPage.tsx      # صفحة الهبوط
│   ├── NewPlayerForm.tsx    # تسجيل لاعب جديد
│   ├── LoginForm.tsx        # تسجيل دخول
│   ├── PlayerDashboard.tsx  # لوحة تحكم اللاعب
│   ├── AdminLogin.tsx       # دخول المسؤول
│   ├── AdminDashboard.tsx   # لوحة تحكم المسؤول
│   ├── SplashScreen.tsx     # شاشة التحميل
│   ├── InstallBanner.tsx    # بانر تثبيت التطبيق
│   └── ToastContainer.tsx   # الإشعارات
├── hooks/
│   ├── usePersistedState.ts # localStorage persistence
│   └── useToasts.ts         # Toast notifications
├── utils/
│   └── helpers.ts           # Helper functions
├── types.ts                 # TypeScript types
└── App.tsx                  # Main app component
```

## 🔥 ربط Firebase (اختياري لكن موصى به)

### الخطوة 1: إنشاء مشروع Firebase
1. روح https://console.firebase.google.com
2. اعمل مشروع جديد
3. فعّل **Firestore Database** (Start in test mode)
4. فعّل **Authentication** > Email/Password

### الخطوة 2: إعداد التطبيق
1. انسخ `.env.example` لـ `.env`
2. غيّر القيم ببيانات مشروعك

### الخطوة 3: قواعد Firestore
في Firestore Rules، استخدم:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Admin only collections
    match /settings/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /payments/{doc} {
      allow read, write: if request.auth != null;
    }
    
    // Players
    match /players/{doc} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if request.auth != null;
    }
    
    // Offers
    match /offers/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Transactions
    match /transactions/{doc} {
      allow read: if request.auth != null || resource.data.playerId == request.auth.uid;
      allow write: if request.auth != null;
    }
    
    // Notifications
    match /notifications/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 📲 تثبيت كتطبيق موبايل

### Android (Chrome):
1. افتح الموقع في Chrome
2. هتظهر رسالة "Add to Home Screen"
3. أو اضغط ⋮ > "Install app"

### iOS (Safari):
1. افتح الموقع في Safari
2. اضغط زر المشاركة 📤
3. اختار "Add to Home Screen"

## 🔐 الأمان

### الحالي (LocalStorage):
- ✅ شغال من غير إعدادات
- ❌ البيانات على المتصفح فقط
- ❌ مفيش multi-user حقيقي

### مع Firebase:
- ✅ بيانات في السحابة
- ✅ أمان Firebase Auth
- ✅ multi-user حقيقي
- ✅ offline support (Firestore persistence)

## 🎯 بيانات التجربة

**لاعب موجود:**
- موبايل: `01001234567`
- كود: `GYM-DEMO-1234`

**المسؤول:**
- اسم المستخدم: `admin`
- كلمة المرور: `admin123`

## 🚀 التشغيل المحلي

```bash
npm install
npm run dev
```

## 📦 البناء

```bash
npm run build
```

## 📝 ملاحظات مهمة

1. **الدفع**: النظام بيستخدم تأكيد يدوي - اللاعب بيحول على رقم الأدمن والأدمن بيأكد
2. **الإشعارات**: كل تغيير من الأدمن بيوصل إشعار فوري لكل اللاعبين
3. **الأسعار**: الأدمن يقدر يغير أسعار الاشتراك من الإعدادات
4. **PWA**: التطبيق بيتحمل بالكامل على الموبايل وبيشتغل offline
