# BookCamper

Platforma do rezerwacji kamperów - pełnostackowa aplikacja webowa umożliwiająca zarządzanie wypożyczalnią kamperów: przeglądanie pojazdów, rezerwacje online oraz panel administracyjny z dynamicznym cennikiem.

## Wymagania

- Node.js (v18+)
- MongoDB (lokalny lub zdalny)

## Instalacja i uruchomienie

### 1. Sklonuj repozytorium

```bash
git clone https://github.com/MaXeReK/bookcamper.git
cd bookcamper
```

### 2. Skonfiguruj backend

```bash
cd backend
npm install
cp .env.example .env
```

Uzupełnij plik `.env`:

```env
MONGODB_URI=mongodb://localhost:27017/bookcamper
JWT_SECRET=zmien_na_swoj_tajny_klucz
PORT=5000
```

Utwórz domyślne konto administratora:

```bash
node scripts/createAdmin.js
```

> Domyślne dane logowania: `admin@bookcamper.pl` / `Admin1234!` — zmień po pierwszym logowaniu.

Uruchom serwer deweloperski:

```bash
npm run dev
```

Serwer dostępny pod: `http://localhost:5000`

### 3. Skonfiguruj frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

Uruchom aplikację:

```bash
npm run dev
```

Aplikacja dostępna pod: `http://localhost:5173`

## Struktura projektu

```
BookCamper/
├── backend/
│   ├── models/          # Mongoose: User, Vehicle, Booking, PricingRule
│   ├── routes/          # REST API: /auth, /vehicles, /bookings, /users, /pricing-rules
│   ├── middleware/      # Autentykacja JWT, autoryzacja ról
│   ├── scripts/         # Skrypt tworzący konto admina
│   ├── uploads/         # Zdjęcia pojazdów
│   └── utils/           # Skrypty pomocnicze
└── frontend/
    ├── src/
    │   ├── pages/       # Zawiera strony projektu
    │   ├── components/  # Komponenty UI
    │   ├── hooks/       
    │   ├── services/    # API do połączenia z backendem
    │   └── utils/       # Zawiera pomocnicze pliki
    └── public/
```

## API — główne endpointy

| Metoda | Ścieżka | Opis |
|--------|---------|------|
| POST | `/api/v1/auth/register` | Rejestracja użytkownika |
| POST | `/api/v1/auth/login` | Logowanie |
| GET | `/api/v1/vehicles` | Lista pojazdów (z filtrowaniem dat) |
| POST | `/api/v1/bookings` | Utwórz rezerwację |
| GET | `/api/v1/bookings` | Lista rezerwacji (admin: wszystkie, user: własne) |
| GET | `/api/v1/pricing-rules` | Lista reguł cenowych |
