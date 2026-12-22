
let songs = [];
let playbackQueue = [];
let currentIndex = -1;

let isShuffleEnabled = false;
let repeatMode = "off"; // off, all, one

const audioPlayer = document.getElementById("audioPlayer");
const songList = document.getElementById("songList");
const searchInput = document.getElementById("searchInput");

// Load music library
async function loadSongs() {
    try {
        const response = await fetch("/Music/GetSongs");

        if (!response.ok) {
            throw new Error("Unable to load music library.");
        }

        songs = await response.json();

        document.getElementById("songCount").textContent =
            `${songs.length} songs`;

        renderSongs(songs);
    }
    catch (error) {
        console.error(error);
        document.getElementById("songCount").textContent =
            "Failed to load music library.";
    }
}

// Display songs
function renderSongs(songArray) {
    songList.innerHTML = "";

    songArray.forEach(song => {
        const row = document.createElement("tr");

        const playButton = document.createElement("button");
        playButton.className = "btn btn-sm btn-outline-primary";
        playButton.textContent = "▶";
        playButton.addEventListener("click", () => playSong(song));

        const buttonCell = document.createElement("td");
        buttonCell.appendChild(playButton);

        const titleCell = document.createElement("td");
        titleCell.textContent = song.title;

        const folderCell = document.createElement("td");
        folderCell.textContent = song.folder || "Root";

        const extensionCell = document.createElement("td");
        extensionCell.textContent = song.extension;

        row.append(
            buttonCell,
            titleCell,
            folderCell,
            extensionCell
        );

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

    // Create a new queue when manually selecting a song
    playbackQueue = songs;

    // Shuffle queue if shuffle is enabled
    if (isShuffleEnabled) {
        const remainingSongs = songs.filter(
            s => s.id !== song.id
        );

        playbackQueue = [
            song,
            ...shuffleArray(remainingSongs)
        ];
    }
    else {
        const selectedIndex = songs.findIndex(
            s => s.id === song.id
        );

        playbackQueue = [
            ...songs.slice(selectedIndex),
            ...songs.slice(0, selectedIndex)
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

    if (playbackQueue.length > 0 && currentIndex >= 0) {

        const currentSong = playbackQueue[currentIndex];

        const remainingSongs = playbackQueue.filter(
            s => s.id !== currentSong.id
        );

        if (isShuffleEnabled) {
            playbackQueue = [
                currentSong,
                ...shuffleArray(remainingSongs)
            ];
        }
        else {
            const originalIndex = songs.findIndex(
                s => s.id === currentSong.id
            );

            playbackQueue = [
                ...songs.slice(originalIndex),
                ...songs.slice(0, originalIndex)
            ];
        }

        currentIndex = 0;
    }

    document.getElementById("playbackStatus").textContent =
        `Shuffle: ${isShuffleEnabled ? "On" : "Off"} | Repeat: ${repeatMode.toUpperCase()}`;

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
            "list-group-item list-group-item-action";

        button.textContent =
            `${song.title} - ${song.folder || "Root"}`;

        button.addEventListener("click", () => {

            currentIndex = i;

            playCurrentSong();

            renderQueue();
        });

        const item = document.createElement("div");
        item.className = "list-group";

        item.appendChild(button);

        queueList.appendChild(item);
    }

    if (currentIndex === playbackQueue.length - 1) {
        queueList.textContent = "No upcoming songs";
    }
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

// Search songs
searchInput.addEventListener("input", function () {

    const keyword = this.value.toLowerCase();

    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(keyword) ||
        song.folder.toLowerCase().includes(keyword)
    );

    renderSongs(filteredSongs);
});

// Initialize
loadSongs();
