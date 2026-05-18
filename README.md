# Jermy Family OS

A weekly operating rhythm tracker for Ross and Dean. MERN stack, deployed on Railway.

## Architecture

```
jermy-family-os/
├── server/          Express + MongoDB API
└── client/          React (Vite) frontend
```

## How it works

- Both phones run the same web app (installable as PWA on home screen)
- On first launch each user enters: shared **family code** + their **name** (Ross or Dean)
- Data is namespaced by family code in MongoDB
- Each user logs their own day independently
- Toggle "with [partner] tonight?" copies the entry to both users in one tap
- Weekly view shows combined couple score plus individual breakdown

## Local development

### Backend
```bash
cd server
npm install
cp .env.example .env   # add your MONGODB_URI
npm run dev            # runs on :4000
```

### Frontend
```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:4000
npm run dev            # runs on :5173
```

## Railway deployment

### 1. MongoDB
- Create a MongoDB Atlas free tier cluster (or use Railway's MongoDB plugin)
- Whitelist `0.0.0.0/0` for Railway's IP range
- Copy the connection string

### 2. Backend service
- New Railway service from this repo, root: `/server`
- Environment variables:
  - `MONGODB_URI` = your Atlas connection string
  - `PORT` = `4000` (Railway will override with its own)
  - `CORS_ORIGIN` = `https://your-client.up.railway.app` (set after step 3)
- Build command: `npm install`
- Start command: `npm start`

### 3. Frontend service
- New Railway service from this repo, root: `/client`
- Environment variables:
  - `VITE_API_URL` = `https://your-server.up.railway.app`
- Build command: `npm install && npm run build`
- Start command: `npm run preview -- --host 0.0.0.0 --port $PORT`
- Generate domain in Railway settings

### 4. First-time setup
- Open the deployed URL on both phones
- Choose a family code together (e.g. `jermy-2026`)
- Both enter the same code + your respective names
- Add to home screen on iOS/Android for a native-feel app

## Family code

The family code is your only "auth". Anyone who knows it can read/write your data. Keep it private but not paranoid - it's a household tracker, not a bank.

## Phases

- **Phase 1 · Exam Crunch** (now → end of June): Protect study. Food habits. Movement light.
- **Phase 2 · Holiday Reset** (early July): Plan pauses. Holiday is the reward.
- **Phase 3 · Sustainable Build** (mid-July onwards): Business starts slow. Movement up. Family time expands.

Toggle phase from the header. The "current phase" is stored per family.
