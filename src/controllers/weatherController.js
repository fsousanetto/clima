import weatherModel from "../models/weatherModel.js";

const getWeather = async (req, res) => {
    const city = req.query.city_name;
    const lat = req.query.lat;
    const lon = req.query.lon;
    
    try {
        let weatherData;

        if (city) {
            weatherData = await weatherModel.fetchWeatherByCity(city);
        } else if (lat && lon) {
            weatherData = await weatherModel.fetchWeatherByCoords(lat, lon);
        } else {
            weatherData = await weatherModel.fetchWeatherByCityDefault('Belém')
        }

        if (weatherData && weatherData.lat && weatherData.lon) {
            const forecastData = await weatherModel.fetchWeatherForecast(weatherData.lat, weatherData.lon);
            const forecastRaw = await weatherModel.fetchRawForecast(weatherData.lat, weatherData.lon);
            const forecastWeek = await weatherModel.fetchWeeklyForecast(weatherData.lat, weatherData.lon);
            const visibility = await weatherModel.fetchVisibility(weatherData.lat, weatherData.lon)
            const pollutionData = await weatherModel.fetchPollutionData(weatherData.lat, weatherData.lon);

            const timeZone = weatherData.timeZone || 'America/Sao_paulo';
            const formatter = new Intl.DateTimeFormat('pt-BR', {
                timeZone: timeZone,
                hour: '2-digit',
                minute: '2-digit'
            });

            const timestamp = formatter.format(new Date());

            res.render('index', { 
                weather: weatherData, 
                forecastWeek: forecastWeek || [], 
                timestamp: timestamp,
                forecastRaw: forecastRaw || {}, 
                forecast: forecastData || {},
                aqi: pollutionData.aqi,
                level: pollutionData.level,
                description: pollutionData.description,
                color: pollutionData.color,
                visibility: visibility
            });

        } else {
        console.log('Controller - Resposta da API: ', weatherData);
            res.render('index', { alert: 'Erro ao buscar dados!' });
        }

    } catch (error) {
        console.log('Controller - Erro ao buscar dados do clima:', error);
        res.render('index', { alert: 'Erro ao buscar dados!' });
    }
};

export default getWeather;
