document.addEventListener("DOMContentLoaded", () => {
    mapboxgl.accessToken = "pk.eyJ1IjoidHVoaW5iYyIsImEiOiJjbWxncnRjY2kwMDhhM2xzYTZpaDA5aTN2In0.l9wNsESPiJvm1YuOqht7BQ";

    // Initialize the Map
    const map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/satellite-v9',
        center: [9.7310, 52.3791],
        zoom: 18
    });

    // Add Mapbox Geocoder (search bar)
    const geocoder = new MapboxGeocoder({
        accessToken: mapboxgl.accessToken,
        mapboxgl: mapboxgl
    });
    map.addControl(geocoder);

    // Ensure the button exists
    const searchButton = document.getElementById('detectBtn'); // make sure this matches your HTML
    if (!searchButton) {
        console.error("No button with id 'detectBtn' found!");
        return;
    }

    // Click event
    searchButton.addEventListener('click', async () => {
        try {
            const center = map.getCenter();

            const response = await fetch(
                `http://localhost:8000/solar/get-image?lat=${center.lat}&lon=${center.lng}`,
            );

            if (!response.ok) throw new Error(`Server error: ${response.status}`);

            const data = await response.json();
            console.log("Backend returned:", data);

            // Remove old overlay if exists
            const oldOverlay = document.getElementById("solar-overlay");
            if (oldOverlay) oldOverlay.remove();

            if (data.image_url) {
                const img = document.createElement("img");
                img.src = data.image_url;
                img.id = "solar-overlay";
                img.style.position = "absolute";
                img.style.top = 0;
                img.style.left = 0;
                img.style.width = "100%";
                img.style.height = "100%";
                img.style.pointerEvents = "none"; // click through
                img.style.zIndex = 10;

                // Make sure map container is relative
                const mapDiv = document.getElementById("map");
                mapDiv.style.position = "relative";
                mapDiv.appendChild(img);
            }

        } catch (err) {
            console.error("Fetch error:", err);
        }
    });
});