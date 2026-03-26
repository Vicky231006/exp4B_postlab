require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.render('index', { error: null });
});

app.get('/reverse-geocode', async (req, res) => {
    const { lat, lon } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!lat || !lon) {
        return res.status(400).json({ error: 'Missing latitude or longitude' });
    }

    try {
        const geoUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`;
        const geoResponse = await axios.get(geoUrl);

        if (geoResponse.data.length === 0) {
            return res.status(404).json({ error: 'City not found' });
        }

        const cityName = geoResponse.data[0].name;
        res.json({ city: cityName });
    } catch (error) {
        console.error("Reverse Geocoding Error:", error.message);
        res.status(500).json({ error: 'Unable to fetch location' });
    }
});

app.post('/weather', async (req, res) => {
    const { city } = req.body;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!city || city.trim() === '') {
        return res.render('index', { error: 'HOLD UP. ENTER A CITY NAME.' });
    }

    try {
        // 1. Geocoding API
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
        const geoResponse = await axios.get(geoUrl);

        if (geoResponse.data.length === 0) {
            return res.render('index', { error: 'CITY NOT FOUND. TRY AGAIN.' });
        }

        const { lat, lon, name } = geoResponse.data[0];

        // 2. 5-Day / 3-Hour Forecast API (Works with standard free tier)
        const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        const weatherResponse = await axios.get(weatherUrl);

        // 3. Air Pollution API for AQI
        let aqi = 'N/A';
        try {
            const aqiUrl = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
            const aqiResponse = await axios.get(aqiUrl);
            const pollutants = aqiResponse.data.list[0].components;
            
            // Calculate AQI based on PM2.5 using EPA standard formula
            // AQI = ((IHi - ILo) / (BPHi - BPLo)) * (Cp - BPLo) + ILo
            const pm25 = pollutants.pm2_5 || 0;
            
            let aqiValue = 0;
            let category = 'UNKNOWN';
            
            // EPA AQI Breakpoints for PM2.5 (24-hour average)
            if (pm25 <= 12) {
                aqiValue = (pm25 / 12) * 50;
                category = 'GOOD';
            } else if (pm25 <= 35.4) {
                aqiValue = ((pm25 - 12) / (35.4 - 12)) * (100 - 51) + 51;
                category = 'MODERATE';
            } else if (pm25 <= 55.4) {
                aqiValue = ((pm25 - 35.4) / (55.4 - 35.4)) * (150 - 101) + 101;
                category = 'UNHEALTHY FOR SENSITIVE GROUPS';
            } else if (pm25 <= 150.4) {
                aqiValue = ((pm25 - 55.4) / (150.4 - 55.4)) * (200 - 151) + 151;
                category = 'UNHEALTHY';
            } else if (pm25 <= 250.4) {
                aqiValue = ((pm25 - 150.4) / (250.4 - 150.4)) * (300 - 201) + 201;
                category = 'VERY UNHEALTHY';
            } else {
                aqiValue = 301 + ((pm25 - 250.4) / 150) * 200;
                category = 'HAZARDOUS';
            }
            
            aqiValue = Math.round(aqiValue);
            aqi = `${aqiValue}`;
        } catch (e) { console.log('AQI skip'); }

        const timezoneOffset = weatherResponse.data.city.timezone;
        const nowUtc = Date.now();
        const cityNow = new Date(nowUtc + timezoneOffset * 1000);

        // Exact tomorrow string matching
        const tomorrowObj = new Date(cityNow);
        tomorrowObj.setUTCDate(tomorrowObj.getUTCDate() + 1);
        const tomorrowStr = `${tomorrowObj.getUTCFullYear()}-${String(tomorrowObj.getUTCMonth() + 1).padStart(2, '0')}-${String(tomorrowObj.getUTCDate()).padStart(2, '0')}`;

        const todayStr = `${cityNow.getUTCFullYear()}-${String(cityNow.getUTCMonth() + 1).padStart(2, '0')}-${String(cityNow.getUTCDate()).padStart(2, '0')}`;

        const dailyForecasts = {};

        weatherResponse.data.list.forEach(item => {
            const itemDate = new Date((item.dt + timezoneOffset) * 1000);
            const itemY = itemDate.getUTCFullYear();
            const itemM = String(itemDate.getUTCMonth() + 1).padStart(2, '0');
            const itemD = String(itemDate.getUTCDate()).padStart(2, '0');
            const dateStr = `${itemY}-${itemM}-${itemD}`;

            if (dateStr === todayStr) return; // Skip today to show future

            if (!dailyForecasts[dateStr]) {
                dailyForecasts[dateStr] = {
                    dateObj: itemDate,
                    slots: []
                };
            }
            dailyForecasts[dateStr].slots.push(item);
        });

        const futureDays = Object.values(dailyForecasts).map(dayData => {
            let maxPop = 0;
            let tempMin = Infinity;
            let tempMax = -Infinity;
            let humiditySum = 0;
            let windSum = 0;
            let isRaining = false;

            for (const slot of dayData.slots) {
                if (slot.pop > maxPop) maxPop = slot.pop;
                if (slot.main.temp_min < tempMin) tempMin = slot.main.temp_min;
                if (slot.main.temp_max > tempMax) tempMax = slot.main.temp_max;
                humiditySum += slot.main.humidity;
                windSum += slot.wind.speed;

                const condition = slot.weather[0].main.toLowerCase();
                if (condition.includes('rain')) isRaining = true;
            }

            if (maxPop > 0.4) isRaining = true;

            const midDaySlot = dayData.slots[Math.floor(dayData.slots.length / 2)];
            const description = midDaySlot.weather[0].description;
            const iconCode = midDaySlot.weather[0].icon;
            const popPercent = Math.round(maxPop * 100);

            const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
            const shortDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
            const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

            return {
                dateRaw: `${dayData.dateObj.getUTCFullYear()}-${String(dayData.dateObj.getUTCMonth() + 1).padStart(2, '0')}-${String(dayData.dateObj.getUTCDate()).padStart(2, '0')}`,
                date: `${days[dayData.dateObj.getUTCDay()]}, ${dayData.dateObj.getUTCDate()} ${months[dayData.dateObj.getUTCMonth()]}`,
                shortDate: shortDays[dayData.dateObj.getUTCDay()],
                isRaining,
                pop: popPercent,
                description: description.toUpperCase(),
                tempMin: Math.round(tempMin),
                tempMax: Math.round(tempMax),
                humidity: Math.round(humiditySum / dayData.slots.length),
                windSpeed: Math.round(windSum / dayData.slots.length),
                iconCode
            };
        }).slice(0, 5); // Target 5 future days

        if (futureDays.length === 0) {
            return res.render('index', { error: 'NO WEATHER DATA FOR FUTURE.' });
        }

        const tomorrowData = futureDays.find(d => d.dateRaw === tomorrowStr) || futureDays[0];

        res.render('result', {
            city: name,
            tomorrow: tomorrowData,
            aqi: aqi,
            forecasts: futureDays
        });

    } catch (error) {
        console.error("API Error:", error.message);
        res.render('index', { error: 'API BROKE. IS YOUR KEY VALID?' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    let localIP = 'localhost';
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                localIP = iface.address;
                break;
            }
        }
        if (localIP !== 'localhost') break;
    }
    
    console.log(`🚀 SERVER RUNNING ON HTTP://LOCALHOST:${PORT}`);
    console.log(`🚀 ACCESS FROM OTHER DEVICES: HTTP://${localIP}:${PORT}`);
});
