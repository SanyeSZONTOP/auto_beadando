const neptunCode = 'Neptunkód';
const apiUrl = `https://iit-playground.arondev.hu/api/${neptunCode}/car`;

async function fetchCars() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Hiba a lekérésnél");
        const cars = await response.json();
        renderCarList(cars);
    } catch (error) {
        console.error(error);
        alert("Nem sikerült lekérni az autókat!");
    }
}


async function deleteCar(id) {
    if (!confirm("Biztosan törölni szeretnéd ezt az autót?")) return;

    try {
        const response = await fetch(`${apiUrl}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error("Hiba a törlésnél");

        alert("Autó sikeresen törölve!");
        fetchCars();
    } catch (error) {
        console.error(error);
        alert("Nem sikerült a törlés.");
    }
}


async function fetchCarById(id) {
    try {
        const response = await fetch(`${apiUrl}/${id}`);
        if (!response.ok) throw new Error("Nem sikerült lekérni a kiválasztott autót!");
        const car = await response.json();
        window.loadCarIntoForm(car);
    } catch (error) {
        console.error(error);
        alert("Hiba történt az autó betöltésekor.");
    }
}


window.setEditUrl = function(id) {
    window.history.pushState({}, '', `?id=${id}`);

    fetchCarById(id);
};


function checkUrlForParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const idToEdit = urlParams.get('id');

    if (idToEdit) {
        console.log(`Az URL-ben talált ID: ${idToEdit}. Adatok lekérése...`);
        fetchCarById(idToEdit);
    }
}


document.getElementById('carForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const id = document.getElementById('carId').value;
    const carData = {
        id: id ? parseInt(id) : 0,
        brand: document.getElementById('brand').value,
        model: document.getElementById('model').value,
        owner: document.getElementById('owner').value,
        dayOfCommission: document.getElementById('dayOfCommission').value,
        electric: document.getElementById('electric').checked,
        fuelUse: parseFloat(document.getElementById('fuelUse').value)
    };

    try {
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(apiUrl, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(carData)
        });

        if (!response.ok) {
            const errorResponse = await response.json();
            throw new Error(errorResponse.message || "Hiba történt a mentés során.");
        }

        alert(`Sikeres ${id ? 'módosítás' : 'mentés'}!`);
        resetForm();
        fetchCars();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});


function renderCarList(cars) {
    const listContainer = document.getElementById('carList');
    listContainer.innerHTML = '';

    cars.forEach(car => {
        const carDiv = document.createElement('div');
        carDiv.className = 'car-card';

        carDiv.innerHTML = `
            <h3 class="car-title">${car.brand} ${car.model}</h3>
            <p class="car-info"><strong>ID:</strong> ${car.id} | <strong>Tulajdonos:</strong> ${car.owner}</p>
            <p class="car-details">Fogyasztás: ${car.electric ? 'Elektromos' : car.fuelUse + ' l/100km'}</p>
            <div class="card-buttons">
                <button class="btn-edit" onclick='setEditUrl(${car.id})'>Módosítás</button>
                <button class="btn-delete" onclick='deleteCar(${car.id})'>Törlés</button>
            </div>
        `;
        listContainer.appendChild(carDiv);
    });
}


window.loadCarIntoForm = function(car) {
    document.getElementById('carId').value = car.id;
    document.getElementById('brand').value = car.brand;
    document.getElementById('model').value = car.model;
    document.getElementById('owner').value = car.owner;
    document.getElementById('dayOfCommission').value = car.dayOfCommission;
    document.getElementById('electric').checked = car.electric;
    document.getElementById('fuelUse').value = car.fuelUse;
    window.scrollTo(0, 0);
};


window.resetForm = function() {
    document.getElementById('carForm').reset();
    document.getElementById('carId').value = '';
    window.history.pushState({}, '', window.location.pathname);
};

/*
fetch('https://iit-playground.arondev.hu/api/{Neptunkod}/car', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        id: 0,
        brand: "Toyota",
        model: [],
        fuelUse: 5.5,
        owner: "Kiss Zoltán",
        dayOfCommission: "2024-01-01",
        electric: false
    })
}).then(r => r.json()).then(console.log);

 */

fetchCars();
checkUrlForParams();