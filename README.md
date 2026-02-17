# IoT Laser Tripwire Security System

A full-stack Next.js application for an IoT laser tripwire security system. Receives alerts from an ESP32-CAM device, stores captured photos in Cloudinary, sends Telegram notifications, and displays everything on a real-time web dashboard.

## Architecture

```
ESP32-CAM ──(HTTP POST)──→ Next.js API ──→ Cloudinary (store image)
                                │
                                ├──→ Telegram Bot (phone notification)
                                │
                                └──→ Pusher ──→ Web Dashboard (real-time)
```

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Database:** SQLite with Prisma ORM
- **Real-time:** Pusher
- **Image Storage:** Cloudinary
- **Notifications:** Telegram Bot
- **Styling:** Tailwind CSS

## Prerequisites

You need free-tier accounts for three services:

### 1. Cloudinary (Image Storage)

1. Go to [cloudinary.com](https://cloudinary.com) and sign up
2. From your dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

### 2. Pusher (Real-time Updates)

1. Go to [pusher.com](https://pusher.com) and sign up
2. Create a new **Channels** app
3. From app settings, copy:
   - **App ID**
   - **Key**
   - **Secret**
   - **Cluster**

### 3. Telegram Bot

1. Message [@BotFather](https://t.me/BotFather) on Telegram
2. Send `/newbot` and follow the prompts
3. Copy the **Bot Token**
4. To get your **Chat ID**:
   - Message your bot
   - Visit `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`
   - Find `chat.id` in the response

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd laser-tripwire
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
DATABASE_URL="file:./dev.db"

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

PUSHER_APP_ID=your_app_id
PUSHER_KEY=your_key
PUSHER_SECRET=your_secret
PUSHER_CLUSTER=your_cluster

NEXT_PUBLIC_PUSHER_KEY=your_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_cluster

API_KEY=your_esp32_api_key
```

### 3. Set up database

```bash
npx prisma db push
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/alert` | Receive alert from ESP32-CAM (multipart/form-data) |
| GET | `/api/alerts` | List all alerts (paginated) |
| GET | `/api/alerts/:id` | Get single alert |
| DELETE | `/api/alerts/:id` | Delete alert |
| GET | `/api/status` | System status |
| POST | `/api/heartbeat` | ESP32 heartbeat |
| POST | `/api/arm` | Arm the system |
| POST | `/api/disarm` | Disarm the system |
| POST | `/api/test/trigger` | Simulate a test alert |

### ESP32-CAM Alert Request

```
POST /api/alert
Content-Type: multipart/form-data

Fields:
  image: <JPEG file>
  timestamp: <ISO string>
  trigger_count: <number>
  device_id: <string>
  api_key: <your API key>
```

### ESP32-CAM Heartbeat Request

```json
POST /api/heartbeat
{
  "device_id": "esp32-cam-01",
  "uptime": 3600,
  "wifi_strength": -45,
  "api_key": "your_api_key"
}
```

## Telegram Bot Commands

- `/status` - Get system status
- `/arm` - Arm the system
- `/disarm` - Disarm the system
- `/history` - Get last 5 alerts with photos

## Deployment

### Vercel

1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Add all environment variables in project settings
4. Deploy

> Note: SQLite won't persist on Vercel. Switch to Vercel Postgres or another hosted database for production.

### Render

1. Push to GitHub
2. Create a new Web Service on [render.com](https://render.com)
3. Set build command: `npm install && npx prisma generate && npx prisma db push && npm run build`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy

## License

MIT
