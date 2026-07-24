# Weather Intelligence App

A complete, production-ready web application designed for business users and teams to search for any global city and quickly evaluate current weather conditions, 7-day forecasts, interactive temperature/precipitation trends, and actionable business planning recommendations.

Powered strictly by public, free **Open-Meteo APIs** with zero requirement for API keys, secrets, or server infrastructure.

---

## 🌟 Key Features

1. **City Search & Disambiguation**
   - Instant geocoding search supporting cities like Hyderabad, London, New York, Mumbai, Tokyo, or any global municipality.
   - Disambiguation dropdown when multiple global locations match a query (e.g. Hyderabad, India vs Hyderabad, Pakistan).
   - "Use My Location" browser geolocation support.
   - Quick search chips for popular business hubs and recent search history saved in `localStorage`.

2. **Current Weather Profile**
   - Precise temperature and "Feels Like" apparent temperature.
   - WMO weather condition code interpretation with custom descriptions and visual badges.
   - Day/Night status indicator.
   - Key metrics: Wind speed & direction, humidity %, precipitation accumulation (mm), surface atmospheric pressure (hPa), elevation, and timezone.

3. **7-Day Forecast Grid**
   - Daily outlook cards with date, day name, weather condition, WMO icon, max/min temperature range visualization, precipitation probability (%), and max wind speed.

4. **Interactive Weather Analytics Chart**
   - Powered by Recharts.
   - 7-Day Temperature Trend (Max vs Min daily curves).
   - 24-Hour Hourly Temperature & Feels-Like curve.
   - Daily Precipitation Probability Risk (%).
   - Max Wind Speed Trend.

5. **Contextual Planning Recommendations**
   - Evaluates real weather metric thresholds to generate actionable business advisories:
     - Event & Outdoor Activity Viability Index (0–100% score).
     - Rain & Umbrella Advisory ("Carry an umbrella due to high precipitation probability").
     - Temperature & Hydration / Apparel Advisories ("Stay hydrated", "Carry warm clothing").
     - Wind & Logistics Risk Warnings ("Be cautious of strong winds").
     - UV Index & Field Worker Protection.
   - Copyable Weather Intelligence Summary Report.

6. **Unit Customization & Print View**
   - Temperature toggle: Celsius (°C) / Fahrenheit (°F).
   - Wind speed toggle: km/h / mph / m/s.
   - Print-friendly layout for executive reports.

---

## 🛠️ Technologies Used

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **APIs**: Open-Meteo Geocoding & Open-Meteo Forecast APIs

---

## 🌐 Open-Meteo APIs Used

### 1. Open-Meteo Geocoding API
- **Endpoint**: `https://geocoding-api.open-meteo.com/v1/search`
- **Purpose**: Converts a city name query into precise latitude, longitude, country, state/province, and elevation coordinates.

### 2. Open-Meteo Forecast API
- **Endpoint**: `https://api.open-meteo.com/v1/forecast`
- **Purpose**: Fetches real-time current conditions, 24-hour hourly projections, and 7-day daily forecasts using latitude and longitude coordinates.

---

## ⚙️ How It Works

1. **City Search Flow**:
   - The user inputs a city name into the search bar or clicks a popular city chip.
   - `searchCities()` queries the Open-Meteo Geocoding API.
   - If multiple results return, the primary match is automatically loaded while displaying a location selection panel for exact disambiguation.

2. **Weather Retrieval Flow**:
   - `fetchWeatherForecast()` calls the Open-Meteo Forecast API with the selected coordinates.
   - WMO weather code functions map numerical weather codes to human-readable labels, icons, and severity categories.
   - `generatePlanningRecommendations()` analyzes temperature extremes, precipitation probability max, and wind gusts to compute the Event Viability Score and actionable advisories.

---

## 🚀 Running Locally

1. **Clone or Download the Repository**
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

---

## 📦 Building for Production

To compile the application into static production assets:
```bash
npm run build
```
This outputs compiled, optimized static files to the `dist/` directory.

---

## 🐙 Connecting Google AI Studio App to GitHub

1. Open your **Google AI Studio** workspace for this applet.
2. Click on the **Settings / Export** menu in the top navigation or sidebar.
3. Select **Export to GitHub** (or connect your GitHub account if prompted).
4. Choose or create a new target repository on GitHub (e.g. `weather-intelligence-app`).
5. Confirm the push. All source code, assets, `package.json`, and `README.md` will be pushed directly to your GitHub repository.

---

## ☁️ Deploying to Cloudflare Pages

You can host this application on Cloudflare Pages for free:

1. Log into your **Cloudflare Dashboard** and navigate to **Workers & Pages**.
2. Click **Create Application** → **Pages** → **Connect to Git**.
3. Select your GitHub repository (`weather-intelligence-app`) and click **Begin setup**.
4. Configure the build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node.js Version**: `18.x` or `20.x` (default)
5. Click **Save and Deploy**.
6. Cloudflare Pages will build the app and give you a live production URL (e.g., `https://weather-intelligence-app.pages.dev`).

---

## 🔍 Human-in-the-Loop Validation Guide

A reviewer can manually validate all features:
1. **City Search**: Type "Hyderabad", "London", "New York", or "Tokyo" and press Enter. Verify city name, country, latitude, and longitude are correctly displayed.
2. **Current Weather**: Inspect current temperature, feels-like temperature, weather condition icon, wind speed, humidity, and atmospheric pressure.
3. **7-Day Forecast**: Verify 7 clean cards showing day, weather icon, max/min temperature range bar, and precipitation probability %.
4. **Interactive Chart**: Click between tabs ("7-Day Temp", "24h Hourly", "Rain Risk", "Wind") to inspect Recharts visual curves.
5. **Planning Recommendations**: Verify generated advisories (e.g., "Good day for outdoor activities", "Carry an umbrella", "Stay hydrated") adapt dynamically based on actual weather numbers.
6. **Error Handling**: Search for an invalid city like `"xyz12399"` or clear internet connection to confirm friendly error alerts appear without raw stack traces.
