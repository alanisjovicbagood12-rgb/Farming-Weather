
// Display today's date
document.getElementById("today").textContent =
    new Date().toDateString();


// Get Weather Information
async function getWeather() {

    const city = document.getElementById("city").value.trim();
    const message = document.getElementById("weather-message");

    if (!city) {
        message.textContent = "Please enter a city or municipality.";
        return;
    }

    message.textContent = "Loading weather information...";

    try {
        // Search city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            message.textContent = "Location not found.";
            return;
        }

        const place = geoData.results[0];

        // Get weather data
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`
        );

        const data = await response.json();

        const current = data.current;

        document.getElementById("temperature").textContent =
            current.temperature_2m + " °C";

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + " %";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        const weather = getWeatherDescription(current.weather_code);

        document.getElementById("condition").textContent = weather;

        document.getElementById("weather-description").textContent =
            `${place.name}, ${place.country}: ${weather}`;

        // Display forecast
        const forecast = document.getElementById("forecast-container");

        forecast.innerHTML = "";

        data.daily.time.forEach((day, index) => {

            const card = document.createElement("div");
            card.className = "forecast-card";

            const dayName = new Date(day + "T12:00:00")
                .toLocaleDateString("en-US", {
                    weekday: "short"
                });

            const description = getWeatherDescription(
                data.daily.weather_code[index]
            );

            card.innerHTML = `
                <h4>${dayName}</h4>
                <p>🌤️ ${description}</p>
                <p>⬆️ ${data.daily.temperature_2m_max[index]}°C</p>
                <p>⬇️ ${data.daily.temperature_2m_min[index]}°C</p>
            `;

            forecast.appendChild(card);
        });

        message.textContent = "Weather successfully updated!";

    } catch (error) {
        message.textContent =
            "Unable to load weather. Please check your internet connection.";
    }
}


// Weather Description
function getWeatherDescription(code) {

    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 67) return "Rainy";
    if (code <= 77) return "Snowy";
    if (code <= 82) return "Rain Showers";
    if (code <= 86) return "Snow Showers";
    if (code <= 99) return "Thunderstorm";

    return "Unknown";
}


// Crop Management
let crops = JSON.parse(localStorage.getItem("crops")) || [];

function displayCrops() {

    const cropList = document.getElementById("cropList");

    cropList.innerHTML = "";

    crops.forEach((crop, index) => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = crop.name;

        const dateCell = document.createElement("td");
        dateCell.textContent = crop.date;

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = function() {
            deleteCrop(index);
        };

        actionCell.appendChild(deleteButton);

        row.append(nameCell, dateCell, actionCell);

        cropList.appendChild(row);
    });
}


// Add Crop
function addCrop() {

    const name = document.getElementById("cropName").value.trim();
    const date = document.getElementById("plantDate").value;

    if (name === "" || date === "") {
        alert("Please complete all crop information.");
        return;
    }

    crops.push({
        name: name,
        date: date
    });

    localStorage.setItem("crops", JSON.stringify(crops));

    document.getElementById("cropName").value = "";
    document.getElementById("plantDate").value = "";

    displayCrops();

    alert("Crop successfully added!");
}


// Delete Crop
function deleteCrop(index) {

    crops.splice(index, 1);

    localStorage.setItem("crops", JSON.stringify(crops));

    displayCrops();
}


// Display saved crops
displayCrops();

// Automatically load initial weather
getWeather();
