# Will It Rain Tomorrow? - Weather App

A modern weather forecasting application that tells you if it will rain tomorrow with detailed forecasts and real-time air quality data.

## ✨ Features

- 🌦️ **5-Day Weather Forecast** - Detailed predictions for the next 5 days
- 📍 **Geolocation Support** - Auto-detect location with one click (or manual fallback)
- 💨 **Real AQI Numbers** - Actual Air Quality Index (0-500 scale) with PM2.5 levels (e.g., "144 - UNHEALTHY FOR SENSITIVE GROUPS")
- 🌓 **Light/Dark Theme** - Toggle between modes (defaults to light)
- 📱 **Fully Responsive** - Works perfectly on desktop, tablet, and mobile
- 🌐 **Cloud Deployment Ready** - One-click deploy to Render
- 🔄 **Smart Backend Switching** - Automatically uses correct backend (localhost/Render/Local Network)

## 🚀 Quick Start

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file:**
   ```
   OPENWEATHER_API_KEY=your_api_key_here
   PORT=3001
   ENVIRONMENT=local
   ```
   
   Get your **free API key** at: https://openweathermap.org/api

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Access the app:**
   - **Desktop:** http://localhost:3001
   - **Mobile (Same Network):** http://192.168.x.x:3001
     - Check server logs for your PC's IP address

### Deploy to Render Cloud

**[Read the Complete Hosting Guide →](./HOSTING_GUIDE.md)**

Quick summary:
1. Push to GitHub
2. Create Web Service on Render
3. Add `OPENWEATHER_API_KEY` environment variable
4. Deploy
5. Get your live URL

## 📊 What the App Does

### Enter City Name
- Type any city (e.g., "London", "Tokyo", "Mumbai")
- Click "📍 FETCH LOCATION" to auto-detect (uses your GPS)
- Fallback: Manual city input if geolocation fails

### View Weather Forecast
- **Tomorrow's prediction** - Will it rain?
- **5-day forecast** - Temperature, humidity, wind speed
- **Weather icons** - Visual indicators for conditions
- **Pop percentage** - Probability of precipitation

### Check Air Quality
Real-time AQI with actual numbers:
```
144 - UNHEALTHY FOR SENSITIVE GROUPS (PM2.5: 72.5 µg/m³)
```

NOT the vague scale (1-5), but the real EPA AQI scale (0-500).

## Tech Stack
- Node.js + Express.js
- Vanilla JavaScript + EJS Templates
- CSS3 (Custom animations, Light/Dark modes)
- OpenWeather APIs (Forecast, Geolocation, Pollution)
- Render.com (for hosting)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Environment Variables:
   Create a `.env` file and add your OpenWeatherMap API key:
   ```
   OPENWEATHER_API_KEY=your_api_key_here
   PORT=3001
   ENVIRONMENT=local
   ```

3. Run the application:
   ```bash
   npm start
   ```

4. Open http://localhost:3001

## Design Features
- 🌗 Dual themes (Light/Dark mode) with `localStorage` persistence (defaults to light mode).
- 💅 Brutalist / Neo Gen-Z aesthetic with high contrast & crisp borders.
- 📱 Mobile-first layout emphasizing large, readable typography.
- ✨ Pure CSS animations without heavy libraries.
- 🎯 Real AQI numbers (EPA scale 0-500) instead of vague labels.

## 📍 Geolocation Features
- Click "📍 FETCH LOCATION" to auto-detect your city
- Fallback to manual input if geolocation fails
- Works on both localhost and over HTTPS (Render)

## 🌐 Smart Backend Switching
- **Localhost:** Uses http://localhost:3001
- **Local Network:** Uses http://192.168.x.x:3001  
- **Render:** Uses https://your-app-xxxxx.onrender.com
- **Automatic:** No configuration needed!

## 🚀 Deploy to Render

See [HOSTING_GUIDE.md](./HOSTING_GUIDE.md) for complete instructions.

Quick steps:
1. Push to GitHub
2. Create Render Web Service
3. Add OPENWEATHER_API_KEY env variable
4. Deploy
5. Done! 🎉

## 🆘 Support

- **Geolocation not working?** Check browser permissions or use manual input
- **API key invalid?** Verify at https://openweathermap.org/api
- **Backend URL wrong?** Open console (F12) and check logged URL
- **More help?** Read [HOSTING_GUIDE.md](./HOSTING_GUIDE.md)

---

**Ready to get started?** → `npm start`

**Ready to deploy?** → Read [HOSTING_GUIDE.md](./HOSTING_GUIDE.md)
