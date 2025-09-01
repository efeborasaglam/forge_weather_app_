import Resolver from "@forge/resolver";
import { fetch } from "@forge/api";

const resolver = new Resolver();

// === Get Current Weather ===
resolver.define('getCurrentWeather', async (req) => {

    console.log(req.context.extension.gadgetConfiguration)

    if(req.context.extension.gadgetConfiguration) {
        const coord = req.context.extension.gadgetConfiguration;
        const url = "https://api.openweathermap.org/data/2.5/weather?lat=" + coord.lat + "&lon=" + coord.lon +"&units=metric&appid=" + process.env.OPENWEATHER_KEY;
        const response = await fetch(url)
        if(!response.ok) {
            const errmsg = `Error from Open Weather Map Current Weather API: ${response.status} ${await response.text()}`;
            console.error(errmsg)
            throw new Error(errmsg)
        }
        const weather = await response.json()
        return weather;
    } else {
        return null;
    }

});
// === Get Possible Locations ===
resolver.define("getLocationCoordinates", async (req) => {
    const config = req.payload.location;

    if (!config?.city || !config?.country) {
        throw new Error("City and country are required for geocoding");
    }

    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
        config.city
    )},${encodeURIComponent(config.country)}&limit=5&appid=${
        process.env.OPENWEATHER_KEY
    }`;
    console.log("Fetching geocoding:", url);

    const response = await fetch(url);
    if (!response.ok) {
        const errmsg = `Error from OpenWeather Geolocation API: ${response.status} ${await response.text()}`;
        console.error(errmsg);
        throw new Error(errmsg);
    }

    const locations = await response.json();

    if (!locations.length) {
        throw new Error(`No locations found for ${config.city}, ${config.country}`);
    }

    return locations;
});

export const handler = resolver.getDefinitions();