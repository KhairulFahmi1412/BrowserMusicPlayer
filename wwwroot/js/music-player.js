
let songs = [];
let playbackQueue = [];
let currentIndex = -1;

let isShuffleEnabled = false;
let repeatMode = "off"; // off, all, one

let folders = [];
let selectedFolder = null;
let activeCollection = [];

let isFavoritesView = false;

let favoriteSongIds = [];

const audioPlayer = document.getElementById("audioPlayer");
const songList = document.getElementById("songList");
const searchInput = document.getElementById("searchInput");

const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");
// Volume control
volumeSlider.addEventListener("input", function () {

    const volume = this.value / 100;

    audioPlayer.volume = volume;

    volumeValue.textContent = `${this.value}%`;

});

// Media Session API
if ("mediaSession" in navigator) {

    navigator.mediaSession.setActionHandler("play", () => {
        audioPlayer.play();
    });

    navigator.mediaSession.setActionHandler("pause", () => {
        audioPlayer.pause();
    });

    navigator.mediaSession.setActionHandler("previoustrack", () => {
        playPrevious();
    });

    navigator.mediaSession.setActionHandler("nexttrack", () => {
        playNext();
    });

}



// Load music library
async function loadSongs() {
    try {
        const response = await fetch("/Music/GetSongs");

        if (!response.ok) {
            throw new Error("Unable to load music library.");
        }

        songs = await response.json();

        songs.sort((a, b) =>
            a.title.localeCompare(b.title, undefined, {
                sensitivity: "base"
            })
        );

        document.getElementById("songCount").textContent =
            `${songs.length} songs`;

        const folderResponse = await fetch("/Music/GetFolders");

        if (!folderResponse.ok) {
            throw new Error("Unable to load folders.");
        }

        folders = await folderResponse.json();

        renderFolders();

        selectAllSongs();
    }
    catch (error) {
        console.error(error);
        document.getElementById("songCount").textContent =
            "Failed to load music library.";
    }
}

function renderFolders() {

    const folderList = document.getElementById("folderList");

    folderList.innerHTML = "";

    folders.forEach(folder => {

        const button = document.createElement("button");

        button.className = "list-group-item list-group-item-action bg-dark text-light";

        button.innerHTML = `
            <i class="bi bi-folder me-2"></i>
            ${escapeHtml(folder)}
        `;

        button.addEventListener("click", () => {
            setActiveCategory(button);
            selectFolder(folder);
        });

        folderList.appendChild(button);
    });
}

function selectAllSongs() {


    setActiveCategory(document.getElementById("allSongsButton"));

    selectedFolder = null;

    document.getElementById("pageTitle").textContent = "All Songs";

    document.getElementById("allSongsButton").classList.add("active");

    document.getElementById("folderActions").classList.add("d-none");

    document.getElementById("favoritesButton").classList.remove("active");

    isFavoritesView = false;

    searchInput.value = "";

    renderSongs(songs);
    updateSongCount(songs);
}

function selectFolder(folder) {

    selectedFolder = folder;

    document.getElementById("pageTitle").textContent = folder;

    document.getElementById("allSongsButton").classList.remove("active");

    document.getElementById("folderActions").classList.remove("d-none");

    document.getElementById("favoritesButton").classList.remove("active");

    isFavoritesView = false;

    const filteredSongs = songs.filter(
        song => song.folder === folder
    );

    renderSongs(filteredSongs);
    updateSongCount(filteredSongs);

    searchInput.value = "";
}

function updateSongCount(songArray) {

    document.getElementById("songCount").textContent =
        `${songArray.length} songs`;
}

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}

// Display songs
function renderSongs(songArray) {

    songList.innerHTML = "";

    songArray.forEach(song => {

        const row = document.createElement("tr");
        row.className = "border-bottom border-secondary border-opacity-25";
        row.style.cursor = "pointer";

        // Make entire row clickable
        row.style.cursor = "pointer";

        row.addEventListener("click", () => {
            playSong(song);
        });

        // Play button
        const playCell = document.createElement("td");

        const playButton = document.createElement("button");
        playButton.className = "btn btn-sm btn-outline-primary";
        playButton.innerHTML = '<i class="bi bi-play-fill"></i>';

        playButton.addEventListener("click", (event) => {
            event.stopPropagation();
            playSong(song);
        });

        playCell.appendChild(playButton);

        // Song title
        const titleCell = document.createElement("td");
        titleCell.innerHTML = `
            <span class="fw-semibold">${escapeHtml(song.title)}</span>
        `;

        // Folder
        const folderCell = document.createElement("td");
                folderCell.innerHTML = `
            <span class="text-secondary small">
                ${escapeHtml(song.folder || "Root")}
            </span>
        `;

        // Format
        const formatCell = document.createElement("td");
                formatCell.innerHTML = `
            <span class="badge text-bg-secondary">
                ${escapeHtml(song.extension)}
            </span>
        `;

        // Favorite button
        const favoriteCell = document.createElement("td");

        const favoriteButton = document.createElement("button");
        favoriteButton.className = "btn btn-sm btn-link text-warning";

        favoriteButton.innerHTML = isFavorite(song.id)
            ? '<i class="bi bi-star-fill"></i>'
            : '<i class="bi bi-star"></i>';

        favoriteButton.addEventListener("click", (event) => {
            event.stopPropagation();
            toggleFavorite(song.id);
        });

        favoriteCell.appendChild(favoriteButton);

        // Append cells
        row.appendChild(playCell);
        row.appendChild(titleCell);
        row.appendChild(folderCell);
        row.appendChild(formatCell);
        row.appendChild(favoriteCell);

        songList.appendChild(row);
    });
}


// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Start playing a song
function playSong(song) {

    let sourceSongs;

    if (isFavoritesView) {

        sourceSongs = songs.filter(
            s => isFavorite(s.id)
        );

    }
    else if (selectedFolder !== null) {

        sourceSongs = songs.filter(
            s => s.folder === selectedFolder
        );

    }
    else {

        sourceSongs = songs;

    }

    activeCollection = [...sourceSongs];

    if (isShuffleEnabled) {

        const remainingSongs = sourceSongs.filter(
            s => s.id !== song.id
        );

        playbackQueue = [
            song,
            ...shuffleArray(remainingSongs)
        ];

    }
    else {

        const selectedIndex = sourceSongs.findIndex(
            s => s.id === song.id
        );

        playbackQueue = [
            ...sourceSongs.slice(selectedIndex),
            ...sourceSongs.slice(0, selectedIndex)
        ];

    }

    currentIndex = 0;

    playCurrentSong();
}

// Play current queue item
function playCurrentSong() {

    if (currentIndex < 0 ||
        currentIndex >= playbackQueue.length) {
        return;
    }

    const song = playbackQueue[currentIndex];

    document.title = `${song.title} - KaiTo's Music Player`;

    // Update lock-screen media information
    if ("mediaSession" in navigator) {

        navigator.mediaSession.metadata = new MediaMetadata({
            title: song.title,
            artist: "Unknown artist",
            album: song.folder || "My Music"
        });

    }

    audioPlayer.src =
        `/Music/Stream?id=${encodeURIComponent(song.id)}`;

    audioPlayer.play();

    document.getElementById("currentSong").textContent =
        song.title;

    document.getElementById("currentFolder").textContent =
        song.folder || "Root";

    renderQueue();
}

// Next song
function playNext() {

    if (playbackQueue.length === 0) return;

    if (currentIndex < playbackQueue.length - 1) {
        currentIndex++;
        playCurrentSong();
    }
    else if (repeatMode === "all") {
        currentIndex = 0;
        playCurrentSong();
    }

    renderQueue();
}

// Previous song
function playPrevious() {

    if (playbackQueue.length === 0) return;

    if (audioPlayer.currentTime > 3) {
        audioPlayer.currentTime = 0;
        return;
    }

    if (currentIndex > 0) {
        currentIndex--;
        playCurrentSong();
    }
    else if (repeatMode === "all") {
        currentIndex = playbackQueue.length - 1;
        playCurrentSong();
    }

    renderQueue();
}

// Toggle shuffle
function toggleShuffle() {

    isShuffleEnabled = !isShuffleEnabled;

    const currentSong = playbackQueue[currentIndex];

    if (currentSong && activeCollection.length > 0) {

        // Get all songs except the currently playing song
        const remainingSongs = activeCollection.filter(
            s => s.id !== currentSong.id
        );

        if (isShuffleEnabled) {

            // Keep current song first, shuffle the remaining songs
            playbackQueue = [
                currentSong,
                ...shuffleArray(remainingSongs)
            ];

        }
        else {

            // Restore original order within the active collection
            const selectedIndex = activeCollection.findIndex(
                s => s.id === currentSong.id
            );

            playbackQueue = [
                ...activeCollection.slice(selectedIndex),
                ...activeCollection.slice(0, selectedIndex)
            ];

        }

        currentIndex = 0;
    }

    document.getElementById("playbackStatus").textContent =
        `Shuffle: ${isShuffleEnabled ? "On" : "Off"} | Repeat: ${repeatMode}`;

    renderQueue();
}

// Toggle repeat
function toggleRepeat() {

    if (repeatMode === "off") {
        repeatMode = "all";
    }
    else if (repeatMode === "all") {
        repeatMode = "one";
    }
    else {
        repeatMode = "off";
    }

    document.getElementById("playbackStatus").textContent =
        `Shuffle: ${isShuffleEnabled ? "On" : "Off"} | Repeat: ${repeatMode.toUpperCase()}`;
}

function renderQueue() {

    const queueList = document.getElementById("queueList");
    const queueCurrent = document.getElementById("queueCurrent");

    queueList.innerHTML = "";

    if (currentIndex === -1 || playbackQueue.length === 0) {
        queueCurrent.textContent = "Nothing playing";
        queueList.textContent = "Queue is empty";
        return;
    }

    const currentSong = playbackQueue[currentIndex];

    queueCurrent.textContent = currentSong.title;

    for (let i = currentIndex + 1; i < playbackQueue.length; i++) {

        const song = playbackQueue[i];

        const button = document.createElement("button");

        button.className =
            "list-group-item list-group-item-action bg-dark text-light border-secondary";

        button.textContent =
            `${song.title} - ${song.folder || "Root"}`;

        button.addEventListener("click", () => {

            currentIndex = i;

            playCurrentSong();

            renderQueue();
        });

        const item = document.createElement("div");
        item.className = "list-group mb-2";

        item.appendChild(button);

        queueList.appendChild(item);
    }

    if (currentIndex === playbackQueue.length - 1) {
        queueList.textContent = "No upcoming songs";
    }
}

function playFolder(shuffle) {

    if (selectedFolder === null) {
        return;
    }

    const folderSongs = songs.filter(
        song => song.folder === selectedFolder
    );

    if (folderSongs.length === 0) {
        return;
    }

    // Remember the selected folder's songs
    activeCollection = [...folderSongs];

    isShuffleEnabled = shuffle;

    if (shuffle) {

        playbackQueue = shuffleArray([...folderSongs]);

    }
    else {

        playbackQueue = [...folderSongs];

    }

    currentIndex = 0;

    playCurrentSong();

    document.getElementById("playbackStatus").textContent =
        `Shuffle: ${isShuffleEnabled ? "On" : "Off"} | Repeat: ${repeatMode}`;
}
async function toggleFavorite(songId) {

    const isCurrentlyFavorite = favoriteSongIds.includes(songId);

    const url = isCurrentlyFavorite
        ? "/Favorites/Remove"
        : "/Favorites/Add";

    try {

        const response = await fetch(url, {
            method: isCurrentlyFavorite ? "DELETE" : "POST",
            headers: {
                "Content-Type": "application/json",
                "RequestVerificationToken": document.querySelector(
                    'input[name="__RequestVerificationToken"]'
                ).value
            },
            body: JSON.stringify({ songId: songId })
        });

        if (!response.ok) {
            throw new Error("Failed to update favorite.");
        }

        if (isCurrentlyFavorite) {

            favoriteSongIds = favoriteSongIds.filter(
                id => id !== songId
            );

        }
        else {

            favoriteSongIds.push(songId);

        }

        refreshCurrentView();

    }
    catch (error) {

        console.error("Error updating favorite:", error);
        alert("Unable to update favorite. Please try again.");

    }
}

function refreshCurrentView() {

    let displayedSongs;

    if (isFavoritesView) {

        displayedSongs = songs.filter(
            song => isFavorite(song.id)
        );

    }
    else if (selectedFolder !== null) {

        displayedSongs = songs.filter(
            song => song.folder === selectedFolder
        );

    }
    else {

        displayedSongs = songs;

    }

    // Apply the existing search keyword
    const keyword = searchInput.value.toLowerCase();

    displayedSongs = displayedSongs.filter(song =>
        song.title.toLowerCase().includes(keyword) ||
        song.folder.toLowerCase().includes(keyword)
    );

    renderSongs(displayedSongs);
    updateSongCount(displayedSongs);
}

function isFavorite(songId) {
    return favoriteSongIds.includes(songId);
}

function selectFavorites() {


    setActiveCategory(document.getElementById("favoritesButton"));

    selectedFolder = null;

    document.getElementById("pageTitle").textContent = "Favorites";

    document.getElementById("allSongsButton").classList.remove("active");

    document.getElementById("favoritesButton").classList.add("active");

    document.getElementById("folderActions").classList.add("d-none");

    isFavoritesView = true;

    searchInput.value = "";

    const favoriteSongs = songs.filter(
        song => isFavorite(song.id)
    );

    renderSongs(favoriteSongs);
    updateSongCount(favoriteSongs);
}

async function loadFavorites() {

    try {

        const response = await fetch("/Favorites/Get");

        if (!response.ok) {
            throw new Error("Failed to load favorites.");
        }

        favoriteSongIds = await response.json();

    }
    catch (error) {

        console.error("Error loading favorites:", error);

    }
}

function setActiveCategory(activeButton) {
    document.querySelectorAll("#sidebar .list-group-item").forEach(button => {
        button.classList.remove("active", "bg-primary", "text-white");
        button.classList.add("bg-dark", "text-light");
    });

    activeButton.classList.remove("bg-dark", "text-light");
    activeButton.classList.add("active", "bg-primary", "text-white");
}

// Automatically advance when song ends
audioPlayer.addEventListener("ended", function () {

    if (repeatMode === "one") {
        audioPlayer.currentTime = 0;
        audioPlayer.play();
        return;
    }

    playNext();
});

audioPlayer.addEventListener("play", () => {

    if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "playing";
    }

});

audioPlayer.addEventListener("pause", () => {

    if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "paused";
    }

});

// Search songs
function applySearch() {

    const keyword = searchInput.value.toLowerCase();

    let filteredSongs = songs;

    if (selectedFolder !== null) {
        filteredSongs = filteredSongs.filter(
            song => song.folder === selectedFolder
        );
    }

    filteredSongs = filteredSongs.filter(song =>
        song.title.toLowerCase().includes(keyword) ||
        song.folder.toLowerCase().includes(keyword)
    );

    renderSongs(filteredSongs);
    updateSongCount(filteredSongs);
}

searchInput.addEventListener("input", applySearch);

// Initialize
async function initializePlayer() {

    await loadFavorites();

    await loadSongs();

}

initializePlayer();
