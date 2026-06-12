document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("search");

    form.addEventListener("submit", (e) => {

        const input = document.getElementById("city_name");

        if (!input.value.trim()) {
            e.preventDefault();
            alert("Por favor, digite o nome de uma cidade.");
        }
    });
});
