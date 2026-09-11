# 💰 Finans ve Muhasebe Yönetim Sistemi

React + TypeScript + Vite + Tailwind CSS ile geliştirilmiş, modern ve profesyonel bir finans yönetim platformu.

## 🎯 Özellikler

### ✅ Mevcut Özellikler
- **Hesap Yönetimi**: Banka hesapları, kredi kartları, nakit ve tasarruf hesaplarını yönetin
- **Hesap Kartları**: Modern, renkli kartlarda hesap adı, tip ve bakiye gösterimi
- **Ekle/Düzenle Modali**: Kolay hesap ekleme ve düzenleme
- **Modern Arayüz**: Tailwind CSS ile tasarlanan temiz ve profesyonel tasarım
- **Lucide React İkonları**: Güzel ve tutarlı ikonlar
- **Dexie Database**: IndexedDB tabanlı yerel veri saklama

## 🚀 Hızlı Başlangıç

### Kurulum
```bash
cd Finance-and-Accounting-Management-System
npm install
npm run dev
```

Tarayıcıda açın: `http://localhost:5173/`

## 📦 Teknolojiler

- React 18 + TypeScript
- Vite 7 (Lightning-fast build tool)
- Tailwind CSS v4
- Lucide React Icons
- Dexie.js (IndexedDB wrapper)

## 📁 Proje Yapısı

```
src/
├── components/        # React bileşenleri
├── pages/            # Sayfa bileşenleri
├── db/              # Veritabanı tanımları
├── Layout.tsx       # Ana layout
└── App.tsx         # Ana component
```

## 🎯 Hedefler

### Faz 1: ✅ Tamamlandı
- Hesap yönetimi sistemi
- Modern UI tasarımı
- Local database setup

### Faz 2: 🚧 Devam Ediyor
- İşlem kaydı sistemi
- Müşteri yönetimi
- Finansal analizler

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
