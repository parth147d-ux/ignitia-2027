# IGNITIA 2027 — PSIT Kanpur

Campus fest portal built with Next.js, TypeScript, Tailwind CSS, Prisma + SQLite, Razorpay Checkout, QR Ticketing, and Docker.

## Features

- **Roll No. & User ID Login**: Students sign in directly using Roll No. (`2410663`), User ID (`24101641540127`), and Password (no self-registration).
- **8 Clubs**: Navrang, Disha, Prayas (English Speaking), Swar & Sangeet, PromptCraft, BizSphere BBA, ShutterCraft, and Arena Strategy.
- **5 Departments**: CS, AI, AIML, DS, and BBA filtering.
- **16 Events**: Treasure Hunt, Hide & Seek, Sur-Sangam Singing, Prompt Engineering, Prayas Debate & Extempore, Navrang Dance & Nukkad Natak, BBA Pitch & Mock Stock, DataSprint, and more.
- **Direct Event Checkout**: Razorpay Test/Sandbox checkout with HMAC-SHA256 verification and QR gate tickets.

## Run

```powershell
cd C:\Users\Parth\ignitia-web
.\start-ignitia.ps1
```

Or with Docker:

```bash
docker compose up --build
```
