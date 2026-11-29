
import { state } from './state.js';
import { getPokemons, getEvolutionChain, getPokemonBiography, getPokemonList} from './service.pokemon.js';
import {
    renderPokeHeader,
    renderPokemonDetails,
    renderPokeTypes,
    renderPokemonEvo,
    elementsPokemon,
    elementsModal,
    renderPokemonModal,
    renderFavorites,
    renderPokemonList
} from './render.pokemon.js';

import { registerUser, loginUser } from './connection.backend.usuarios.js';
import { addFavorite, getFavorites, removeFavorite } from './connection.backend.favoritos.js';
console.log('main.js carregado');

const POKEMON_PER_PAGE = 20;
const TOTAL_POKEMON = 1025;
let currentPage = 1;


const telaLogin = document.getElementById('screen-login');
const telaPokedex = document.getElementById('screen-pokedex');
const botaoConvidado = document.getElementById('btn-guest');
const telaCadastro = document.getElementById('screen-register');
const botaoCriarConta = document.getElementById('btn-create-account');
const botaoVoltarLogin = document.getElementById('btn-back-login');
const formCadastro = document.getElementById('register-form');
const inputNome = document.getElementById('register-user');
const inputEmail = document.getElementById('register-email');
const inputSenha = document.getElementById('register-pass');
const inputConfirmarSenha = document.getElementById('register-confirm-pass');
const formLogin = document.getElementById('login-form');
const inputLoginEmail = document.getElementById('login-user');
const inputLoginSenha = document.getElementById('login-pass');
const btnLogout = document.getElementById('btn-logout');
const btnPreviousPage = document.getElementById('btn-previous-page');
const btnNextPage = document.getElementById('btn-next-page');
const elCurrentPage = document.getElementById('current-page');

const usuarioSalvo = localStorage.getItem('usuario');
if (usuarioSalvo) {

    state.user = JSON.parse(usuarioSalvo);
}

async function openPokedex() {
    telaLogin.classList.remove('active');
    telaPokedex.classList.add('active');

    await loadPokemon(state.currentPokemonId);
    if (state.user) {
        await loadFavorites();
    } else {
        state.favorites = [];
        renderFavorites(state.favorites);
    }
}

function logout() {
    localStorage.removeItem('usuario');
    state.user = null;
    state.favorites = [];
    renderFavorites(state.favorites);

    telaPokedex.classList.remove('active');
    telaLogin.classList.add('active');
}
btnLogout.addEventListener('click', logout);

botaoConvidado.addEventListener('click', openPokedex);

async function loadPokemon(idOrName) {
    try {
        const pokemon = await getPokemons(idOrName);

        if (!pokemon) {
            alert('Pokémon não encontrado!');
            return;
        }

        state.currentPokemonId = pokemon.id;
        state.currentPokemonData = pokemon;
        updateFavoriteButton();

        renderPokeHeader(pokemon);
        renderPokeTypes(pokemon);
        renderPokemonDetails(pokemon);

        const data = await getEvolutionChain(pokemon.id);

        state.evolutionChain = data.evolutions;
        state.currentEvolutionIndex = 0;

        renderPokemonEvo(
            state.evolutionChain,
            state.currentEvolutionIndex
        );

    } catch (error) {
        console.error('Erro ao carregar Pokémon:', error);
        alert('Não foi possível carregar os dados do Pokémon.');
    }
}

function nextEvolution() {
    if (state.currentEvolutionIndex < state.evolutionChain.length - 1) {
        state.currentEvolutionIndex++;

        renderPokemonEvo(
            state.evolutionChain,
            state.currentEvolutionIndex
        );
    }
}

function previousEvolution() {
    if (state.currentEvolutionIndex > 0) {
        state.currentEvolutionIndex--;

        renderPokemonEvo(
            state.evolutionChain,
            state.currentEvolutionIndex
        );
    }
}

elementsPokemon.elNextEvolution.addEventListener('click', nextEvolution);
elementsPokemon.elPreviousEvolution.addEventListener('click', previousEvolution);

const searchInput = document.getElementById('pokemon-search-input');
const searchButton = document.getElementById('btn-search-pokemon');

searchButton.addEventListener('click', () => {
    loadPokemon(searchInput.value);
});

const btnShowPokedex = document.getElementById('btn-show-pokedex');
const btnShowFavorites = document.getElementById('btn-show-favorites');

const pokedexView = document.getElementById('pokedex-view');
const favoritesView = document.getElementById('favorites-view');

function changeTab(tab) {
    const showFavorites = tab === 'favorites';

    pokedexView.classList.toggle('active', !showFavorites);
    favoritesView.classList.toggle('active', showFavorites);

    btnShowPokedex.classList.toggle('active', !showFavorites);
    btnShowFavorites.classList.toggle('active', showFavorites);
}
btnShowPokedex.addEventListener('click', () => {
    changeTab('pokedex');
    
});

btnShowFavorites.addEventListener('click', () => {
    changeTab('favorites');
    renderFavorites(state.favorites);
});



const btnAddFavorite = elementsPokemon.elAddFavorite

async function loadFavorites() {

    const rows = await getFavorites(state.user.id);
    const details = await Promise.all(
        rows.map(row =>getPokemons(row.pokemon_id))
    )

    state.favorites = details;
    renderFavorites(state.favorites);
    updateFavoriteButton();
    
}

async function toggleFavorite() {
    if (!state.user) {
    alert('Faça login ou crie uma conta para favoritar Pokémon!');
    return;
}
    const pokemon = state.currentPokemonData;

    if (!pokemon) return;

    const favoriteIndex = state.favorites.findIndex(
        favorite => favorite.id === pokemon.id
    );
    try{
        if (favoriteIndex === -1) {
            await addFavorite(state.user.id, pokemon.id);
        } else {
            await removeFavorite(state.user.id, pokemon.id);
        }
    } catch (err){
        console.error('Erro ao atualizar favorito:', err);
        return;

    }

    await loadFavorites();
}


function updateFavoriteButton() {
    const pokemon = state.currentPokemonData;

    if (!pokemon) return;

    const isFavorite = state.favorites.some(
        favorite => favorite.id === pokemon.id
    );

    btnAddFavorite.classList.toggle('active', isFavorite);
    btnAddFavorite.textContent = isFavorite ? '★' : '☆';
}

btnAddFavorite.addEventListener('click', (event) => {
    event.preventDefault();
    console.log('Clique na estrela detectado!');
    toggleFavorite();
});

async function openFavoriteDetails(event) {
    const card = event.target.closest('.favorite-card');

    if (!card) return;

    const pokemonId = Number(card.dataset.pokemonId);

    const pokemon = state.favorites.find(
        favorite => favorite.id === pokemonId
    );

    if (!pokemon) return;

    try {
        const biography = await getPokemonBiography(pokemon.id);

        renderPokemonModal(pokemon, biography);
        state.currentModalPokemon = pokemon;

    } catch (error) {
        console.error('Erro ao carregar biografia:', error);
        alert('Não foi possível carregar os detalhes do Pokémon.');
    }
}

elementsPokemon.elFavoritesList.addEventListener('click', openFavoriteDetails);

elementsModal.elCloseModal.addEventListener('click', () => {
    elementsModal.elPokemonModal.classList.remove('active');
});

async function removeFavoriteFromModal() {
    const pokemon = state.currentModalPokemon;

    if (!pokemon) return;

    const favoriteIndex = state.favorites.findIndex(
        favorite => favorite.id === pokemon.id
    );

    if (favoriteIndex === -1) return;

    await removeFavorite(state.user.id, pokemon.id);
    loadFavorites();
    renderFavorites(state.favorites);
    updateFavoriteButton();

    elementsModal.elPokemonModal.classList.remove('active');

    state.currentModalPokemon = null;
}

function viewFavoriteInPokedex() {
    const pokemon = state.currentModalPokemon;

    if (!pokemon) return;

    elementsModal.elPokemonModal.classList.remove('active');
    state.currentModalPokemon = null;

    changeTab('pokedex');
    loadPokemon(pokemon.id);
}
elementsModal.elViewInPokedex.addEventListener(
    'click',
    viewFavoriteInPokedex
);
elementsModal.elRemoveFavorite.addEventListener(
    'click',
    removeFavoriteFromModal
);

botaoCriarConta.addEventListener('click', () => {
    telaLogin.classList.remove('active');
    telaCadastro.classList.add('active');
});
botaoVoltarLogin.addEventListener('click', () => {
    telaCadastro.classList.remove('active');
    telaLogin.classList.add('active');
});
formCadastro.addEventListener('submit', async (event) =>{
    event.preventDefault();
    const nome = inputNome.value;
    const email = inputEmail.value;
    const senha = inputSenha.value;
    const senhaConfirm = inputConfirmarSenha.value;

    if(senha !== senhaConfirm){
        alert('As senhas nao coincidem!');
        return;
    }

    try {
            console.log('Eviando:', nome, email)
            const resposta = await registerUser(nome, email, senha);
            console.log(resposta);

            alert(resposta.mensagem);
            formCadastro.reset();
        } catch (erro) {
            console.error(erro)
            alert(erro.message);
    }


});

formLogin.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = inputLoginEmail.value;
    const senha = inputLoginSenha.value;
    try {
            const resposta = await loginUser(email, senha);
            state.user = resposta.usuario;
            localStorage.setItem('usuario', JSON.stringify(state.user));

            console.log(resposta.usuario);

            telaLogin.classList.remove('active');
            telaPokedex.classList.add('active');

            await loadPokemon(state.currentPokemonId);
            await loadFavorites();

            

    } catch (erro) {
        alert(erro.message);
    }

});

if (state.user) {
    openPokedex();
}
function calculateOffset(page) {
    return (page - 1) * POKEMON_PER_PAGE;
}
async function loadPokemonList() {
    elementsPokemon.elPokemonList.textContent = 'Carregando Pokémon...';

    try {
        const offset = calculateOffset(currentPage);

        const data = await getPokemonList(POKEMON_PER_PAGE, offset);

        renderPokemonList(data.results);

        elCurrentPage.textContent = currentPage;

        btnPreviousPage.disabled = currentPage === 1;
        btnNextPage.disabled = currentPage === Math.ceil(TOTAL_POKEMON / POKEMON_PER_PAGE);

    } catch (error) {
        console.error('Erro ao carregar lista:', error);
        elementsPokemon.elPokemonList.textContent = 'Não foi possível carregar os Pokémon. Tente novamente.';
    }
}
btnNextPage.addEventListener('click', () => {
    currentPage++;
    loadPokemonList();
});

btnPreviousPage.addEventListener('click', () => {
    currentPage--;
    loadPokemonList();
});

loadPokemonList();
elementsPokemon.elPokemonList.addEventListener('click', (event) => {
    const card = event.target.closest('.pokemon-list-card');

    if (!card) return;

    const pokemonId = Number(card.dataset.pokemonId);

    loadPokemon(pokemonId);
});