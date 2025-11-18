const OPENWEATHER_API_KEY = '29326c2d00bcc86807257787acb36dd8';
const UNSPLASH_ACCESS_KEY = 'v452e02IaRkritbNDmJsBqUjJ2IooCc_KKdGB4sXHXc';

const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const infoContainer = document.getElementById('info-container');

async function fetchWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=uk`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok) {
            console.warn('Weather API error:', data);
            return null;
        }
        return data;
    } catch (err) {
        console.error('Weather fetch error:', err);
        return null;
    }
}

async function fetchCountryData(countryCode) {
    if (!countryCode) return null;
    try {
        const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
        const data = await response.json();
        if (!response.ok) {
            console.warn('Country API error:', data);
            return null;
        }
        return data;
    } catch (err) {
        console.error('Country fetch error:', err);
        return null;
    }
}

async function fetchCityPhoto(city) {
    try {
        const response = await fetch(`https://api.unsplash.com/search/photos?query=${city}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=1&orientation=landscape`);
        const data = await response.json();
        if (!response.ok) {
            console.warn('Unsplash API error:', data);
            return null;
        }
        return data;
    } catch (err) {
        console.error('Unsplash fetch error:', err);
        return null;
    }
}

function displayResults(weather, country, photo) {
    const weatherExists = !!weather;
    const photoExists = photo && photo.results && photo.results.length > 0;

    const temp = weatherExists ? Math.round(weather.main.temp) : '-';
    const description = weatherExists ? weather.weather[0].description : 'Погода не знайдена';
    const cityName = weatherExists ? weather.name : cityInput.value.trim();

    let countryName = 'Невідомо';
    let officialName = 'Невідомо';
    let flagUrl = '';
    let continent = '-';
    let population = '-';
    let capital = '-';

    if (country && country.length > 0) {
        const c = country[0];
        countryName = c.translations?.uk?.common || c.name?.common || 'Невідомо';
        officialName = c.translations?.uk?.official || c.name?.official || 'Невідомо';
        flagUrl = c.flags?.png || c.flags?.svg || '';
        continent = c.continents?.[0] || '-';
        population = c.population ? c.population.toLocaleString('uk-UA') : '-';
        capital = c.capital?.[0] || '-';
    }

    const imageUrl = photoExists ? photo.results[0].urls.regular : null;
    const photographer = photoExists ? photo.results[0].user.name : 'Невідомо';

    infoContainer.innerHTML = `
        <div class="photo-card">
            <h2>Фото 📸</h2>
            ${imageUrl ? `<img src="${imageUrl}" alt="Фото міста ${cityName}">
            <p>Автор: ${photographer}</p>` : `<p class="error">Фото для міста ${cityName} не знайдено.</p>`}
        </div>

        <div class="weather-card">
            <h2>Погода ☀️</h2>
            <p><strong>Місто:</strong> ${cityName}</p>
            ${weatherExists ? `
            <p><strong>Температура:</strong> ${temp}°C</p>
            <p><strong>Опис:</strong> ${description.charAt(0).toUpperCase() + description.slice(1)}</p>
            <p><strong>Вологість:</strong> ${weather.main.humidity}%</p>
            <p><strong>Швидкість вітру:</strong> ${weather.wind.speed} м/с</p>` : `<p>${description}</p>`}
        </div>

        <div class="country-card">
            <h2>Про Країну 🗺️</h2>
            <p><strong>Країна:</strong> ${countryName} ${flagUrl ? `<img src="${flagUrl}" alt="Прапор" width="20">` : ''}</p>
            <p><strong>Офіційна назва:</strong> ${officialName}</p>
            <p><strong>Континент:</strong> ${continent}</p>
            <p><strong>Населення:</strong> ${population}</p>
            <p><strong>Столиця:</strong> ${capital}</p>
        </div>
    `;
}

async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) {
        infoContainer.innerHTML = `<p class="error">Будь ласка, введіть назву міста.</p>`;
        return;
    }

    infoContainer.innerHTML = '<p class="placeholder-text">Завантаження даних...</p>';

    const [weatherData, photoData] = await Promise.all([
        fetchWeatherData(city),
        fetchCityPhoto(city)
    ]);

    let countryCode = weatherData?.sys?.country || null;

    const countryData = countryCode ? await fetchCountryData(countryCode) : null;

    displayResults(weatherData, countryData, photoData);
}

searchButton.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') handleSearch();
});
