import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const apiKEY = process.env.API_KEY;
const apiURL = 'https://api.openweathermap.org/data/2.5/weather';
const apiURLForecast = 'https://api.openweathermap.org/data/2.5/forecast';
const cache = new Map();

const weekday = [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'
];

const fetchWeatherByCoords = async (lat, lon) => {
    console.log('Buscando clima por coordenadas...');
    console.log(`Latitude por coord: ${lat}, Longitude por coord: ${lon}`);
    const cacheKey = `${lat},${lon}`;
    const cachedWeather = cache.get(cacheKey);

    if (cachedWeather && (Date.now() - cachedWeather.timestamp) < 10 * 60 * 1000) {
        console.log('Usando dados do cache');
        return cachedWeather.data;
    }

    const url = `${apiURL}?lat=${lat}&lon=${lon}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        if (data.cod === 200) {
            const weatherData = {
                city: data.name,
                country: data.sys.country,
                temp: data.main.temp,
                tempMax: data.main.temp_max,
                tempMin: data.main.temp_min,
                description: data.weather[0].description,
                tempIcon: data.weather[0].icon,
                windSpeed: data.wind.speed,
                humidity: data.main.humidity,
            };

            cache.set(cacheKey, {
                data: weatherData,
                timestamp: Date.now()
            });

            return weatherData;
        } else {
            console.error(`Erro da API: ${data.cod} - ${data.message}`);
            return { error: `Erro ao buscar clima: ${data.message}` };
        }
    } catch (error) {
        if (error.response) {
            console.error(`Erro da API (Status ${error.response.status}):`, error.response.data);
            return { error: `Erro da API: ${error.response.statusText}` };
        } else if (error.request) {
            console.error('Erro na conexão com a API:', error.request);
            return { error: 'Não foi possível se conectar ao servidor de clima. Verifique sua conexão.' };
        } else {
            console.error('Erro ao configurar a requisição:', error.message);
            return { error: 'Erro desconhecido ao buscar dados do clima.' };
        }
    }
};

const fetchWeatherByCity = async (cityName) => {
    const url = `${apiURL}?q=${encodeURI(cityName)}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        if (data.cod === 200) {
            return {
                city: data.name,
                country: data.sys.country,
                temp: data.main.temp,
                description: data.weather[0].description,
                tempIcon: data.weather[0].icon,
                windSpeed: data.wind.speed,
                humidity: data.main.humidity,
                lat: data.coord.lat,        
                lon: data.coord.lon  
            };
        } else {
            return null;
        }
    } catch (error) {
        console.error('Erro ao buscar dados do clima: ', error);
        return null;
    }
};

const fetchWeatherByCityDefault = async (cityName) => {
    let cityNameDefault = cityName;

    if (!cityNameDefault || cityNameDefault === 'null') {
        cityNameDefault = 'Belém';
    }

    const url = `${apiURL}?q=${encodeURI(cityNameDefault)}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        if (data.cod === 200) {
            return {
                city: data.name,
                country: data.sys.country,
                temp: data.main.temp,
                tempMax: data.main.temp_max,
                tempMin: data.main.temp_min,
                description: data.weather[0].description,
                tempIcon: data.weather[0].icon,
                windSpeed: data.wind.speed,
                humidity: data.main.humidity,
                lat: data.coord.lat,
                lon: data.coord.lon
            }
        } else {
            console.error('Erro na resposta da API: ', data);
            return null;
        }
    } catch (error) {
        console.error('Erro ao buscar dados do clima: ', error);
        return null;
    }
}

const fetchWeatherForecast = async (lat, lon) => {
    console.log('Buscando previsão do tempo...');
    console.log(`Latitude: ${lat}, Longitude: ${lon}`);
    const url = `${apiURLForecast}?lat=${lat}&lon=${lon}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        if (data.cod === "200") {
            const nextEightTemps = data.list.slice(0, 8).map(item => item.main.temp);

            return {
                tempMax: Math.max(...nextEightTemps),
                tempMin: Math.min(...nextEightTemps)
            };
        } else {
            console.error(`Erro da API: ${data.cod} - ${data.message}`);
            return { error: `Erro ao buscar previsão do tempo: ${data.message}` };
        }
    } catch (error) {
        console.error('Erro ao buscar previsão do tempo:', error);
        return { error: 'Erro ao buscar previsão do clima.' };
    }
};

const fetchRawForecast = async (lat, lon) => {
    const url = `${apiURLForecast}?lat=${lat}&lon=${lon}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar previsão do tempo:', error);
        return { list: [] };
    }
};

const fetchWeeklyForecast = async (lat, lon) => {
    const url = `${apiURLForecast}?lat=${lat}&lon=${lon}&appid=${apiKEY}&units=metric&lang=pt_br`;

    try {
        const response = await axios.get(url);
        const data = response.data;

        const days = {};

        data.list.forEach(item => {
            const date = new Date(item.dt_txt);
            const day = weekday[date.getDay()];

            if (!days[day]) {
                days[day] = {
                    temps: [],
                    descriptions: [],
                    icons: []
                };
            }

            days[day].temps.push(item.main.temp);
            days[day].descriptions.push(item.weather[0].description);
            days[day].icons.push(item.weather[0].icon);
        });

        const weeklyForecast = Object.keys(days).map(day => {
            const dayData = days[day];
            const toDay = weekday[new Date().getDay()];
            const mostFrequent = arr => arr.sort((a,b) =>
                arr.filter(v => v===a).length - arr.filter(v => v===b).length
            ).pop();

            return {
                day,
                toDay,
                tempMin: Math.min(...dayData.temps).toFixed(1),
                tempMax: Math.max(...dayData.temps).toFixed(1),
                tempAvg: (dayData.temps.reduce((a, b) => a + b, 0) / dayData.temps.length).toFixed(1),
                description: mostFrequent(dayData.descriptions),
                icon: mostFrequent(dayData.icons)
            };
        });

        return weeklyForecast;

    } catch (error) {
        console.error('Erro ao buscar previsão semanal:', error);
        return [];
    }
};

const fetchPollutionData = async (lat, lon) => {
    console.log('Buscando dados de poluição...');
    console.log(`Latitude: ${lat}, Longitude: ${lon}`);
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKEY}`;

    try {
        const response = await axios.get(url);
        console.log('Resposta da API de poluição:', response.data);
        const data = response.data;

        if (data && data.list && data.list.length > 0) {
            const pollutionInfo = data.list[0];
            const aqi = pollutionInfo.main.aqi;
            
            const aqiLevels = {
                1: { level: 'Boa', color: '#00e400', description: 'Qualidade do ar considerada satisfatória' },
                2: { level: 'Moderada', color: '#ffff00', description: 'Qualidade do ar aceitável' },
                3: { level: 'Ruim para grupos sensíveis', color: '#ff7e00', description: 'Alguns grupos podem ser afetados' },
                4: { level: 'Ruim', color: '#ff0000', description: 'Todos podem começar a sentir efeitos' },
                5: { level: 'Muito ruim', color: '#8f3f97', description: 'Avisos de emergência para saúde' }
            };

            const currentLevel = aqiLevels[aqi] || { level: 'Desconhecido', color: '#666666', description: 'Dados não disponíveis' };

            return {
                aqi: aqi,
                level: currentLevel.level,
                color: currentLevel.color,
                description: currentLevel.description,
                components: {
                    co: pollutionInfo.components.co,
                    no2: pollutionInfo.components.no2,
                    o3: pollutionInfo.components.o3,
                    so2: pollutionInfo.components.so2,
                    pm2_5: pollutionInfo.components.pm2_5,
                    pm10: pollutionInfo.components.pm10
                },
                timestamp: pollutionInfo.dt
            };
        } else {
            return { error: 'Dados de poluição não disponíveis para esta localização.' };
        }
    } catch (error) {
        if (error.response) {
            console.error(`Erro da API de poluição (Status ${error.response.status}):`, error.response.data);
            return { error: `Erro da API de poluição: ${error.response.statusText}` };
        } else if (error.request) {
            console.error('Erro na conexão com a API de poluição:', error.request);
            return { error: 'Não foi possível se conectar ao servidor de poluição. Verifique sua conexão.' };
        } else {
            console.error('Erro ao configurar a requisição de poluição:', error.message);
            return { error: 'Erro desconhecido ao buscar dados de poluição.' };
        }
    }
};

const fetchVisibility = async (lat, lon) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKEY}`;

    try {
        const response = await axios.get(url);
        const data = response.data;
        return data.visibility;
    } catch (error) {
        console.error('Erro ao buscar visibilidade:', error);
        return { error: 'Erro ao buscar visibilidade.' };
    }

}

export default {
    fetchWeatherByCity,
    fetchWeatherByCoords,
    fetchWeatherForecast,
    fetchRawForecast,
    fetchWeeklyForecast,
    fetchWeatherByCityDefault,
    fetchPollutionData,
    fetchVisibility
};
