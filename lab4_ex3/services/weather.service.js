const axios = require('axios');

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getFromCache(city) {
 const cached = cache.get(city);
 if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
 console.log(`Cache hit for city: ${city}`);
 return cached.data;
 }
 cache.delete(city);
 return null;
}

function setCache(city, data) {
 cache.set(city, { data, timestamp: Date.now() });
}

async function callWithRetry(fn, maxRetries = 1) {
 let lastError;
 for (let i = 0; i <= maxRetries; i++) {
 try {
 const startTime = Date.now();
 const result = await fn();
 const duration = Date.now() - startTime;
 console.log(`External API call took ${duration}ms`);
 return result;
 } catch (error) {
 lastError = error;
 // Handle timeout: don't retry, immediately return 504
 if (error.code === 'ECONNABORTED') {
 const err = new Error('The weather service is taking too long to respond. Please try again in a moment.');
 err.status = 504;
 throw err;
 }
 // Don't retry 404s
 if (error.status === 404) {
 throw error;
 }
 // Retry other errors
 if (i < maxRetries) {
 console.log('Retry API call...');
 }
 }
 }
 throw lastError;
}

async function getCoordinatesForCity(city) {
 const result = await callWithRetry(async () => {
 const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
 params: { name: city, count: 1 },
 timeout: 5000
 });
 const result = response.data.results && response.data.results[0];
 if (!result) {
 const err = new Error(`City "${city}" was not found`);
 err.status = 404;
 throw err;
 }
 return { latitude: result.latitude, longitude: result.longitude, resolvedName: result.name };
 });
 return result;
}

async function getCurrentWeather(city) {
 const cached = getFromCache(city);
 if (cached) {
 return cached;
 }

 const { latitude, longitude, resolvedName } = await getCoordinatesForCity(city);
 const weather = await callWithRetry(async () => {
 const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
 params: { latitude, longitude, current_weather: true },
 timeout: 5000
 });
 const current = response.data.current_weather;
 return {
 city: resolvedName,
 temperatureC: current.temperature,
 windSpeedKmh: current.windspeed,
 observedAt: current.time
 };
 });

 setCache(city, weather);
 return weather;
}
module.exports = { getCurrentWeather };
