const API_KEY = `1289192f9968863ca84198a921de7cbd`;
const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");
const errorDiv = document.querySelector("#error");
const weatherInfoDiv = document.querySelector("#weatherInfo");
const cityName = document.querySelector("#cityName");
const condition = document.querySelector("#condition");
const temperature = document.querySelector("#temperature");
const windSpeed = document.querySelector("#windSpeed");
const humidity = document.querySelector("#humidity");
const recentContainer = document.querySelector("#recentSearches");
const clearBtn = document.querySelector("#clearHistory");
const loadingSpinner = document.querySelector("#loading");
const forecastWrapper = document.querySelector("#forecastWrapper");

// Adding Event Listener to Button
searchBtn.addEventListener("click", fetchWeather);

async function fetchWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        displayError("Please Enter City Name");
        return;
    }

    loadingSpinner.classList.remove("hidden");      
    weatherInfoDiv.classList.add("hidden");

    // URLs for both Current Weather and 3-Hour Forecast
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const [currentRes, forecastRes] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl)
        ]);

        if (!currentRes.ok || !forecastRes.ok) throw new Error("City Not Found");

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();

        loadingSpinner.classList.add("hidden");
        displayWeather(currentData);
        displayForecast(forecastData); 
        updateRecentSearches(currentData.name);
    } catch (error) {
        loadingSpinner.classList.add("hidden");
        displayError("Incorrect City Name");
    }
}
// Function to update the Recent Searches list
function updateRecentSearches(city) {
    let searches = JSON.parse(localStorage.getItem("recentCities")) || [];
    searches = searches.filter(item => item.toLowerCase() !== city.toLowerCase());
    searches.unshift(city);
    if (searches.length > 5) searches.pop();
    localStorage.setItem("recentCities", JSON.stringify(searches));
    renderRecentButtons();
}
// Function to display the buttons on the screen
function renderRecentButtons() {
    const searches = JSON.parse(localStorage.getItem("recentCities")) || [];
    const clearBtn = document.querySelector("#clearHistory");
    recentContainer.innerHTML = "";

    if (searches.length > 0) {
        clearBtn.classList.add("visible");
    } else {
        clearBtn.classList.remove("visible");
    }
    searches.forEach(city => {
        const btn = document.createElement("button");
        btn.classList.add("recent-btn");
        btn.textContent = city;
        btn.onclick = () => {
            cityInput.value = city;
            fetchWeather();
        };
        recentContainer.appendChild(btn);
    });
}
// Event Listener for "Enter" key
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        fetchWeather();
    }
});
function displayError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = "block";
    weatherInfoDiv.classList.add("hidden");
}
function displayWeather(data) {
    errorDiv.style.display = "none";
    weatherInfoDiv.classList.remove("hidden");
    cityName.textContent = data.name;

    // const tempCard = temperature.parentElement;
    const condImgDiv = document.getElementById("conditionImage");
    const mainWeather = data.weather[0].main;
    const iconMap = {
        'Clear': 'fa-sun',
        'Clouds': 'fa-cloud',
        'Rain': 'fa-cloud-showers-heavy',
        'Drizzle': 'fa-cloud-rain',
        'Thunderstorm': 'fa-bolt-lightning',
        'Snow': 'fa-snowflake',
        'Mist': 'fa-smog',
        'Haze': 'fa-smog',
        'fog': 'fa-smog',
        'Smoke': 'fa-smog' 
        
    };
    const iconClass = iconMap[mainWeather] || 'fa-cloud';

    // tempCard.style.backgroundSize = "cover";
    // tempCard.style.backgroundPosition = "center";
    condImgDiv.style.backgroundSize = "cover";
    condImgDiv.style.backgroundPosition = "center";
    condImgDiv.style.backgroundRepeat = "no-repeat";

    switch (mainWeather) {
        case 'Clear':
            condImgDiv.style.backgroundImage = "url(asset/clearsunny.avif)";
            break;
        case 'Clouds':
            condImgDiv.style.backgroundImage = "url(asset/overcastclouds.jpg)";
            break;
        case 'Rain':
        case 'Drizzle':
            condImgDiv.style.backgroundImage = "url(asset/rainn.jpg)";
            break;
        case 'Thunderstorm':
            condImgDiv.style.backgroundImage = "url(asset/thunders.jpg)";
            break;
        case 'Snow':
            condImgDiv.style.backgroundImage = "url(asset/snowfalling.jpg)";
            break;
        case 'Mist':
        case 'Haze':
        case 'fog':
        case 'Smoke': 
            condImgDiv.style.backgroundImage = "url(asset/fog.jpg)";
            break;
        default:
            condImgDiv.style.background = "linear-gradient (to right, #064656, #76d6eb)";
       
            break;
    }

    const weatherCodition = data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1);
    condition.innerHTML = `${weatherCodition}<i class="fa-solid ${iconClass}"></i> `;
    temperature.textContent = data.main.temp;
    windSpeed.textContent = data.wind.speed;
    humidity.textContent = data.main.humidity;

}

document.querySelector("#clearHistory").addEventListener("click", () => {
    localStorage.removeItem("recentCities");
    renderRecentButtons();
});

function getLocalWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            loadingSpinner.classList.remove("hidden");
            weatherInfoDiv.classList.add("hidden");
              
           const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error("Location not found");
                const data = await response.json();
                
                loadingSpinner.classList.add("hidden");
                displayWeather(data);
            } catch (error) {
                loadingSpinner.classList.add("hidden");
                displayError("Could not fetch weather for your location.");
            }
        }, (error) => {
            console.warn("User denied geolocation or error occurred.");
        });
    }
}

window.addEventListener("load", () => {
    renderRecentButtons();
    cityInput.value = "Lahore";
    fetchWeather();
    console.log("App ready. Defaulting to Lahore weather...");
    // getLocalWeather(); 
    // console.log("App ready. Fetching local weather...");
});

//new code
function displayForecast(data) {
    forecastWrapper.innerHTML = "";
    
    const dailyForecast = data.list.slice(0,24);

    dailyForecast.forEach(item => {
        const time = new Date(item.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const temp = Math.round(item.main.temp);
        const iconCode = item.weather[0].icon;

        const card = document.createElement("div");
        card.classList.add("forecast-card");
        card.innerHTML = `
            <div class="time">${time}</div>
            <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="weather-icon">
            <div class="temp">${temp}°C</div>
            <div class="desc">${item.weather[0].main}</div>
        `;
        forecastWrapper.appendChild(card);
    });
}

// Scrolling Logic for the Buttons
document.querySelector("#nextBtn").addEventListener("click", () => {
    forecastWrapper.scrollBy({ left: 400, behavior: 'smooth' });
});

document.querySelector("#prevBtn").addEventListener("click", () => {
    forecastWrapper.scrollBy({ left: -400, behavior: 'smooth' });
});


//
//  Saved location
//
// Elements
const saveLocationBtn = document.getElementById('saveLocationBtn');
const sidebarBookmark = document.querySelector('.sidebar nav .fa-bookmark');
const savedScreen = document.getElementById('savedLocationsScreen');
const closeSavedBtn = document.getElementById('closeSavedBtn');
const savedList = document.getElementById('savedList');

//  Function to Save Location
saveLocationBtn.addEventListener('click', () => {
    const city = cityName.textContent; 
    if (!city || city === "City Name") return;

    let saved = JSON.parse(localStorage.getItem('weatherSaved')) || [];
    
    if (!saved.includes(city)) {
        saved.push(city);
        localStorage.setItem('weatherSaved', JSON.stringify(saved));
        saveLocationBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i>'; 
        alert(`${city} saved!`);
    } else {
        alert("City already saved.");
    }
});

//  Function to Open the Saved Screen
sidebarBookmark.addEventListener('click', () => {
    renderSavedLocations();
    savedScreen.classList.remove('hidden');
});

//  Close the Screen
closeSavedBtn.addEventListener('click', () => {
    savedScreen.classList.add('hidden');
});


function renderSavedLocations() {
    const saved = JSON.parse(localStorage.getItem('weatherSaved')) || [];
    savedList.innerHTML = "";

    if (saved.length === 0) {
        savedList.innerHTML ="<p style='grid-column: 1/-1;'>No saved locations yet.</p>";
        return;
    }

    saved.forEach(city => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        
        div.innerHTML = `
            <button class="delete-saved-btn" title="Remove ${city}">
                <i class="fa-solid fa-trash-can"></i>
            </button>
            <h3>${city}</h3>
        `;

        div.onclick = (e) => {

            if (e.target.closest('.delete-saved-btn')) {
                removeCity(city);
            } else {
                cityInput.value = city;
                fetchWeather();
                savedScreen.classList.add('hidden');
            }
        };
        
        savedList.appendChild(div);
    });
}

// function to handle the removal logic
function removeCity(cityToRemove) {
    let saved = JSON.parse(localStorage.getItem('weatherSaved')) || [];
    
    saved = saved.filter(city => city !== cityToRemove);
    
    localStorage.setItem('weatherSaved', JSON.stringify(saved));
    
    renderSavedLocations();
}


//     mode 
// Get the settings icon
const settingIcon = document.getElementById('settingIcon');

// Toggle Light/Dark Mode
settingIcon.addEventListener('click', () => {

    document.body.classList.toggle('light-mode');

    if (document.body.classList.contains('light-mode')) {
        localStorage.setItem('theme', 'light');
        settingIcon.classList.replace('fa-gear', 'fa-moon');
    } else {
        localStorage.setItem('theme', 'dark');
        settingIcon.classList.replace('fa-moon', 'fa-gear');
    }
});

// Check for saved theme on page load
window.addEventListener("load", () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        settingIcon.classList.replace('fa-gear', 'fa-moon');
    }
});