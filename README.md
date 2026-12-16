# AI Agent

1. Install Node.js 22+ and MongoDB, and start MongoDB.
2. `npm install`
3. Put your keys in `.env` (see `.env.example`). Never share or commit `.env`.
4. `npm start`, then open http://localhost:3000

**Live data:** with `GEMINI_API_KEY`, uses Gemini with Google Search. Google currently limits the free 2.5 models to accounts that used them before; newer models may need billing. Without it, or if it fails, the app uses Google News RSS headlines (personal, non-commercial use) with your OpenRouter model. Headlines do not give live prices or weather.

**Free models:** OpenRouter allows about 50 requests a day without purchased credits.

**Deploying:** set `NODE_ENV=production` and serve over HTTPS.
