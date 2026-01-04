// ------------------- Global State -------------------
let currentComparisonType = '';
let comparisonItems = [];
let comparisonData = [];
let battleContestants = { contestant1: null, contestant2: null };

// ------------------- API Configurations -------------------
const API_CONFIGS = {
    pokemon: {
        baseUrl: 'https://pokeapi.co/api/v2/pokemon',
        exampleItems: ['pikachu', 'charmander', 'squirtle', 'bulbasaur', 'eevee']
    },
    starwars: {
        baseUrl: 'https://swapi.tech/api/people',
        exampleItems: [1, 2, 3, 4, 5],
        characterNames: ['Luke Skywalker', 'C-3PO', 'R2-D2', 'Darth Vader', 'Leia Organa']
    },
    weather: {
        baseUrl: 'https://api.openweathermap.org/data/2.5/weather',
        apiKey: '957fe679e8d222add95b1d3d34e20a59', // Using the provided API key
        exampleItems: ['London', 'Paris', 'Tokyo', 'New York', 'Sydney'],
        getApiKey: function() {
            return '957fe679e8d222add95b1d3d34e20a59'.trim(); // Always return the hardcoded key
        }
    },
    countries: {
        baseUrl: 'https://restcountries.com/v3.1/name',
        exampleItems: ['United States', 'Japan', 'Germany', 'Brazil', 'Australia']
    }
};

// ------------------- Initialize App -------------------
document.addEventListener('DOMContentLoaded', function () {
    // Initialize dark mode based on user preference
    checkDarkModePreference();
    initializeCodeTabs();
    setupEventListeners();
    console.log('🚀 Comparison Dashboard initialized');
    try { if (API_CONFIGS.weather && API_CONFIGS.weather.apiKey && API_CONFIGS.weather.apiKey !== 'YOUR_API_KEY_HERE') { localStorage.setItem('weatherApiKey', API_CONFIGS.weather.apiKey); } } catch (e) {}
});

// ------------------- Event Listeners -------------------
function setupEventListeners() {
    const itemInput = document.getElementById('itemInput');
    if (itemInput) {
        itemInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') addItem();
        });
    }
}

// ------------------- Code Tabs -------------------
function initializeCodeTabs() {
    const tabButtons = document.querySelectorAll('.code-tab');
    const tabPanels = document.querySelectorAll('.code-panel');
    
    // Search terms for each tab
    const searchTerms = {
        'parallel': 'JavaScript Promise.all() parallel requests',
        'comparison': 'JavaScript array comparison algorithms',
        'visualization': 'Data visualization with JavaScript D3.js'
    };

    function handleTabClick(button) {
        const targetTab = button.dataset.tab;
        console.log('Tab clicked:', targetTab);
        
        // Update active tab UI
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabPanels.forEach(panel => panel.classList.remove('active'));
        button.classList.add('active');
        
        const targetPanel = document.getElementById(targetTab);
        if (targetPanel) targetPanel.classList.add('active');
        
        // Perform search for the active tab
        if (searchTerms[targetTab]) {
            console.log('Performing search for:', searchTerms[targetTab]);
            performTabSearch(searchTerms[targetTab]);
        }
    }

    // Add click event listeners to all tabs
    tabButtons.forEach(button => {
        button.addEventListener('click', () => handleTabClick(button));
    });
    
    // Initialize the first tab
    const activeTab = document.querySelector('.code-tab.active');
    if (activeTab && searchTerms[activeTab.dataset.tab]) {
        console.log('Initializing with tab:', activeTab.dataset.tab);
        handleTabClick(activeTab);
    } else if (tabButtons.length > 0) {
        // If no active tab is found, activate the first one
        console.log('No active tab found, activating first tab');
        tabButtons[0].classList.add('active');
        const firstPanel = document.querySelector('.code-panel');
        if (firstPanel) firstPanel.classList.add('active');
        if (searchTerms[tabButtons[0].dataset.tab]) {
            performTabSearch(searchTerms[tabButtons[0].dataset.tab]);
        }
    }
}

// Perform search based on tab selection
function performTabSearch(searchTerm) {
    // Create a search result element or update existing one
    let searchResults = document.getElementById('tab-search-results');
    if (!searchResults) {
        searchResults = document.createElement('div');
        searchResults.id = 'tab-search-results';
        searchResults.className = 'tab-search-results';
        const codeContent = document.querySelector('.code-content');
        if (codeContent) {
            codeContent.insertBefore(searchResults, codeContent.firstChild);
        }
    }
    
    // Show loading state
    searchResults.innerHTML = `
        <div class="search-loading">
            <div class="spinner"></div>
            <p>Searching for: <strong>${searchTerm}</strong>...</p>
        </div>
    `;
    
    // Simulate search (in a real app, you would make an API call here)
    setTimeout(() => {
        searchResults.innerHTML = `
            <div class="search-results">
                <h4>Search results for: <em>${searchTerm}</em></h4>
                <ul>
                    <li><a href="https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(searchTerm)}" target="_blank">MDN Web Docs: ${searchTerm}</a></li>
                    <li><a href="https://www.google.com/search?q=${encodeURIComponent('JavaScript ' + searchTerm)}" target="_blank">Google: JavaScript ${searchTerm}</a></li>
                    <li><a href="https://stackoverflow.com/search?q=${encodeURIComponent(searchTerm)}" target="_blank">Stack Overflow: ${searchTerm}</a></li>
                </ul>
            </div>
        `;
    }, 800);
}

// ------------------- Start Comparison -------------------
function startComparison(type) {
    // First show the dashboard
    document.querySelector('.comparison-selector').style.display = 'none';
    const dashboard = document.getElementById('comparisonDashboard');
    dashboard.style.display = 'block';
    
    // Then update the title
    document.getElementById('dashboardTitle').textContent = getComparisonTitle(type);
    
    // Reset state
    comparisonItems = [];
    comparisonData = [];
    battleContestants = { contestant1: null, contestant2: null };
    currentComparisonType = type;
    
    // Clear the grid
    const grid = document.querySelector('.comparison-grid');
    if (grid) grid.innerHTML = '';
    
    // Reset battle UI
    updateBattleUI();
    
    // Now that the dashboard is visible, set up quick start buttons
    setupQuickStartButtons(type);
    
    // Show loading state
    showLoading(`Preparing ${type} comparison...`);
    
    // Load initial examples
    loadInitialExamples(type);
    
    // Set up a small delay to ensure the UI is updated
    setTimeout(() => {
        // Re-render the grid in case any items were added
        renderComparisonGrid();
        
        // Scroll into view
        dashboard.scrollIntoView({ behavior: 'smooth' });
        
        // Hide loading state
        hideLoading();
    }, 100);
}

// ------------------- Close Dashboard -------------------
function closeDashboard() {
    try {
        // Force a hard reload to clear all states
        window.location.href = window.location.href.split('?')[0];
        window.location.reload(true); // Force reload from server, not from cache
    } catch (error) {
        console.error('Error during page reset:', error);
        // Fallback to standard reload if there's an error
        window.location.reload();
    }
    return false; // Prevent any default behavior
}

function getComparisonTitle(type) {
    const titles = {
        pokemon: '🔴 Pokémon Battle Stats Comparison',
        starwars: '⭐ Star Wars Characters Comparison',
        weather: '🌍 Weather Cities Comparison',
        countries: '🗺️ Country Facts Comparison'
    };
    return titles[type] || 'Comparison Dashboard';
}

// ------------------- Quick Start Buttons -------------------
function setupQuickStartButtons(type) {
    console.log('Setting up quick start buttons for type:', type);
    
    // First check if the container exists
    const container = document.getElementById('quickStartButtons');
    if (!container) {
        console.warn('quickStartButtons container not found in the DOM');
        return; // Exit early if container doesn't exist
    }

    // Then check if the type is valid
    const config = API_CONFIGS[type];
    if (!config) {
        console.error('Invalid comparison type:', type);
        return;
    }

    // Now we can safely proceed with the rest of the function
    try {
        const examples = config.exampleItems ? config.exampleItems.slice(0, 4) : [];
        console.log('Example items:', examples);
        
        // Only set innerHTML if we have examples
        if (examples.length > 0) {
            container.innerHTML = examples.map(item => {
                const displayName = type === 'starwars' && API_CONFIGS.starwars.characterNames
                    ? API_CONFIGS.starwars.characterNames[item - 1] || item
                    : item;
                return `<button onclick="addQuickStartItem('${item}')" class="btn btn-outline">${displayName}</button>`;
            }).join('');
            console.log('Quick start buttons updated successfully');
        } else {
            container.innerHTML = '<p>No quick start examples available</p>';
        }
    } catch (error) {
        console.error('Error setting up quick start buttons:', error);
        // Clear the container in case of error
        container.innerHTML = '<p>Error loading quick start options</p>';
    }
}

async function loadInitialExamples(type) {
    const examples = API_CONFIGS[type].exampleItems.slice(0, 2);
    for (const item of examples) await addItemToComparison(item);
}

// ------------------- Random Item -------------------
window.loadRandomItem = function() {
    if (!currentComparisonType) return;
    
    const config = API_CONFIGS[currentComparisonType];
    if (!config) return;
    
    // Get a random item that's not already in the comparison
    let randomItem;
    let attempts = 0;
    const maxAttempts = 50; // Prevent infinite loops
    
    while (attempts < maxAttempts) {
        attempts++;
        
        if (config.exampleItems && config.exampleItems.length > 0) {
            const randomIndex = Math.floor(Math.random() * config.exampleItems.length);
            randomItem = config.exampleItems[randomIndex];
        } else if (currentComparisonType === 'starwars') {
            randomItem = Math.floor(Math.random() * 83) + 1;
        } else if (currentComparisonType === 'pokemon') {
            randomItem = Math.floor(Math.random() * 1000) + 1;
        } else if (currentComparisonType === 'weather') {
            const cities = ['London', 'New York', 'Tokyo', 'Paris', 'Sydney', 'Dubai', 'Moscow', 'Beijing'];
            randomItem = cities[Math.floor(Math.random() * cities.length)];
        } else if (currentComparisonType === 'countries') {
            const countries = ['France', 'Germany', 'Brazil', 'Japan', 'Australia', 'Canada', 'India', 'South Africa'];
            randomItem = countries[Math.floor(Math.random() * countries.length)];
        }
        
        // Check if this item is already in the comparison
        const itemExists = comparisonData.some(item => {
            if (currentComparisonType === 'pokemon' && item.id === randomItem) return true;
            if (item.name && (item.name === randomItem || (typeof item.name === 'string' && item.name.toLowerCase() === String(randomItem).toLowerCase()))) return true;
            return false;
        });
        
        if (!itemExists) {
            break;
        }
        
        randomItem = null; // Reset and try again
    }
    
    if (randomItem) {
        addItemToComparison(randomItem);
    } else {
        showError('Could not find a unique random item to add');
    }
};

// ------------------- Add Items -------------------
window.addItem = async function () {
    const itemInput = document.getElementById('itemInput');
    const item = itemInput.value.trim();
    const errorDiv = document.getElementById('errorMessage');
    
    if (!item) {
        showError('Please enter an item to compare');
        return;
    }
    
    // Check for duplicate items
    if (comparisonItems.some(i => i.toLowerCase() === item.toLowerCase())) {
        showError('This item has already been added');
        return;
    }
    
    try {
        showLoading(`Fetching ${item}...`);
        await addItemToComparison(item);
        itemInput.value = '';
        if (errorDiv) errorDiv.textContent = '';
    } catch (error) {
        console.error('Error adding item:', error);
        showError(`Failed to add ${item}: ${error.message}`);
    } finally {
        hideLoading();
    }
};

function showError(message) {
    // Check if we have a notification container
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // Create error message
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.innerHTML = `
        <span class="error-icon">⚠️</span>
        <span class="error-text">${message}</span>
    `;
    
    // Add to notification container
    notification.prepend(errorMessage);
    
    // Remove error message after 5 seconds
    setTimeout(() => {
        errorMessage.classList.add('fade-out');
        setTimeout(() => {
            if (errorMessage.parentNode) {
                errorMessage.parentNode.removeChild(errorMessage);
            }
            // Remove notification container if empty
            if (notification && notification.children.length === 0) {
                notification.parentNode.removeChild(notification);
            }
        }, 500);
    }, 5000);
}

window.addQuickStartItem = function (item) {
    addItemToComparison(item);
};

async function addItemToComparison(item) {
    if (comparisonItems.length >= 6) {
        alert('Maximum 6 items allowed for comparison');
        return;
    }
    showLoading(`Adding ${item}...`);
    try {
        let data;
        if (currentComparisonType === 'pokemon') data = await fetchPokemon(item);
        else data = await fetchGenericItem(item);

        comparisonItems.push(item.toString().toLowerCase());
        comparisonData.push(data);
        renderComparisonGrid();
        updateComparisonStats();
    } catch (err) {
        console.error(err);
        alert(`Could not add ${item}: ${err.message}`);
    } finally {
        hideLoading();
    }
}

// ------------------- Fetch Pokémon -------------------
async function fetchPokemon(item) {
    if (!item) {
        throw new Error('No Pokémon name or ID provided');
    }
    
    const url = `${API_CONFIGS.pokemon.baseUrl}/${encodeURIComponent(item.toString().toLowerCase().trim())}`;
    
    try {
        showLoading(`Fetching ${item}...`);
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`Pokémon "${item}" not found`);
            } else {
                throw new Error(`Failed to fetch Pokémon: ${response.status} ${response.statusText}`);
            }
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching Pokémon:', error);
        showError(`Error fetching Pokémon: ${error.message}`);
        return null;
    } finally {
        hideLoading();
    }
}

// ------------------- Fetch Generic Item -------------------
async function fetchGenericItem(item) {
    if (!currentComparisonType || !API_CONFIGS[currentComparisonType]) {
        throw new Error('Invalid comparison type');
    }

    const config = API_CONFIGS[currentComparisonType];
    let url;
    const options = {};
    
    try {
        if (currentComparisonType === 'starwars') {
            url = `${API_CONFIGS.starwars.baseUrl}/${item}`;
            // Add CORS proxy to avoid CORS issues
            // Use a more reliable CORS proxy
            const proxyUrl = 'https://api.allorigins.win/raw?url=';
            url = proxyUrl + encodeURIComponent(`${API_CONFIGS.starwars.baseUrl}/${item}`);
            // Remove headers as they're not needed with this proxy
            options.headers = {
                'X-Requested-With': 'XMLHttpRequest'
            };
        } else if (currentComparisonType === 'weather') {
            const apiKey = '957fe679e8d222add95b1d3d34e20a59'.trim(); // Directly use the key
            console.log('Using API Key:', apiKey);
            url = `${API_CONFIGS.weather.baseUrl}?q=${encodeURIComponent(item)}&units=metric&appid=${apiKey}`;
            console.log('Weather request URL:', url);
            console.log('Current comparison type:', currentComparisonType);
            console.log('API Config:', API_CONFIGS.weather);
        } else if (currentComparisonType === 'countries') {
            url = `${API_CONFIGS.countries.baseUrl}/${encodeURIComponent(item)}?fullText=true`;
        } else {
            throw new Error('Unsupported comparison type');
        }
        
        showLoading(`Fetching ${item}...`);
        const response = await fetch(url, options);
        
        if (!response.ok) {
            let serverMsg = '';
            try {
                const ct = response.headers.get('content-type') || '';
                if (ct.includes('application/json')) {
                    const j = await response.json();
                    serverMsg = j?.message ? ` - ${j.message}` : '';
                } else {
                    const t = await response.text();
                    serverMsg = t ? ` - ${t.slice(0,200)}` : '';
                }
            } catch (_) {}
            throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}${serverMsg}`);
        }
        
        let data = await response.json();
        
        // Handle different API response formats
        if (currentComparisonType === 'starwars') {
            if (!data || typeof data !== 'object') {
                throw new Error('Invalid data format from Star Wars API');
            }
            data = data.result || data; // Handle both direct result and nested result
        } else if (currentComparisonType === 'countries') {
            if (!Array.isArray(data) || data.length === 0) {
                throw new Error('No country data found');
            }
            data = data[0]; // Take first result for countries
        }
        
        return data;
    } catch (error) {
        console.error(`Error fetching ${currentComparisonType} data:`, error);
        showError(`Failed to fetch ${currentComparisonType} data: ${error.message}`);
        return null;
    } finally {
        hideLoading();
    }
}

// ------------------- Remove Items -------------------
window.removeItem = function (index) {
    if (index < 0 || index >= comparisonItems.length) {
        console.error('Invalid index for removeItem:', index);
        return;
    }
    
    comparisonItems.splice(index, 1);
    comparisonData.splice(index, 1);
    
    // Reset battle contestants if needed
    if (battleContestants.contestant1 === index || battleContestants.contestant2 === index) {
        battleContestants = { contestant1: null, contestant2: null };
    }
    
    renderComparisonGrid();
    updateComparisonStats();
    updateBattleUI();
    updateComparisonStats();
}

// ------------------- Render Grid -------------------
function renderComparisonGrid() {
    const grid = document.getElementById('comparisonGrid');
    if (!grid) {
        console.error('Comparison grid element not found');
        return;
    }

    if (comparisonData.length === 0) {
        // Show empty state with quick start buttons
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>Start Your Comparison</h3>
                <p>Add items using the form above to begin comparing</p>
                <div class="quick-start">
                    <h4>Quick Start Examples:</h4>
                    <div id="quickStartButtons" class="quick-start-buttons">
                        <!-- Quick start buttons will be populated based on comparison type -->
                    </div>
                </div>
            </div>`;
    } else {
        // Generate cards for comparison items
        grid.innerHTML = comparisonData.map((item, index) => 
            generateItemCard(item, index)
        ).join('');
    }
    
    // Update battle UI after rendering
    updateBattleUI();
}


// ------------------- Card Generators -------------------
function generateItemCard(item, index) {
    switch (currentComparisonType) {
        case 'pokemon': return generatePokemonCard(item, index);
        case 'starwars': return generateStarWarsCard(item, index);
        case 'weather': return generateWeatherCard(item, index);
        case 'countries': return generateCountryCard(item, index);
        default: return '<div class="comparison-card">Unknown item type</div>';
    }
}

function generatePokemonCard(pokemon, index) {
    const types = pokemon.types?.map(t => t.type?.name).join(', ') || 'Unknown';
    const image = pokemon.sprites?.front_default || 'https://via.placeholder.com/96?text=No+Image';
    return `<div class="comparison-card" data-index="${index}">
        <div class="card-header">
            <h3>${pokemon.name || 'Unknown'}</h3>
            <button onclick="removeItem(${index})" class="remove-btn">×</button>
        </div>
        <div class="card-content">
            <img src="${image}" alt="${pokemon.name}" class="pokemon-image">
            <div class="stats">
                <p>Type: ${types}</p>
                <p>HP: ${pokemon.stats?.[0]?.base_stat ?? 'N/A'}</p>
                <p>Attack: ${pokemon.stats?.[1]?.base_stat ?? 'N/A'}</p>
                <p>Defense: ${pokemon.stats?.[2]?.base_stat ?? 'N/A'}</p>
                <p>Sp. Atk: ${pokemon.stats?.[3]?.base_stat ?? 'N/A'}</p>
                <p>Sp. Def: ${pokemon.stats?.[4]?.base_stat ?? 'N/A'}</p>
                <p>Speed: ${pokemon.stats?.[5]?.base_stat ?? 'N/A'}</p>
            </div>
        </div>
        <button onclick="selectForBattle(${index})" class="battle-btn">Select for Battle</button>
    </div>`;
}

function generateStarWarsCard(character, index) {
    return `<div class="comparison-card" data-index="${index}">
        <div class="card-header">
            <h3>${character.name || 'Unknown'}</h3>
            <button onclick="removeItem(${index})" class="remove-btn">×</button>
        </div>
        <div class="card-content">
            <div class="stats">
                <p>Height: ${character.height || 'N/A'} cm</p>
                <p>Mass: ${character.mass || 'N/A'} kg</p>
                <p>Hair Color: ${character.hair_color || 'N/A'}</p>
                <p>Birth Year: ${character.birth_year || 'N/A'}</p>
                <p>Gender: ${character.gender || 'N/A'}</p>
            </div>
        </div>
        <button onclick="selectForBattle(${index})" class="battle-btn">Select for Battle</button>
    </div>`;
}

function generateWeatherCard(weather, index) {
    const icon = getWeatherIcon(weather.weather?.[0]?.main);
    return `<div class="comparison-card" data-index="${index}">
        <div class="card-header">
            <h3>${weather.name || 'Unknown'}</h3>
            <button onclick="removeItem(${index})" class="remove-btn">×</button>
        </div>
        <div class="card-content">
            <div class="weather-icon">${icon}</div>
            <div class="stats">
                <p>${Math.round(weather.main?.temp ?? 0)}°C</p>
                <p>${weather.weather?.[0]?.description ?? 'N/A'}</p>
                <p>Humidity: ${weather.main?.humidity ?? 'N/A'}%</p>
                <p>Wind: ${weather.wind?.speed ?? 'N/A'} m/s</p>
            </div>
        </div>
        <button onclick="selectForBattle(${index})" class="battle-btn">Compare Weather</button>
    </div>`;
}

function getWeatherIcon(type) {
    const icons = { Clear:'☀️', Clouds:'☁️', Rain:'🌧️', Snow:'❄️', Thunderstorm:'⛈️', Drizzle:'🌦️', Mist:'🌫️', default:'🌈' };
    return icons[type] || icons.default;
}

function generateCountryCard(country, index) {
    const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
    const currencies = country.currencies ? Object.values(country.currencies).map(c=>c.name).join(', ') : 'N/A';
    return `<div class="comparison-card" data-index="${index}">
        <div class="card-header">
            <h3>${country.name?.common || 'Unknown'}</h3>
            <button onclick="removeItem(${index})" class="remove-btn">×</button>
        </div>
        <div class="card-content">
            <img src="${country.flags?.png || ''}" alt="${country.name?.common || 'Flag'}" class="country-flag">
            <div class="stats">
                <p>Capital: ${country.capital?.[0] ?? 'N/A'}</p>
                <p>Region: ${country.region ?? 'N/A'}</p>
                <p>Population: ${country.population?.toLocaleString() ?? 'N/A'}</p>
                <p>Languages: ${languages}</p>
                <p>Currency: ${currencies}</p>
            </div>
        </div>
        <button onclick="selectForBattle(${index})" class="battle-btn">Compare Countries</button>
    </div>`;
}

// ------------------- Comparison Stats -------------------
function updateComparisonStats() {
    const statsDiv = document.getElementById('comparisonStats');
    if (!statsDiv || comparisonData.length < 2) { statsDiv.style.display = 'none'; return; }

    statsDiv.style.display = 'block';
    const stats = generateStats();
    statsDiv.innerHTML = `<h3>📊 Comparison Stats</h3><div class="stats-grid">${stats.map(s=>`<div class="stat-item"><span class="stat-label">${s.label}</span><span class="stat-value">${s.value}</span></div>`).join('')}</div>`;
}

function generateStats() {
    if (currentComparisonType === 'weather') {
        const temps = comparisonData.map(w => w.main?.temp ?? 0);
        const avg = (temps.reduce((a,b)=>a+b,0)/temps.length).toFixed(1);
        return [
            { label:'🌡️ Average Temp', value:`${avg}°C` },
            { label:'🔥 Hottest', value:getExtremeWeather('max') },
            { label:'❄️ Coldest', value:getExtremeWeather('min') }
        ];
    }
    return [];
}

function getExtremeWeather(extreme){
    const temps = comparisonData.map(w=>w.main?.temp ?? 0);
    const idx = extreme==='max'? temps.indexOf(Math.max(...temps)) : temps.indexOf(Math.min(...temps));
    const city = comparisonData[idx]?.name ?? 'Unknown';
    return `${city} (${Math.round(temps[idx])}°C)`;
}

// ------------------- Battle Mode -------------------
window.selectForBattle = function(index) {
    const item = comparisonData[index];
    if (!item) return;

    // Toggle selection
    if (battleContestants.contestant1 === index) {
        battleContestants.contestant1 = null;
    } else if (battleContestants.contestant2 === index) {
        battleContestants.contestant2 = null;
    } else if (battleContestants.contestant1 === null) {
        battleContestants.contestant1 = index;
    } else if (battleContestants.contestant2 === null) {
        battleContestants.contestant2 = index;
    } else {
        // If both slots are full, replace the second one
        battleContestants.contestant2 = index;
    }

    updateBattleUI();
};

function updateBattleUI() {
    const cards = document.querySelectorAll('.comparison-card');
    
    cards.forEach((card, index) => {
        card.classList.remove('selected-for-battle', 'contestant1', 'contestant2');
        
        if (index === battleContestants.contestant1) {
            card.classList.add('selected-for-battle', 'contestant1');
        } else if (index === battleContestants.contestant2) {
            card.classList.add('selected-for-battle', 'contestant2');
        }
    });

    // Update battle button state
    const battleButton = document.getElementById('startBattleBtn');
    if (battleButton) {
        battleButton.disabled = battleContestants.contestant1 === null || battleContestants.contestant2 === null;
    }
}

window.startBattle = function() {
    if (battleContestants.contestant1 === null || battleContestants.contestant2 === null) {
        showError('Please select two items to battle!');
        return;
    }

    const a = comparisonData[battleContestants.contestant1];
    const b = comparisonData[battleContestants.contestant2];

    // Calculate scores based on comparison type
    const scoreA = calculateBattleScore(a);
    const scoreB = calculateBattleScore(b);

    // Determine winner
    let result;
    if (Math.abs(scoreA - scoreB) < 0.1) { // Consider it a draw if scores are very close
        result = {
            isDraw: true,
            contestant1: { item: a, score: scoreA },
            contestant2: { item: b, score: scoreB }
        };
    } else {
        const winner = scoreA > scoreB ? battleContestants.contestant1 : battleContestants.contestant2;
        result = {
            isDraw: false,
            winner: comparisonData[winner],
            winnerIndex: winner,
            contestant1: { item: a, score: scoreA },
            contestant2: { item: b, score: scoreB }
        };
    }

    showBattleResult(result);
};

function calculateBattleScore(item) {
    if (!item) return 0;
    
    switch (currentComparisonType) {
        case 'pokemon':
            // Calculate weighted score for Pokémon
            return (item.stats || []).reduce((total, stat, index) => {
                // Weight different stats differently
                const weights = [1, 1.2, 1.1, 1, 1, 0.8]; // HP, Attack, Defense, Sp. Atk, Sp. Def, Speed
                return total + (stat.base_stat * (weights[index] || 1));
            }, 0);

        case 'weather':
            // Higher temperature is better, but consider other factors too
            const temp = item.main?.temp || 0;
            const humidity = item.main?.humidity || 0;
            const wind = item.wind?.speed || 0;
            // Higher score for better weather (higher temp, moderate humidity, lower wind)
            return temp + (100 - Math.abs(50 - humidity)) / 2 - wind;

        case 'countries':
            // Score based on development and population
            const population = item.population || 0;
            const area = item.area || 1; // Avoid division by zero
            const density = population / area;
            return (population / 1000000) + (density / 1000) + ((item.area || 0) / 1000000);

        case 'starwars':
            // Simple height + mass for Star Wars characters
            const height = parseInt(item.height) || 0;
            const mass = parseInt(item.mass) || 0;
            return (height * 0.5) + (mass * 0.3);

        default:
            return 0;
    }
}

function showBattleResult(result) {
    const battleResults = document.getElementById('battleResults');
    if (!battleResults) return;

    // Get country data
    const country1 = result.contestant1.item;
    const country2 = result.contestant2.item;
    
    // Get country names
    const name1 = country1.name?.common || 'Unknown Country';
    const name2 = country2.name?.common || 'Unknown Country';
    
    // Get country flags
    const flag1 = country1.flags?.png || '';
    const flag2 = country2.flags?.png || '';
    
    // Get population with formatting
    const formatNumber = num => num ? num.toLocaleString() : 'N/A';
    const pop1 = formatNumber(country1.population);
    const pop2 = formatNumber(country2.population);
    
    // Get area with formatting (in square kilometers)
    const area1 = country1.area ? `${formatNumber(country1.area)} km²` : 'N/A';
    const area2 = country2.area ? `${formatNumber(country2.area)} km²` : 'N/A';

    // Highlight the winner's card
    if (!result.isDraw) {
        const winnerCard = document.querySelector(`.comparison-card[data-index="${result.winnerIndex}"]`);
        if (winnerCard) {
            winnerCard.classList.add('battle-winner');
            winnerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Generate result HTML
    let resultHTML = `
        <div class="battle-result ${result.isDraw ? 'draw' : ''}">
            <h3>${result.isDraw ? '🤝 It\'s a Tie! 🤝' : '🏆 Battle Results 🏆'}</h3>
            <div class="battle-scores">
                <div class="score contestant1">
                    <img src="${flag1}" alt="${name1} flag" class="battle-flag">
                    <h4>${name1}</h4>
                    <div class="score-value">${result.contestant1.score.toFixed(1)}</div>
                    <div class="battle-stats">
                        <p>👥 ${pop1} people</p>
                        <p>🗺️ ${area1}</p>
                    </div>
                    ${!result.isDraw && result.winnerIndex === battleContestants.contestant1 ? '<div class="crown">👑 Winner</div>' : ''}
                </div>
                <div class="vs">VS</div>
                <div class="score contestant2">
                    <img src="${flag2}" alt="${name2} flag" class="battle-flag">
                    <h4>${name2}</h4>
                    <div class="score-value">${result.contestant2.score.toFixed(1)}</div>
                    <div class="battle-stats">
                        <p>👥 ${pop2} people</p>
                        <p>🗺️ ${area2}</p>
                    </div>
                    ${!result.isDraw && result.winnerIndex === battleContestants.contestant2 ? '<div class="crown">👑 Winner</div>' : ''}
                </div>
            </div>
            <button onclick="resetBattle()" class="btn battle-again">Battle Again</button>
        </div>
    `;

    battleResults.innerHTML = resultHTML;
    battleResults.style.display = 'block';
    battleResults.scrollIntoView({ behavior: 'smooth' });
}

function getItemName(item) {
    if (!item) return 'Unknown';
    if (item.name && typeof item.name === 'object') return item.name.common || 'Unknown';
    return item.name || 'Unknown';
}

window.resetBattle = function() {
    // Reset battle state
    battleContestants = { contestant1: null, contestant2: null };
    
    // Update UI
    updateBattleUI();
    
    // Hide results
    const battleResults = document.getElementById('battleResults');
    if (battleResults) battleResults.style.display = 'none';
    
    // Remove winner highlights
    document.querySelectorAll('.battle-winner').forEach(el => {
        el.classList.remove('battle-winner');
    });
};

// ------------------- Utilities -------------------
function showLoading(msg){
    const overlay=document.getElementById('loadingOverlay'); if(!overlay)return;
    overlay.style.display='flex';
    const status=document.getElementById('loadingStatus'); if(status) status.textContent=msg||'Loading...';
}
function hideLoading(){const overlay=document.getElementById('loadingOverlay'); if(overlay) overlay.style.display='none';}

// ------------------- Dark Mode -------------------
window.toggleDarkMode=function(){
    document.body.classList.toggle('dark-mode');
    const isDark=document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode',isDark);
    const btn=document.getElementById('darkModeToggle'); if(btn) btn.innerHTML=isDark?'☀️ Light Mode':'🌙 Dark Mode';
};
function checkDarkModePreference(){
    if(localStorage.getItem('darkMode')==='true'){
        document.body.classList.add('dark-mode');
        const btn=document.getElementById('darkModeToggle'); if(btn) btn.textContent='☀️ Light Mode';
    }
}
