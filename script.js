
const weatherDiv = document.getElementById("weather");
const forecastDiv = document.getElementById("forecast");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");

function getWeatherDetails(code) {
    if (code === 0) return { icon: "☀️", color: "#fbc531", text: "Clear Sky", type: "sun" };
    if (code <= 3) return { icon: "⛅", color: "#dcdde1", text: "Cloudy", type: "clouds" };
    if (code <= 48) return { icon: "🌫️", color: "#7f8fa6", text: "Fog", type: "clouds" };
    if (code <= 67) return { icon: "🌧️", color: "#00a8ff", text: "Rain", type: "rain" };
    if (code <= 77) return { icon: "🌨️", color: "#00d2d3", text: "Snow", type: "snow" };
    if (code <= 99) return { icon: "⛈️", color: "#273c75", text: "Storm", type: "rain" };

    return { icon: "🌍", color: "#fff", text: "Unknown", type: "sun" };
}

function createAnimation(type) {
    const container = document.getElementById("weatherAnimation");
    container.innerHTML = "";

    if (type === "rain") {
        for (let i = 0; i < 100; i++) {
            const drop = document.createElement("div");
            drop.classList.add("rain");
            drop.style.left = Math.random() * 100 + "vw";
            drop.style.animationDuration = Math.random() + "s";
            container.appendChild(drop);
        }
    }

    if (type === "snow") {
        for (let i = 0; i < 60; i++) {
            const snow = document.createElement("div");
            snow.classList.add("snow");
            snow.style.left = Math.random() * 100 + "vw";
            snow.style.animationDuration = (Math.random() * 3 + 2) + "s";
            container.appendChild(snow);
        }
    }

    if (type === "clouds") {
        for (let i = 0; i < 5; i++) {
            const cloud = document.createElement("div");
            cloud.classList.add("cloud");
            cloud.innerHTML = "☁";
            cloud.style.top = Math.random() * 50 + "vh";
            cloud.style.animationDuration = (Math.random() * 20 + 10) + "s";
            container.appendChild(cloud);
        }
    }

    if (type === "sun") {
        const sun = document.createElement("div");
        sun.classList.add("sun");
        sun.innerHTML = "☀";
        container.appendChild(sun);
    }
}

async function fetchWeather(city) {
    try {
        showLoading();

        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
        const geoData = await geoRes.json();

        if (!geoData.results) throw new Error("City not found");

        const { latitude, longitude, name, country } = geoData.results[0];

        const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );

        const data = await res.json();

        displayWeather(name, country, data);
        displayForecast(data);

        hideLoading();
    } catch (err) {
        showError(err.message);
    }
}

function displayWeather(name, country, data) {
    weatherDiv.classList.remove("hidden");

    const weather = getWeatherDetails(data.current_weather.weathercode);

    document.getElementById("cityName").innerText = `${name}, ${country}`;
    document.getElementById("temp").innerText = `${data.current_weather.temperature}°C`;
    document.getElementById("condition").innerHTML =
        `<span class="weather-icon">${weather.icon}</span><br>${weather.text}`;
    document.getElementById("humidity").innerText = `Lat: ${data.latitude}`;
    document.getElementById("wind").innerText = `Wind: ${data.current_weather.windspeed} km/h`;

    document.body.style.background = `linear-gradient(135deg, ${weather.color}, #1e3c72)`;

    createAnimation(weather.type);
}

function displayForecast(data) {
    forecastDiv.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        const div = document.createElement("div");
        div.classList.add("forecast-card");

        div.innerHTML = `
            <p>${data.daily.time[i]}</p>
            <p>${data.daily.temperature_2m_max[i]}°C</p>
            <p>${data.daily.temperature_2m_min[i]}°C</p>
        `;

        forecastDiv.appendChild(div);
    }
}

function searchWeather() {
    const city = document.getElementById("cityInput").value.trim();
    if (!city) return showError("Enter city");
    fetchWeather(city);
}

function showLoading() {
    loading.classList.remove("hidden");
    errorDiv.classList.add("hidden");
}

function hideLoading() {
    loading.classList.add("hidden");
}

function showError(msg) {
    errorDiv.innerText = msg;
    errorDiv.classList.remove("hidden");
}

window.onload = () => {};