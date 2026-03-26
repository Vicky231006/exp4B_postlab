document.addEventListener('DOMContentLoaded', () => {
    // Get the backend URL based on environment
    function getBackendURL() {
        const hostname = window.location.hostname;
        const port = window.location.port;
        
        // If on localhost or 192.168.x.x, use local backend
        if (hostname === 'localhost' || hostname.startsWith('192.168')) {
            return `http://${hostname}:${port || 3001}`;
        }
        
        // If on render domain, use render backend
        if (hostname.includes('render.com') || hostname.includes('onrender.com')) {
            return `https://${hostname}`;
        }
        
        // Default to current domain
        return `${window.location.protocol}//${hostname}${port ? ':' + port : ''}`;
    }

    const BACKEND_URL = getBackendURL();
    console.log('🔗 Backend URL:', BACKEND_URL);

    const toggleBtn = document.getElementById('themeToggle');
    const htmlEl = document.documentElement;

    // Check local storage or default to light mode
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        htmlEl.classList.add('dark');
        toggleBtn.textContent = '☀️';
    } else {
        htmlEl.classList.remove('dark');
        toggleBtn.textContent = '🌙';
    }

    toggleBtn.addEventListener('click', () => {
        htmlEl.classList.toggle('dark');

        if (htmlEl.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
            toggleBtn.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            toggleBtn.textContent = '🌙';
        }
    });

    // Fetch location button functionality
    const fetchLocationBtn = document.getElementById('fetchLocationBtn');
    const cityInput = document.getElementById('city');

    if (fetchLocationBtn) {
        fetchLocationBtn.addEventListener('click', async () => {
            fetchLocationBtn.disabled = true;
            fetchLocationBtn.textContent = '⏳ LOCATING...';
            
            // Check if geolocation is available
            if (!navigator.geolocation) {
                console.warn('Geolocation not available');
                fetchLocationBtn.textContent = '📍 FETCH LOCATION';
                fetchLocationBtn.disabled = false;
                showManualLocationInput();
                return;
            }

            // Try to get position with a short timeout
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    console.log('✓ Location obtained:', latitude, longitude);
                    
                    try {
                        const response = await fetch(
                            `${BACKEND_URL}/reverse-geocode?lat=${latitude}&lon=${longitude}`
                        );
                        const data = await response.json();
                        
                        if (response.ok && data.city) {
                            console.log('✓ City found:', data.city);
                            cityInput.value = data.city;
                            fetchLocationBtn.textContent = '📍 FETCH LOCATION';
                            fetchLocationBtn.disabled = false;
                        } else {
                            console.error('❌ Error:', data.error);
                            showManualLocationInput();
                            fetchLocationBtn.textContent = '📍 FETCH LOCATION';
                            fetchLocationBtn.disabled = false;
                        }
                    } catch (error) {
                        console.error('❌ Error fetching city:', error);
                        showManualLocationInput();
                        fetchLocationBtn.textContent = '📍 FETCH LOCATION';
                        fetchLocationBtn.disabled = false;
                    }
                },
                (error) => {
                    console.error('❌ Geolocation error code:', error.code, 'Message:', error.message);
                    fetchLocationBtn.textContent = '📍 FETCH LOCATION';
                    fetchLocationBtn.disabled = false;
                    cityInput.value = 'Mumbai';
                },
                {
                    enableHighAccuracy: false,
                    timeout: 3000,
                    maximumAge: 0
                }
            );
        });
    }

    // Manual location input fallback
    function showManualLocationInput() {
        const city = prompt('Unable to detect location automatically.\n\nPlease enter your city name:');
        if (city && city.trim() !== '') {
            cityInput.value = city.trim();
        }
    }

    // Trigger progress bar animation after load
    setTimeout(() => {
        const progressBars = document.querySelectorAll('.progress-bar');
        progressBars.forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = width;
            }, 100);
        });
    }, 100);
});
