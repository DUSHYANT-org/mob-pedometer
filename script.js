const stepsEl = document.getElementById('steps');
await fetchLocationAndWeather(p.coords.latitude, p.coords.longitude);
}, err=>{
console.warn('watchPosition error', err);
}, {enableHighAccuracy:true, maximumAge:10000, timeout:5000});
}, err =>{
console.warn('geolocation error', err);
statusEl.textContent = 'Location permission denied or unavailable.';
}, {enableHighAccuracy:true, timeout:10000});
} else {
statusEl.textContent = 'Geolocation not supported.';
}


running = true;
startBtn.textContent = 'Running';
startBtn.disabled = true;
}


function stopPedometer(){
if (!running) return;
window.removeEventListener('devicemotion', handleMotion);
if (geowatchId) navigator.geolocation.clearWatch(geowatchId);
running = false;
startBtn.textContent = 'Start';
startBtn.disabled = false;
}


function resetPedometer(){
stepCount = 0;
lastStepTime = 0;
updateDisplay();
}


async function fetchLocationAndWeather(lat, lon){
locationEl.textContent = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
statusEl.textContent = 'Fetching weather & location...';


// Reverse geocode to get city name (Nominatim)
try{
const nom = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
if (nom.ok){
const data = await nom.json();
const city = data.address.city || data.address.town || data.address.village || data.address.county || data.address.state || data.display_name;
locationEl.textContent = `${city} (${lat.toFixed(5)}, ${lon.toFixed(5)})`;
}
}catch(e){
console.warn('reverse geocode failed', e);
}


// Open-Meteo for current weather (no API key)
try{
const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`;
const resp = await fetch(url);
if (resp.ok){
const json = await resp.json();
const cw = json.current_weather;
// cw: {temperature, windspeed, winddirection, weathercode}
weatherEl.textContent = `${cw.temperature}°C • ${cw.windspeed} m/s`;
statusEl.textContent = 'Tracking & weather updated';
} else {
weatherEl.textContent = 'Weather unavailable';
}
}catch(err){
console.warn('weather fetch failed', err);
weatherEl.textContent = 'Weather fetch error';
}
}


// UI bindings
startBtn.addEventListener('click', startPedometer);
resetBtn.addEventListener('click', resetPedometer);
strideInput.addEventListener('change', ()=>{ stride = parseFloat(strideInput.value) || 0.78; updateDisplay(); });


// Init display
updateDisplay();


// Optional: try a gentle permission prompt on load (do not auto-request on first paint)
window.addEventListener('load', ()=>{
statusEl.textContent = 'Ready — press Start to allow motion & location permissions.';
});