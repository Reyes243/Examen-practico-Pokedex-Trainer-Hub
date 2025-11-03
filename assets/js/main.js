let trainerData = null;
let pokemonEncontrado = null;

const trainerForm = document.getElementById('trainer-form');
const trainerNameInput = document.getElementById('trainerName');
const trainerEmailInput = document.getElementById('email');
const trainerDateInput = document.getElementById('startDate');

const errorName = document.getElementById('err-name');
const errorEmail = document.getElementById('err-email');
const errorDate = document.getElementById('err-date');

const searchForm = document.getElementById('search-form');
const pokemonNameInput = document.getElementById('pokemonName');
const searchError = document.getElementById('err-search');
const preview = document.getElementById('preview');

const trainerTitle = document.getElementById('trainer-title');
const teamList = document.getElementById('team-list');
const btnLogout = document.getElementById('logout');

window.addEventListener('DOMContentLoaded', () => {
    cargarTrainer();
    configurarValidaciones();
    configurarLogout();
});

function configurarValidaciones() {
    if (trainerNameInput) {
        trainerNameInput.addEventListener('input', () => {
            if (trainerNameInput.value.trim().length < 3) {
                errorName.textContent = 'El nombre debe tener al menos 3 caracteres';
                trainerNameInput.classList.add('invalid');
                trainerNameInput.classList.remove('valid');
            } else {
                errorName.textContent = '';
                trainerNameInput.classList.add('valid');
                trainerNameInput.classList.remove('invalid');
            }
        });
    }

    if (trainerEmailInput) {
        trainerEmailInput.addEventListener('input', () => {
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!regex.test(trainerEmailInput.value.trim())) {
                errorEmail.textContent = 'Correo inválido';
                trainerEmailInput.classList.add('invalid');
                trainerEmailInput.classList.remove('valid');
            } else {
                errorEmail.textContent = '';
                trainerEmailInput.classList.add('valid');
                trainerEmailInput.classList.remove('invalid');
            }
        });
    }

    if (trainerDateInput) {
        trainerDateInput.addEventListener('input', () => {
            const fechaSeleccionada = new Date(trainerDateInput.value);
            const hoy = new Date();
            hoy.setHours(0,0,0,0);
            if (fechaSeleccionada > hoy) {
                errorDate.textContent = 'La fecha no puede ser futura';
                trainerDateInput.classList.add('invalid');
                trainerDateInput.classList.remove('valid');
            } else {
                errorDate.textContent = '';
                trainerDateInput.classList.add('valid');
                trainerDateInput.classList.remove('invalid');
            }
        });
    }
}

if (trainerForm) {
    trainerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre = trainerNameInput.value.trim();
        const email = trainerEmailInput.value.trim();
        const fecha = trainerDateInput.value;
        const nombreValido = nombre.length >= 3;
        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        const fechaValida = new Date(fecha) <= new Date();
        if (nombreValido && emailValido && fechaValida) {
            trainerData = {
                id: Date.now(),
                trainerName: nombre,
                email: email,
                startDate: fecha,
                equipo: []
            };
            localStorage.setItem('trainer', JSON.stringify(trainerData));
            window.location.href = 'views/hub.html';
        } else {
            alert('Corrige los errores en el formulario antes de continuar.');
        }
    });
}

function cargarTrainer() {
    const storedTrainer = localStorage.getItem('trainer');
    if (storedTrainer) {
        trainerData = JSON.parse(storedTrainer);
        if (trainerTitle) {
            trainerTitle.textContent = `Trainer Hub — ${trainerData.trainerName}`;
        }
        renderizarEquipo();
    }
}

if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        buscarPokemon();
    });
    pokemonNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            buscarPokemon();
        }
    });
}

async function buscarPokemon() {
    const nombre = pokemonNameInput.value.trim().toLowerCase();
    if (!nombre) {
        mostrarError('Escribe un nombre de Pokémon');
        return;
    }
    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nombre}`);
        if (!res.ok) throw new Error('No encontrado');
        const data = await res.json();
        pokemonEncontrado = {
            id: data.id,
            nombre: data.name,
            sprite: data.sprites.front_default
        };
        mostrarPreview(pokemonEncontrado);
        searchError.classList.add('hidden');
    } catch {
        mostrarError('Pokémon no encontrado');
        preview.classList.add('hidden');
    }
}

function mostrarPreview(pokemon) {
    preview.innerHTML = `
        <img src="${pokemon.sprite}" alt="${pokemon.nombre}">
        <h3>${pokemon.nombre}</h3>
        <button class="btn primary" id="btn-add">Añadir al equipo</button>
    `;
    preview.classList.remove('hidden');
    const btnAdd = document.getElementById('btn-add');
    btnAdd.addEventListener('click', () => {
        agregarAlEquipo(pokemon);
    });
}

function agregarAlEquipo(pokemon) {
    const existe = trainerData.equipo.some(p => p.id === pokemon.id);
    if (existe) {
        alert('Este Pokémon ya está en tu equipo.');
        return;
    }
    trainerData.equipo.push({ ...pokemon, favorito: false });
    localStorage.setItem('trainer', JSON.stringify(trainerData));
    renderizarEquipo();
    pokemonNameInput.value = '';
    preview.classList.add('hidden');
}

function renderizarEquipo() {
    if (!teamList) return;
    teamList.innerHTML = '';
    if (!trainerData || trainerData.equipo.length === 0) {
        teamList.innerHTML = '<li>No tienes Pokémon en tu equipo.</li>';
        return;
    }
    trainerData.equipo.forEach((pokemon, index) => {
        const li = document.createElement('li');
        li.className = `team-item ${pokemon.favorito ? 'favorito' : ''}`;
        li.innerHTML = `
            <div class="pokemon-info">
                <img src="${pokemon.sprite}" alt="${pokemon.nombre}">
                <span>${pokemon.nombre}</span>
            </div>
            <div class="pokemon-actions">
                <label>
                    <input type="checkbox" ${pokemon.favorito ? 'checked' : ''} onchange="toggleFavorito(${index})">
                    ⭐ Favorito
                </label>
                <button class="btn danger" onclick="liberarPokemon(${index})">Liberar</button>
            </div>
        `;
        teamList.appendChild(li);
    });
}

function toggleFavorito(index) {
    trainerData.equipo[index].favorito = !trainerData.equipo[index].favorito;
    localStorage.setItem('trainer', JSON.stringify(trainerData));
    renderizarEquipo();
}

function liberarPokemon(index) {
    if (confirm(`¿Liberar a ${trainerData.equipo[index].nombre}?`)) {
        trainerData.equipo.splice(index, 1);
        localStorage.setItem('trainer', JSON.stringify(trainerData));
        renderizarEquipo();
    }
}

function configurarLogout() {
    if (!btnLogout) return;
    btnLogout.addEventListener('click', () => {
        if (confirm('¿Cerrar sesión? Se perderán todos los datos.')) {
            localStorage.removeItem('trainer');
            window.location.href = '../index.html';
        }
    });
}

function mostrarError(msg) {
    if (!searchError) return;
    searchError.textContent = msg;
    searchError.classList.remove('hidden');
}


