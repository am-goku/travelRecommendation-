// Travel Recommendation JavaScript
// This file handles fetching data from the API and displaying search results

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const resultsContainer = document.getElementById('results');

// Store fetched data globally
let travelData = null;

// Fetch data from the JSON file
async function fetchTravelData() {
    try {
        const response = await fetch('travel_recommendation_api.json');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Log the data to console to verify fetch is working
        console.log('Travel data fetched successfully:', data);

        return data;
    } catch (error) {
        console.error('Error fetching travel data:', error);
        return null;
    }
}

// Initialize data on page load
async function initializeData() {
    travelData = await fetchTravelData();
    if (travelData) {
        console.log('Countries:', travelData.countries);
        console.log('Temples:', travelData.temples);
        console.log('Beaches:', travelData.beaches);
    }
}

// ========================================
// TASK 10: Get current time for a timezone
// ========================================
// This function retrieves the current time for a specified timezone
// Uses the Date object and toLocaleTimeString method
function getLocalTime(timeZone) {
    try {
        const options = {
            timeZone: timeZone,
            hour12: true,
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric'
        };
        const localTime = new Date().toLocaleTimeString('en-US', options);
        console.log(`Current time in ${timeZone}:`, localTime);
        return localTime;
    } catch (error) {
        console.error(`Error getting time for ${timeZone}:`, error);
        return null;
    }
}

// Search function to find matching recommendations
// Handles all keyword variations using toLowerCase() method
// Examples: "beach", "Beach", "BEACH", "BeAcH" all match the same results
function searchRecommendations(keyword) {
    if (!travelData || !keyword) {
        return [];
    }

    // Convert the search keyword to lowercase for case-insensitive matching
    // This handles all variations: "Beach", "BEACH", "beach", "BeAcH", etc.
    const searchTerm = keyword.toLowerCase().trim();
    let results = [];

    console.log(`Searching for: "${keyword}" (converted to: "${searchTerm}")`);

    // Define keyword variations for each category
    // Using toLowerCase() means we only need lowercase versions
    const beachKeywords = ['beach', 'beaches'];
    const templeKeywords = ['temple', 'temples'];
    const countryKeywords = ['country', 'countries'];

    // Check if search term matches beach keywords
    // Handles: "beach", "Beach", "BEACH", "beaches", "Beaches", "BEACHES", etc.
    const isBeachSearch = beachKeywords.some(kw => searchTerm.includes(kw));

    // Check if search term matches temple keywords
    // Handles: "temple", "Temple", "TEMPLE", "temples", "Temples", "TEMPLES", etc.
    const isTempleSearch = templeKeywords.some(kw => searchTerm.includes(kw));

    // Check if search term matches country keywords
    // Handles: "country", "Country", "COUNTRY", "countries", "Countries", "COUNTRIES", etc.
    const isCountrySearch = countryKeywords.some(kw => searchTerm.includes(kw));

    // Search in beaches if keyword matches beach variations
    if (isBeachSearch) {
        console.log('Beach keyword detected - showing all beaches');
        results = results.concat(travelData.beaches.map(beach => ({
            name: beach.name,
            imageUrl: beach.imageUrl,
            description: beach.description,
            category: 'Beach',
            timeZone: beach.timeZone
        })));
    }

    // Search in temples if keyword matches temple variations
    if (isTempleSearch) {
        console.log('Temple keyword detected - showing all temples');
        results = results.concat(travelData.temples.map(temple => ({
            name: temple.name,
            imageUrl: temple.imageUrl,
            description: temple.description,
            category: 'Temple',
            timeZone: temple.timeZone
        })));
    }

    // Search in countries if keyword matches country variations
    if (isCountrySearch) {
        console.log('Country keyword detected - showing all countries');
        travelData.countries.forEach(country => {
            country.cities.forEach(city => {
                results.push({
                    name: city.name,
                    imageUrl: city.imageUrl,
                    description: city.description,
                    category: 'Country',
                    timeZone: city.timeZone
                });
            });
        });
    }

    // Search by specific country name (case-insensitive)
    // Handles: "Australia", "AUSTRALIA", "australia", "Japan", "JAPAN", "japan", etc.
    travelData.countries.forEach(country => {
        if (country.name.toLowerCase().includes(searchTerm)) {
            console.log(`Country match found: ${country.name}`);
            country.cities.forEach(city => {
                // Avoid duplicates
                if (!results.find(r => r.name === city.name)) {
                    results.push({
                        name: city.name,
                        imageUrl: city.imageUrl,
                        description: city.description,
                        category: country.name,
                        timeZone: city.timeZone
                    });
                }
            });
        }
    });

    // Search by city name (case-insensitive)
    // Handles: "Sydney", "SYDNEY", "sydney", "Tokyo", "TOKYO", "tokyo", etc.
    travelData.countries.forEach(country => {
        country.cities.forEach(city => {
            if (city.name.toLowerCase().includes(searchTerm)) {
                // Avoid duplicates
                if (!results.find(r => r.name === city.name)) {
                    results.push({
                        name: city.name,
                        imageUrl: city.imageUrl,
                        description: city.description,
                        category: country.name,
                        timeZone: city.timeZone
                    });
                }
            }
        });
    });

    // Search by beach name (case-insensitive)
    // Handles: "Bora Bora", "BORA BORA", "bora bora", "Copacabana", etc.
    travelData.beaches.forEach(beach => {
        if (beach.name.toLowerCase().includes(searchTerm)) {
            if (!results.find(r => r.name === beach.name)) {
                results.push({
                    name: beach.name,
                    imageUrl: beach.imageUrl,
                    description: beach.description,
                    category: 'Beach',
                    timeZone: beach.timeZone
                });
            }
        }
    });

    // Search by temple name (case-insensitive)
    // Handles: "Angkor Wat", "ANGKOR WAT", "angkor wat", "Taj Mahal", etc.
    travelData.temples.forEach(temple => {
        if (temple.name.toLowerCase().includes(searchTerm)) {
            if (!results.find(r => r.name === temple.name)) {
                results.push({
                    name: temple.name,
                    imageUrl: temple.imageUrl,
                    description: temple.description,
                    category: 'Temple',
                    timeZone: temple.timeZone
                });
            }
        }
    });

    console.log(`Found ${results.length} results for "${keyword}":`, results);
    return results;
}

// Display results in the results container
function displayResults(results) {
    // Clear previous results
    resultsContainer.innerHTML = '';

    if (results.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <h3>No results found</h3>
                <p>Try searching for "beach", "temple", "Australia", "Japan", "Brazil", or specific destinations.</p>
            </div>
        `;
        return;
    }

    // Create results grid
    const resultsGrid = document.createElement('div');
    resultsGrid.className = 'results-grid';

    results.forEach(result => {
        const card = document.createElement('div');
        card.className = 'result-card';

        // Get local time for the destination (Task 10)
        const localTime = result.timeZone ? getLocalTime(result.timeZone) : null;
        const timeHTML = localTime ? `<p class="result-time">🕐 Local Time: ${localTime}</p>` : '';

        card.innerHTML = `
            <div class="result-image">
                <img src="${result.imageUrl}" alt="${result.name}" loading="lazy">
                <span class="result-category">${result.category}</span>
            </div>
            <div class="result-content">
                <h3 class="result-title">${result.name}</h3>
                <p class="result-description">${result.description}</p>
                ${timeHTML}
                <a href="#" class="btn btn-visit">Visit</a>
            </div>
        `;

        resultsGrid.appendChild(card);
    });

    resultsContainer.appendChild(resultsGrid);

    // Scroll to results
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ========================================
// TASK 9: Clear/Reset Button Function
// ========================================
// This function clears all search results and resets the search input
// Called when the user clicks the Reset/Clear button in the navbar
function clearResults() {
    // Clear the results container
    resultsContainer.innerHTML = '';

    // Clear the search input field
    searchInput.value = '';

    // Log to console for debugging
    console.log('Results cleared - search input and results container reset');

    // Scroll back to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Alternative function name for clarity (both work the same way)
function btnClear() {
    clearResults();
}

// ========================================
// Event Listeners
// ========================================

// Search button click - displays results only after clicking
searchBtn.addEventListener('click', function () {
    const keyword = searchInput.value;
    if (keyword.trim()) {
        const results = searchRecommendations(keyword);
        displayResults(results);
    } else {
        alert('Please enter a search keyword');
    }
});

// Reset/Clear button click - clears all results
resetBtn.addEventListener('click', function () {
    clearResults();
});

// Allow search on Enter key press
searchInput.addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
        searchBtn.click();
    }
});

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    initializeData();
    console.log('Travel Recommendation App initialized');
});
