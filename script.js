const pokemonContainer = document.getElementById("pokemon-container");
const loadMoreBtn = document.getElementById("load-more");
const modal = new bootstrap.Modal(document.getElementById("pokemonModal"));
const modalName = document.getElementById("modal-name");
const modalImage = document.getElementById("modal-image");
const modalHeight = document.getElementById("modal-height");
const modalWeight = document.getElementById("modal-weight");
const catchReleaseBtn = document.getElementById("catch-release-btn");

let offset = 0;
const limit = 20;
let currentPokemon = null;

function getCaughtPokemons() {
  return JSON.parse(localStorage.getItem("caughtPokemons")) || [];
}

function saveCaughtPokemon(name) {
  const caught = getCaughtPokemons();
  if (!caught.includes(name)) {
    caught.push(name);
    localStorage.setItem("caughtPokemons", JSON.stringify(caught));
  }
}

function releaseCaughtPokemon(name) {
  let caught = getCaughtPokemons();
  caught = caught.filter(p => p !== name);
  localStorage.setItem("caughtPokemons", JSON.stringify(caught));
}

function isCaught(name) {
  return getCaughtPokemons().includes(name);
}

function createPokemonCard(pokemon) {
  const col = document.createElement("div");
  col.className = "col-6 col-sm-4 col-md-3 col-lg-2";

  const card = document.createElement("div");
  card.className = "card text-center";
  card.setAttribute("data-name", pokemon.name);

  const img = document.createElement("img");
  img.src = pokemon.sprites.front_default;
  img.className = "card-img-top";
  img.alt = pokemon.name;

  const cardBody = document.createElement("div");
  cardBody.className = "card-body";

  const title = document.createElement("h6");
  title.className = "card-title text-capitalize";
  title.innerText = pokemon.name;

  cardBody.appendChild(title);
  card.appendChild(img);
  card.appendChild(cardBody);
  col.appendChild(card);
  pokemonContainer.appendChild(col);

  card.addEventListener("click", () => showPokemonDetails(pokemon));
}

function showPokemonDetails(pokemon) {
  currentPokemon = pokemon;
  modalName.textContent = pokemon.name;
  modalImage.src = pokemon.sprites.front_default;
  modalHeight.textContent = pokemon.height;
  modalWeight.textContent = pokemon.weight;

  catchReleaseBtn.textContent = isCaught(pokemon.name) ? "Release" : "Catch";
  modal.show();
}

catchReleaseBtn.addEventListener("click", () => {
  if (!currentPokemon) return;
  const name = currentPokemon.name;

  if (isCaught(name)) {
    releaseCaughtPokemon(name);
    catchReleaseBtn.textContent = "Catch";
  } else {
    saveCaughtPokemon(name);
    catchReleaseBtn.textContent = "Release";
  }
});

async function loadPokemons() {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
  const data = await response.json();
  for (const item of data.results) {
    const pokeData = await fetch(item.url);
    const pokeJson = await pokeData.json();
    createPokemonCard(pokeJson);
  }
  offset += limit;
}

loadMoreBtn.addEventListener("click", loadPokemons);

// Initial load
loadPokemons();
