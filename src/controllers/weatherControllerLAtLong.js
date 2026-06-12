import axios from "axios";

const getCurrentPosition = () => {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (position) => resolve(position.coords),
            (error) => reject(error)
        )
    })
};

const cityWeatherByCords = async (req, res) => {
    try {
        const { latitude, longitude } = await getCurrentPosition();

        if (!latitude || !longitude) {
            return res.status(400).json({ error: "Coordenadas não encontradas." });
        }

        const url = `/weather?lat=${latitude}&lon=${longitude}`;
        const response = await axios.get(url);
        const data = response.data;

        if (data.cod !== 200) {
            return res.status(400).json({ error: "Controller Lat Long - Erro ao buscar dados do clima." });
        }

        const dataByCoords = {
            city: data.name,
            country: data.sys.country,
            temp: data.main.temp,
            tempMax: data.main.temp_max,
            tempMin: data.main.temp_min,
            description: data.weather[0].description,
            tempIcon: data.weather[0].icon,
            windSpeed: data.wind.speed,
            humidity: data.main.humidity,
        }

        localStorage.setItem('weatherData', JSON.stringify(dataByCoords));

        return res.status(200).json(dataByCoords);

    } catch (error) {
        return res.status(500).json({ error: 'Erro ao buscar dados de localização', details: error.message  })
    }
};

export default cityWeatherByCords;