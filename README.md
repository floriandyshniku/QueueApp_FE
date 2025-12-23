# Queue App - React Frontend

Ky është frontend-i React (me Vite) për aplikacionin QueueApp - një aplikacion për menaxhimin e rradhës për biznese shërbimesh si berberët.

## Teknologjitë

- **React 19** me TypeScript
- **Vite** për build dhe dev server
- **React Router** për routing
- **Context API** për state management (authentication)

## Struktura e Projektit

```
src/
├── components/          # React komponente
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── BookingsTab.tsx
│   ├── ServiceTypesTab.tsx
│   ├── ServiceTypeModal.tsx
│   ├── BusinessesTab.tsx
│   └── Toast.tsx
├── contexts/           # React Contexts
│   └── AuthContext.tsx
├── services/           # API services
│   └── api.ts
├── types/              # TypeScript types/interfaces
│   └── index.ts
├── App.tsx             # Komponenti kryesor
└── main.tsx            # Entry point
```

## Instalim dhe Ekzekutim

1. **Instalo dependencies:**
   ```bash
   npm install
   ```

2. **Starto dev server:**
   ```bash
   npm run dev
   ```

3. **Build për production:**
   ```bash
   npm run build
   ```

## Konfigurimi

Aplikacioni është konfiguruar për të komunicuar me backend-in .NET në `http://localhost:5066`. 

Konfigurimi i proxy-së gjendet në `vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5066',
      changeOrigin: true,
    },
  },
}
```

Nëse backend-i yt ekzekuton në një port tjetër, ndrysho `target` në konfigurim.

## Features

### Për Bizneset (Business Users)
- ✅ Dashboard me statistika
- ✅ Menaxhim rezervimesh (Booking management)
- ✅ Menaxhim llojesh shërbimesh (Service Types)
- ✅ Aprovim dhe përfundim rezervimesh

### Për Klientët (Client Users)
- ✅ Dashboard për klientë
- ✅ Kërkim biznese me telefon ose emër
- ✅ Abonimin në biznese
- ✅ Lista e bizneseve ku janë abonuar

## API Integration

Të gjitha API calls janë organizuar në `src/services/api.ts`:
- `userApi` - User authentication dhe registration
- `bookingApi` - Booking management
- `serviceTypeApi` - Service type management
- `businessSubscriptionApi` - Business subscription për klientët

## Autentikimi

Aplikacioni përdor Context API për authentication state. User data ruhet në localStorage.

## Styling

Styling është në `src/index.css` me CSS variables për theme consistency.

## Shënime

- Frontend-i është i pavarur nga backend-i, por kërkon backend-in .NET për të funksionuar
- Backend-i duhet të jetë në ekzekutim për të testuar aplikacionin
- Për production, duhet të build-osh frontend-in dhe të shërbejsh file-at statikë nga backend-i ose nga një static file server
