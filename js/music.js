// Procedural music using Web Audio API
class MusicManager {
    constructor() {
        this.ctx = null;
        this.currentSource = null;
        this.gainNode = null;
        this.isPlaying = false;
        this.volume = 0.3;
        this.currentTrack = null;
    }

    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.value = this.volume;
        this.gainNode.connect(this.ctx.destination);
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    noteToFreq(note, octave) {
        const notes = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
        const semitone = notes[note[0]] + (note.includes('#') ? 1 : note.includes('b') ? -1 : 0);
        return 440 * Math.pow(2, (semitone - 9) / 12 + (octave - 4));
    }

    playNote(freq, startTime, duration, type = 'square', vol = 0.15) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        osc.type = type;
        osc.frequency.value = freq;

        env.gain.setValueAtTime(0, startTime);
        env.gain.linearRampToValueAtTime(vol, startTime + 0.02);
        env.gain.linearRampToValueAtTime(vol * 0.6, startTime + duration * 0.5);
        env.gain.linearRampToValueAtTime(0, startTime + duration);

        osc.connect(env);
        env.connect(this.gainNode);

        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    playPercHit(time, duration, vol = 0.05) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 800 + Math.random() * 400;

        env.gain.setValueAtTime(vol, time);
        env.gain.linearRampToValueAtTime(0, time + duration);

        osc.connect(env);
        env.connect(this.gainNode);
        osc.start(time);
        osc.stop(time + duration);
    }

    // --- Generic track player ---
    playTrack(trackName) {
        this.init();
        this.resume();
        this.stop();
        this.isPlaying = true;
        this.currentTrack = trackName;

        const track = MUSIC_TRACKS[trackName];
        if (!track) return;

        const playLoop = () => {
            if (!this.isPlaying || this.currentTrack !== trackName) return;

            const now = this.ctx.currentTime;
            const bpm = track.bpm;
            const beatDur = 60 / bpm;

            let t = now + 0.1;
            for (const [note, oct, dur] of track.melody) {
                if (note) {
                    this.playNote(this.noteToFreq(note, oct), t, dur * beatDur * 0.9, track.melodyWave || 'square', track.melodyVol || 0.1);
                }
                t += dur * beatDur;
            }

            let bt = now + 0.1;
            for (const [note, oct, dur] of track.bass) {
                if (note) {
                    this.playNote(this.noteToFreq(note, oct), bt, dur * beatDur * 0.9, track.bassWave || 'triangle', track.bassVol || 0.12);
                }
                bt += dur * beatDur;
            }

            if (track.perc) {
                const totalBeats = track.percBeats || 8;
                for (let i = 0; i < totalBeats; i++) {
                    const percTime = now + 0.1 + i * beatDur;
                    this.playPercHit(percTime, beatDur * 0.1, track.percVol || 0.05);
                    if (track.percOffbeat) {
                        this.playPercHit(percTime + beatDur * 0.5, beatDur * 0.05, (track.percVol || 0.05) * 0.6);
                    }
                }
            }

            const loopDuration = t - now - 0.1;
            this.loopTimeout = setTimeout(() => playLoop(), loopDuration * 1000);
        };

        playLoop();
    }

    playMenuMusic(trackName) {
        this.playTrack(trackName || 'happy');
    }

    playGameMusic(trackName) {
        this.playTrack(trackName || 'rush');
    }

    stop() {
        this.isPlaying = false;
        this.currentTrack = null;
        if (this.loopTimeout) {
            clearTimeout(this.loopTimeout);
            this.loopTimeout = null;
        }
    }

    setVolume(vol) {
        this.volume = vol;
        if (this.gainNode) {
            this.gainNode.gain.value = vol;
        }
    }

    toggleMute() {
        if (this.gainNode) {
            if (this.gainNode.gain.value > 0) {
                this.gainNode.gain.value = 0;
                return false;
            } else {
                this.gainNode.gain.value = this.volume;
                return true;
            }
        }
        return true;
    }
}

// ============================================
// MUSIC TRACKS
// ============================================
const MUSIC_TRACKS = {
    happy: {
        name: '🎵 Happy Chef',
        bpm: 140,
        melodyWave: 'square',
        melodyVol: 0.1,
        bassWave: 'triangle',
        bassVol: 0.12,
        perc: false,
        melody: [
            ['C', 5, 0.25], ['E', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.25],
            ['F', 5, 0.25], ['A', 5, 0.25], ['G', 5, 0.5],
            ['E', 5, 0.25], ['D', 5, 0.25], ['C', 5, 0.25], ['E', 5, 0.25],
            ['D', 5, 0.5], ['G', 4, 0.5],
            ['C', 5, 0.25], ['D', 5, 0.25], ['E', 5, 0.25], ['G', 5, 0.25],
            ['A', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.5],
            ['D', 5, 0.25], ['E', 5, 0.25], ['D', 5, 0.25], ['C', 5, 0.25],
            ['C', 5, 0.75], [null, 0, 0.25],
        ],
        bass: [
            ['C', 3, 0.5], ['C', 3, 0.5], ['F', 3, 0.5], ['F', 3, 0.5],
            ['G', 3, 0.5], ['G', 3, 0.5], ['C', 3, 0.5], ['G', 2, 0.5],
            ['C', 3, 0.5], ['C', 3, 0.5], ['F', 3, 0.5], ['F', 3, 0.5],
            ['G', 3, 0.5], ['E', 3, 0.5], ['C', 3, 0.75], [null, 0, 0.25],
        ],
    },

    rush: {
        name: '🏃 Dinner Rush',
        bpm: 155,
        melodyWave: 'square',
        melodyVol: 0.08,
        bassWave: 'triangle',
        bassVol: 0.1,
        perc: true,
        percBeats: 8,
        percOffbeat: true,
        percVol: 0.05,
        melody: [
            ['E', 5, 0.25], ['G', 5, 0.25], ['A', 5, 0.25], ['G', 5, 0.25],
            ['E', 5, 0.25], ['D', 5, 0.25], ['E', 5, 0.5],
            ['G', 5, 0.25], ['A', 5, 0.25], ['B', 5, 0.25], ['A', 5, 0.25],
            ['G', 5, 0.5], ['E', 5, 0.5],
            ['A', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.25], ['D', 5, 0.25],
            ['C', 5, 0.25], ['D', 5, 0.25], ['E', 5, 0.5],
            ['D', 5, 0.25], ['E', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.25],
            ['D', 5, 0.75], [null, 0, 0.25],
        ],
        bass: [
            ['A', 2, 0.25], [null, 0, 0.25], ['A', 3, 0.25], [null, 0, 0.25],
            ['C', 3, 0.25], [null, 0, 0.25], ['C', 3, 0.25], [null, 0, 0.25],
            ['D', 3, 0.25], [null, 0, 0.25], ['D', 3, 0.25], [null, 0, 0.25],
            ['E', 3, 0.25], [null, 0, 0.25], ['E', 3, 0.25], [null, 0, 0.25],
            ['A', 2, 0.25], [null, 0, 0.25], ['A', 3, 0.25], [null, 0, 0.25],
            ['C', 3, 0.25], [null, 0, 0.25], ['C', 3, 0.25], [null, 0, 0.25],
            ['D', 3, 0.25], [null, 0, 0.25], ['G', 2, 0.25], [null, 0, 0.25],
            ['D', 3, 0.75], [null, 0, 0.25],
        ],
    },

    chill: {
        name: '😌 Chill Cafe',
        bpm: 100,
        melodyWave: 'sine',
        melodyVol: 0.12,
        bassWave: 'triangle',
        bassVol: 0.1,
        perc: false,
        melody: [
            ['E', 5, 0.5], ['G', 5, 0.5], ['A', 5, 0.5], ['G', 5, 0.5],
            ['E', 5, 0.5], ['D', 5, 0.5], ['C', 5, 1.0],
            ['D', 5, 0.5], ['E', 5, 0.5], ['G', 5, 0.5], ['E', 5, 0.5],
            ['D', 5, 1.0], [null, 0, 1.0],
        ],
        bass: [
            ['C', 3, 1.0], ['C', 3, 1.0], ['F', 3, 1.0], ['F', 3, 1.0],
            ['G', 3, 1.0], ['G', 3, 1.0], ['C', 3, 1.0], [null, 0, 1.0],
        ],
    },

    funky: {
        name: '🕺 Funky Kitchen',
        bpm: 120,
        melodyWave: 'sawtooth',
        melodyVol: 0.06,
        bassWave: 'triangle',
        bassVol: 0.14,
        perc: true,
        percBeats: 8,
        percOffbeat: true,
        percVol: 0.06,
        melody: [
            ['G', 4, 0.25], ['B', 4, 0.25], ['D', 5, 0.25], [null, 0, 0.25],
            ['G', 4, 0.25], [null, 0, 0.25], ['B', 4, 0.25], ['D', 5, 0.25],
            ['E', 5, 0.25], ['D', 5, 0.25], ['B', 4, 0.25], ['G', 4, 0.25],
            ['A', 4, 0.5], [null, 0, 0.5],
            ['C', 5, 0.25], ['B', 4, 0.25], ['A', 4, 0.25], ['G', 4, 0.25],
            ['A', 4, 0.25], [null, 0, 0.25], ['B', 4, 0.25], [null, 0, 0.25],
            ['G', 4, 0.25], ['A', 4, 0.25], ['B', 4, 0.25], ['D', 5, 0.25],
            ['G', 4, 0.75], [null, 0, 0.25],
        ],
        bass: [
            ['G', 2, 0.25], [null, 0, 0.25], ['G', 2, 0.25], ['G', 3, 0.25],
            ['B', 2, 0.25], [null, 0, 0.25], ['B', 2, 0.25], ['D', 3, 0.25],
            ['C', 3, 0.25], [null, 0, 0.25], ['C', 3, 0.25], ['E', 3, 0.25],
            ['D', 3, 0.5], [null, 0, 0.5],
            ['C', 3, 0.25], [null, 0, 0.25], ['C', 3, 0.25], ['E', 3, 0.25],
            ['D', 3, 0.25], [null, 0, 0.25], ['D', 3, 0.25], [null, 0, 0.25],
            ['G', 2, 0.25], [null, 0, 0.25], ['B', 2, 0.25], ['D', 3, 0.25],
            ['G', 2, 0.75], [null, 0, 0.25],
        ],
    },

    tropical: {
        name: '🌴 Tropical Diner',
        bpm: 130,
        melodyWave: 'sine',
        melodyVol: 0.12,
        bassWave: 'triangle',
        bassVol: 0.1,
        perc: true,
        percBeats: 8,
        percOffbeat: true,
        percVol: 0.04,
        melody: [
            ['A', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.25], ['C', 5, 0.25],
            ['D', 5, 0.25], ['E', 5, 0.25], ['G', 5, 0.5],
            ['A', 5, 0.25], ['G', 5, 0.25], ['E', 5, 0.5],
            ['D', 5, 0.25], ['C', 5, 0.25], ['D', 5, 0.5],
            ['E', 5, 0.25], ['G', 5, 0.25], ['A', 5, 0.25], ['G', 5, 0.25],
            ['E', 5, 0.25], ['D', 5, 0.25], ['C', 5, 0.5],
            ['D', 5, 0.25], ['E', 5, 0.25], ['D', 5, 0.25], ['C', 5, 0.25],
            ['C', 5, 0.75], [null, 0, 0.25],
        ],
        bass: [
            ['A', 2, 0.5], ['E', 3, 0.5], ['A', 2, 0.5], ['E', 3, 0.5],
            ['F', 2, 0.5], ['C', 3, 0.5], ['F', 2, 0.5], ['C', 3, 0.5],
            ['A', 2, 0.5], ['E', 3, 0.5], ['A', 2, 0.5], ['E', 3, 0.5],
            ['G', 2, 0.5], ['D', 3, 0.5], ['C', 3, 0.75], [null, 0, 0.25],
        ],
    },

    arcade: {
        name: '👾 Retro Arcade',
        bpm: 160,
        melodyWave: 'square',
        melodyVol: 0.08,
        bassWave: 'square',
        bassVol: 0.06,
        perc: true,
        percBeats: 10,
        percOffbeat: false,
        percVol: 0.04,
        melody: [
            ['E', 5, 0.25], ['E', 5, 0.25], [null, 0, 0.25], ['E', 5, 0.25],
            [null, 0, 0.25], ['C', 5, 0.25], ['E', 5, 0.5],
            ['G', 5, 0.5], [null, 0, 0.5],
            ['G', 4, 0.5], [null, 0, 0.5],
            ['C', 5, 0.5], [null, 0, 0.25], ['G', 4, 0.25],
            [null, 0, 0.25], ['E', 4, 0.25], [null, 0, 0.25], ['A', 4, 0.25],
            ['B', 4, 0.25], [null, 0, 0.25], ['A#', 4, 0.25], ['A', 4, 0.25],
            ['G', 4, 0.75], [null, 0, 0.25],
        ],
        bass: [
            ['C', 3, 0.25], ['G', 3, 0.25], ['C', 3, 0.25], ['G', 3, 0.25],
            ['C', 3, 0.25], ['G', 3, 0.25], ['C', 3, 0.25], ['G', 3, 0.25],
            ['G', 2, 0.5], [null, 0, 0.5],
            ['G', 2, 0.5], [null, 0, 0.5],
            ['C', 3, 0.25], ['E', 3, 0.25], ['C', 3, 0.25], ['E', 3, 0.25],
            ['A', 2, 0.25], ['C', 3, 0.25], ['A', 2, 0.25], ['C', 3, 0.25],
            ['G', 2, 0.25], ['B', 2, 0.25], ['G', 2, 0.25], ['B', 2, 0.25],
            ['G', 2, 0.75], [null, 0, 0.25],
        ],
    },
};

// Track keys for easy iteration
const MENU_MUSIC_OPTIONS = ['happy', 'chill', 'funky', 'tropical', 'arcade'];
const GAME_MUSIC_OPTIONS = ['rush', 'happy', 'funky', 'tropical', 'arcade'];

// Global music manager
const musicManager = new MusicManager();
