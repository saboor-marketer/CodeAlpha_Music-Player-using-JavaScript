class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audio-player');
        this.playlist = [];
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.isRepeating = false;
        this.volume = 0.7;
        
        this.initializeElements();
        this.bindEvents();
        this.setVolume(this.volume);
    }

    initializeElements() {
        // Control buttons
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.repeatBtn = document.getElementById('repeat-btn');
        
        // Display elements
        this.songTitle = document.getElementById('song-title');
        this.artistName = document.getElementById('artist-name');
        this.albumCover = document.getElementById('album-cover');
        this.currentTime = document.getElementById('current-time');
        this.duration = document.getElementById('duration');
        
        // Progress bar elements
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFill = document.getElementById('progress');
        this.progressHandle = document.getElementById('progress-handle');
        
        // Volume elements
        this.volumeBar = document.querySelector('.volume-bar');
        this.volumeFill = document.getElementById('volume-fill');
        this.volumeHandle = document.getElementById('volume-handle');
        
        // Playlist elements
        this.playlistBtn = document.getElementById('playlist-btn');
        this.playlistPanel = document.getElementById('playlist');
        this.closePlaylistBtn = document.getElementById('close-playlist');
        this.fileInput = document.getElementById('file-input');
        this.playlistItems = document.getElementById('playlist-items');
        
        this.musicPlayerDiv = document.querySelector('.music-player');
    }

    bindEvents() {
        // Audio events
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        this.audio.addEventListener('loadstart', () => this.showLoading());
        this.audio.addEventListener('canplay', () => this.hideLoading());

        // Control button events
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.previousSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());

        // Progress bar events
        this.progressBar.addEventListener('click', (e) => this.seekTo(e));
        this.progressBar.addEventListener('mousedown', (e) => this.startProgressDrag(e));

        // Volume bar events
        this.volumeBar.addEventListener('click', (e) => this.setVolumeFromClick(e));
        this.volumeBar.addEventListener('mousedown', (e) => this.startVolumeDrag(e));

        // Playlist events
        this.playlistBtn.addEventListener('click', () => this.togglePlaylist());
        this.closePlaylistBtn.addEventListener('click', () => this.closePlaylist());
        this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    // File Upload and Playlist Management
    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        files.forEach(file => {
            if (file.type.startsWith('audio/')) {
                const song = {
                    file: file,
                    url: URL.createObjectURL(file),
                    title: this.extractTitle(file.name),
                    artist: 'Unknown Artist',
                    duration: 0
                };
                this.playlist.push(song);
            }
        });
        this.updatePlaylistDisplay();
        
        // If no song is currently loaded, load the first one
        if (this.playlist.length === 1) {
            this.loadSong(0);
        }
    }

    extractTitle(filename) {
        return filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');
    }

    updatePlaylistDisplay() {
        this.playlistItems.innerHTML = '';
        this.playlist.forEach((song, index) => {
            const li = document.createElement('li');
            li.className = `playlist-item ${index === this.currentSongIndex ? 'active' : ''}`;
            li.innerHTML = `
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            `;
            li.addEventListener('click', () => {
                this.loadSong(index);
                this.play();
            });
            this.playlistItems.appendChild(li);
        });
    }

    // Audio Control Methods
    loadSong(index) {
        if (index >= 0 && index < this.playlist.length) {
            this.currentSongIndex = index;
            const song = this.playlist[index];
            
            this.audio.src = song.url;
            this.songTitle.textContent = song.title;
            this.artistName.textContent = song.artist;
            this.albumCover.src = song.albumArt || 'https://via.placeholder.com/300x300/1a1a1a/ffffff?text=' + encodeURIComponent(song.title);
            
            this.updatePlaylistDisplay();
        }
    }

    togglePlayPause() {
        if (this.playlist.length === 0) {
            alert('Please add some songs to your playlist first!');
            return;
        }

        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        if (this.playlist.length === 0) return;
        
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            this.musicPlayerDiv.classList.add('playing');
        }).catch(error => {
            console.error('Error playing audio:', error);
        });
    }

    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        this.musicPlayerDiv.classList.remove('playing');
    }

    previousSong() {
        if (this.playlist.length === 0) return;
        
        let newIndex;
        if (this.isShuffled) {
            newIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            newIndex = this.currentSongIndex - 1;
            if (newIndex < 0) {
                newIndex = this.playlist.length - 1;
            }
        }
        
        this.loadSong(newIndex);
        if (this.isPlaying) {
            this.play();
        }
    }

    nextSong() {
        if (this.playlist.length === 0) return;
        
        let newIndex;
        if (this.isShuffled) {
            newIndex = Math.floor(Math.random() * this.playlist.length);
        } else {
            newIndex = this.currentSongIndex + 1;
            if (newIndex >= this.playlist.length) {
                newIndex = 0;
            }
        }
        
        this.loadSong(newIndex);
        if (this.isPlaying) {
            this.play();
        }
    }

    handleSongEnd() {
        if (this.isRepeating) {
            this.audio.currentTime = 0;
            this.play();
        } else {
            this.nextSong();
        }
    }

    // Toggle Functions
    toggleShuffle() {
        this.isShuffled = !this.isShuffled;
        this.shuffleBtn.classList.toggle('active', this.isShuffled);
    }

    toggleRepeat() {
        this.isRepeating = !this.isRepeating;
        this.repeatBtn.classList.toggle('active', this.isRepeating);
    }

    // Progress Bar Methods
    updateProgress() {
        if (this.audio.duration) {
            const progress = (this.audio.currentTime / this.audio.duration) * 100;
            this.progressFill.style.width = progress + '%';
            this.progressHandle.style.left = progress + '%';
            this.currentTime.textContent = this.formatTime(this.audio.currentTime);
        }
    }

    updateDuration() {
        this.duration.textContent = this.formatTime(this.audio.duration);
    }

    seekTo(event) {
        if (this.audio.duration) {
            const rect = this.progressBar.getBoundingClientRect();
            const percent = (event.clientX - rect.left) / rect.width;
            this.audio.currentTime = percent * this.audio.duration;
        }
    }

    startProgressDrag(event) {
        event.preventDefault();
        const handleProgressDrag = (e) => this.seekTo(e);
        const stopProgressDrag = () => {
            document.removeEventListener('mousemove', handleProgressDrag);
            document.removeEventListener('mouseup', stopProgressDrag);
        };
        
        document.addEventListener('mousemove', handleProgressDrag);
        document.addEventListener('mouseup', stopProgressDrag);
    }

    // Volume Control Methods
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        this.audio.volume = this.volume;
        const percentage = this.volume * 100;
        this.volumeFill.style.width = percentage + '%';
        this.volumeHandle.style.left = percentage + '%';
    }

    setVolumeFromClick(event) {
        const rect = this.volumeBar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        this.setVolume(percent);
    }

    startVolumeDrag(event) {
        event.preventDefault();
        const handleVolumeDrag = (e) => this.setVolumeFromClick(e);
        const stopVolumeDrag = () => {
            document.removeEventListener('mousemove', handleVolumeDrag);
            document.removeEventListener('mouseup', stopVolumeDrag);
        };
        
        document.addEventListener('mousemove', handleVolumeDrag);
        document.addEventListener('mouseup', stopVolumeDrag);
    }

    // Playlist UI Methods
    togglePlaylist() {
        this.playlistPanel.classList.toggle('show');
    }

    closePlaylist() {
        this.playlistPanel.classList.remove('show');
    }

    // Utility Methods
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    showLoading() {
        this.songTitle.textContent = 'Loading...';
    }

    hideLoading() {
        if (this.playlist.length > 0) {
            this.songTitle.textContent = this.playlist[this.currentSongIndex].title;
        }
    }

    // Keyboard Shortcuts
    handleKeyboard(event) {
        // Prevent default behavior when input fields are focused
        if (event.target.tagName === 'INPUT') return;
        
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlayPause();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.previousSong();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.nextSong();
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.setVolume(this.volume + 0.1);
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.setVolume(this.volume - 0.1);
                break;
        }
    }
}

// Initialize the music player when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();
    
    // Add some demo functionality
    console.log('🎵 Music Player Loaded!');
    console.log('📁 Add songs using the "Add Songs" button in the playlist');
    console.log('⌨️ Keyboard shortcuts:');
    console.log('  - Space: Play/Pause');
    console.log('  - Left/Right arrows: Previous/Next song');
    console.log('  - Up/Down arrows: Volume control');
});
