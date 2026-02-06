const apiKey = '9ff80adb02319cb16c764981e8ea7da6';
const baseUrl = 'https://api.openweathermap.org/data/2.5/';

document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const cityInput = document.getElementById('city-input');
    const errorMessage = document.getElementById('error-message');
    const currentData = document.getElementById('current-data');
    const forecastData = document.getElementById('forecast-data');
    const alertsData = document.getElementById('alerts-data');

    // Load default city on page load
    fetchWeather('London');

    searchBtn.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
        } else {
            showError('Please enter a city name.');
        }
    });

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });

    async function fetchWeather(city) {
        clearError();
        clearData();

        try {
            // Fetch current weather
            const currentResponse = await fetch(`${baseUrl}weather?q=${city}&appid=${apiKey}&units=metric`);
            if (!currentResponse.ok) {
                throw new Error(`Current weather: ${currentResponse.status} - ${currentResponse.statusText}`);
            }
            const currentWeather = await currentResponse.json();

            // Fetch forecast
            const forecastResponse = await fetch(`${baseUrl}forecast?q=${city}&appid=${apiKey}&units=metric`);
            if (!forecastResponse.ok) {
                throw new Error(`Forecast: ${forecastResponse.status} - ${forecastResponse.statusText}`);
            }
            const forecast = await forecastResponse.json();

            // Fetch alerts (using One Call API if available, but free tier may not support)
            let alerts = null;
            try {
                const alertsResponse = await fetch(`https://api.openweathermap.org/data/3.0/onecall?lat=${currentWeather.coord.lat}&lon=${currentWeather.coord.lon}&exclude=minutely,hourly,daily&appid=${apiKey}`);
                if (alertsResponse.ok) {
                    const alertsData = await alertsResponse.json();
                    alerts = alertsData.alerts || [];
                }
            } catch (alertError) {
                console.log('Alerts not available or API limit reached:', alertError);
            }

            renderCurrentWeather(currentWeather);
            renderForecast(forecast);
            renderAlerts(alerts);

        } catch (error) {
            showError(`Failed to fetch weather data: ${error.message}`);
        }
    }

    function renderCurrentWeather(data) {
        const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        currentData.innerHTML = `
            <div class="weather-item">
                <img src="${iconUrl}" alt="${data.weather[0].description}">
                <div>
                    <h3>${data.name}, ${data.sys.country}</h3>
                    <p>Temperature: ${data.main.temp}°C</p>
                    <p>Description: ${data.weather[0].description}</p>
                    <p>Humidity: ${data.main.humidity}%</p>
                    <p>Wind Speed: ${data.wind.speed} m/s</p>
                </div>
            </div>
        `;
    }

    function renderForecast(data) {
        const dailyForecast = {};
        data.list.forEach(item => {
            const date = new Date(item.dt * 1000).toDateString();
            if (!dailyForecast[date]) {
                dailyForecast[date] = item;
            }
        });

        forecastData.innerHTML = Object.values(dailyForecast).slice(0, 5).map(day => {
            const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
            return `
                <div class="forecast-day">
                    <p>${new Date(day.dt * 1000).toLocaleDateString()}</p>
                    <img src="${iconUrl}" alt="${day.weather[0].description}">
                    <p>${day.main.temp}°C</p>
                    <p>${day.weather[0].description}</p>
                </div>
            `;
        }).join('');
    }

    function renderAlerts(alerts) {
        if (alerts && alerts.length > 0) {
            alertsData.innerHTML = alerts.map(alert => `
                <div class="alert">
                    <h4>${alert.event}</h4>
                    <p>${alert.description}</p>
                    <p>Start: ${new Date(alert.start * 1000).toLocaleString()}</p>
                    <p>End: ${new Date(alert.end * 1000).toLocaleString()}</p>
                </div>
            `).join('');
        } else {
            alertsData.innerHTML = '<p>No weather alerts at this time.</p>';
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    function clearError() {
        errorMessage.textContent = '';
        errorMessage.style.display = 'none';
    }

    function clearData() {
        currentData.innerHTML = '';
        forecastData.innerHTML = '';
        alertsData.innerHTML = '';
    }
});
