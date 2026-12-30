# TaskFlow

Aplikasi manajemen task sederhana untuk tim: login, kelola task, pantau deadline, dan tanya jawab tentang data task lewat AI Assistant.

Dibuat untuk Technical Test Fullstack Developer Intern PT Moonlay Technologies.

## Fitur

- **Halaman depan** dengan papan task contoh yang bisa dicoba tanpa login.
- **Login dan pendaftaran akun** dengan JWT.
- **Task:** lihat, tambah, edit, hapus, dan ubah status (Todo, In Progress, Done). Setiap task punya judul, deskripsi, status, deadline, dan assignee.
- **Assignee** dipilih dari daftar user yang diambil dari API.
- **Tabel dan papan:** task bisa dilihat sebagai tabel, atau sebagai papan yang kartunya digeser untuk mengubah status.
- **Pencarian, filter, urutan, dan pagination** pada daftar task.
- **Pencarian cepat** (`Ctrl+K`): cari task, pindah halaman, atau bertanya ke AI Assistant dari halaman mana pun.
- **Dashboard:** jumlah task per status, deadline per hari, beban kerja tim, task terbaru, dan deadline terdekat.
- **Notifikasi** untuk task yang terlambat atau jatuh tempo hari ini.
- **AI Assistant** (bonus): chatbot yang menjawab pertanyaan dari data task di PostgreSQL. Task yang disebut di jawaban bisa diklik.
- **Responsif** untuk HP, tablet, dan laptop.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js 16 (React 19), TypeScript, Tailwind CSS 4 |
| Animasi dan geser kartu | Motion, dnd kit |
| Backend | Python, FastAPI, SQLAlchemy 2, Alembic |
| Database | PostgreSQL |
| Autentikasi | JWT (PyJWT), password di-hash dengan Argon2 |
| Chatbot | Google Gemini lewat library `google-genai` |

## Struktur folder

```
backend/
  app/
    routers/     endpoint HTTP
    services/    query task, fungsi untuk chatbot, dan alur chatbot
    models.py    tabel database
    schemas.py   bentuk dan validasi request/response
    seed.py      data contoh
  alembic/       migrasi database
  scripts/       pembuatan database
  tests/         test otomatis
frontend/
  src/app/         halaman dan penghubung ke backend
  src/components/  komponen tampilan
  src/lib/         pemanggilan API, tipe data, dan tanggal
docs/            ERD dan Postman collection
```

## Cara menjalankan

### Yang dibutuhkan

- PostgreSQL (diuji dengan versi 17)
- Python (diuji dengan versi 3.14)
- Node.js (diuji dengan versi 24)

Perintah di bawah ditulis untuk PowerShell di Windows. Di macOS atau Linux, ganti `.\.venv\Scripts\python.exe` dengan `.venv/bin/python`.

### 1. Siapkan backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cp .env.example .env
```

Buka `backend/.env`, lalu isi dua nilai yang masih `change_me`:

- `DATABASE_URL`: ganti `change_me` dengan password pilihan Anda untuk user database `taskflow`. Pakai huruf dan angka saja, karena karakter khusus harus ditulis dalam bentuk URL.
- `JWT_SECRET`: teks acak minimal 32 karakter. Bisa dibuat dengan perintah ini:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(48))"
```

### 2. Buat database dan isi data contoh

```powershell
.\.venv\Scripts\python.exe -m scripts.create_database
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m app.seed
```

Perintah pertama membuat user dan database sesuai `DATABASE_URL`. Perintah ini meminta password superuser `postgres`, yang dibuat saat PostgreSQL dipasang. Password itu tidak disimpan.

### 3. Jalankan backend

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app
```

Backend berjalan di http://127.0.0.1:8000. Dokumentasi interaktifnya ada di http://127.0.0.1:8000/docs.

### 4. Jalankan frontend

Buka terminal baru di folder project:

```powershell
cd frontend
npm ci
npm run dev
```

Buka http://localhost:3000.

Jika backend tidak berjalan di port 8000, salin `frontend/.env.example` menjadi `frontend/.env.local` dan ubah `BACKEND_URL`.

### 5. Login

| Email | Password |
|---|---|
| `john@example.com` | `taskflow-demo` |

User contoh lain memakai password yang sama: `budi@example.com`, `ani@example.com`, `devin@example.com`, `rizky@example.com`, dan `siti@example.com`.

Password ini berasal dari `SEED_USER_PASSWORD` di `backend/.env` dan hanya untuk data contoh. Tombol **Use the demo account** di halaman login mengisi akun pertama secara otomatis.

Akun baru bisa dibuat di http://localhost:3000/register.

## AI Assistant

### Cara menjalankan

1. Buat API key gratis di https://aistudio.google.com/apikey.
2. Isi `GEMINI_API_KEY` di `backend/.env`.
3. Jalankan ulang backend, lalu buka menu **AI Assistant**.

Tanpa API key, semua fitur lain tetap berjalan. AI Assistant akan menampilkan pesan bahwa key belum diisi.

### Library dan model

- Library: [`google-genai`](https://pypi.org/project/google-genai/), SDK resmi Google.
- Model: `gemini-3.5-flash-lite`. Bisa diganti lewat `GEMINI_MODEL` di `backend/.env`.

### Cara kerja

Gemini tidak pernah mengakses database secara langsung. Model hanya memilih fungsi yang disediakan backend (*function calling*):

1. Frontend mengirim percakapan ke `POST /api/chat`.
2. Backend meneruskannya ke Gemini bersama daftar fungsi yang tersedia.
3. Gemini memilih fungsi dan parameternya, misalnya `search_tasks` dengan status `not_done`.
4. Backend memvalidasi parameter, menjalankan query ke PostgreSQL, lalu mengirim hasilnya ke Gemini.
5. Gemini menyusun jawaban dari hasil itu, dalam bahasa yang dipakai user.
6. Backend mencocokkan judul task di jawaban dengan hasil query, lalu mengirim task itu bersama jawabannya. Frontend menampilkannya sebagai link.

| Fungsi | Kegunaan |
|---|---|
| `search_tasks` | Mencari task berdasarkan judul, status, assignee, dan rentang deadline |
| `count_tasks` | Menghitung task per status, yang terlambat, dan per anggota tim |
| `list_team_members` | Menampilkan nama anggota tim |

Ketiganya hanya membaca data, jadi chatbot tidak bisa mengubah atau menghapus task. Kodenya ada di [`assistant.py`](backend/app/services/assistant.py) dan [`task_tools.py`](backend/app/services/task_tools.py).

### Contoh pertanyaan

- Tampilkan semua task yang statusnya belum selesai.
- Berapa jumlah task yang sudah selesai?
- Tugas apa saja yang deadlinenya hari ini?
- Siapa assignee dari task Integrasi payment?

### Batasan chatbot

- Pertanyaan dan data task yang relevan dikirim ke Google. Pada free tier, Google dapat memakainya untuk mengembangkan produknya, jadi gunakan data contoh saja.
- Free tier punya batas jumlah permintaan dan kadang lambat merespons.
- Jawaban disusun oleh AI dan bisa keliru. Data yang pasti ada di halaman Tasks.
- Percakapan tidak disimpan di server dan hilang saat halaman dimuat ulang.

## API

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/auth/register` | Daftar akun baru dan mendapatkan JWT |
| POST | `/api/auth/login` | Login dan mendapatkan JWT |
| GET | `/api/auth/me` | User yang sedang login |
| GET | `/api/users` | Daftar user |
| GET | `/api/users/{id}` | Detail user |
| GET | `/api/tasks` | Daftar task dengan pencarian, filter (status, assignee, rentang deadline), urutan, dan pagination |
| POST | `/api/tasks` | Tambah task |
| GET | `/api/tasks/{id}` | Detail task |
| PUT | `/api/tasks/{id}` | Edit task |
| PATCH | `/api/tasks/{id}/status` | Ubah status |
| DELETE | `/api/tasks/{id}` | Hapus task |
| GET | `/api/dashboard/summary` | Ringkasan untuk dashboard dan notifikasi |
| POST | `/api/chat` | Tanya AI Assistant |

Semua endpoint selain login dan pendaftaran membutuhkan header `Authorization: Bearer <token>`.

### Postman

1. Pastikan backend berjalan.
2. Import [`docs/TaskFlow.postman_collection.json`](docs/TaskFlow.postman_collection.json) ke Postman.
3. Jalankan request **Login**. Token tersimpan otomatis dan dipakai oleh request lain.

Setiap request dilengkapi contoh response. Request **Ask the assistant** membutuhkan `GEMINI_API_KEY`.

## Database

![ERD TaskFlow](docs/erd.png)

Satu user dapat memiliki banyak task, dan setiap task memiliki satu assignee (`tasks.assignee_id` ke `users.id`).

## Keamanan

- Password di-hash dengan Argon2 dan tidak pernah dikirim lewat API.
- Token disimpan frontend di cookie `HttpOnly`, jadi tidak bisa dibaca JavaScript di browser.
- Login dibatasi 10 percobaan gagal per email dalam 5 menit, dan AI Assistant 10 pertanyaan per user dalam 1 menit. Setelah itu API membalas `429` dengan header `Retry-After`.
- Frontend menolak permintaan ubah data dari origin lain, dan halamannya tidak bisa ditampilkan di dalam situs lain.

## Test

Dari folder `backend`:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest
```

Test berjalan di PostgreSQL dalam schema terpisah (`taskflow_test`), jadi data contoh tidak berubah. Test chatbot memakai pengganti Gemini, sehingga tidak membutuhkan API key atau internet.

## Batasan

- Tidak ada pembagian hak akses: semua user yang login dapat mengubah semua task.
- Pendaftaran terbuka: siapa pun yang mendaftar langsung bisa mengakses semua task. Email belum diverifikasi.
- Pendaftaran belum dibatasi jumlahnya.
- Hitungan batas login dan AI Assistant disimpan di memori backend, jadi hilang saat backend dijalankan ulang.
- Selama batas login tercapai, pemilik email itu juga harus menunggu.
- Logout menghapus token dari browser, tetapi token yang sudah disalin tetap berlaku sampai kedaluwarsa: 1 jam, atau 7 hari dengan Remember me.
- Papan menampilkan paling banyak 100 task sekaligus.
- Frontend belum memiliki test otomatis.
