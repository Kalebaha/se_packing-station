class SoundManager {
    constructor() {
        this.synth = null;
        this.started = false;
    }

    init() {
        if (window.Tone && !this.synth) {
            this.synth = new window.Tone.Synth().toDestination();
        }
    }

    ensureStarted() {
        this.init();
        if (!this.started && window.Tone) {
            this.started = true;
            window.Tone.start().catch(() => {});
        }
    }

    playSuccess() {
        try {
            this.ensureStarted();
            if (!this.synth) return;
            const now = window.Tone.now();
            this.synth.triggerAttackRelease('C5', '16n', now);
            this.synth.triggerAttackRelease('E5', '16n', now + 0.1);
        } catch (e) {}
    }

    playSaveHu() {
        try {
            this.ensureStarted();
            if (!this.synth) return;
            const now = window.Tone.now();
            this.synth.triggerAttackRelease('E5', '16n', now);
            this.synth.triggerAttackRelease('G5', '16n', now + 0.09);
            this.synth.triggerAttackRelease('C6', '8n', now + 0.18);
        } catch (e) {}
    }

    playWarning() {
        try {
            this.ensureStarted();
            if (!this.synth) return;
            const now = window.Tone.now();
            this.synth.triggerAttackRelease('F4', '16n', now);
            this.synth.triggerAttackRelease('D4', '8n', now + 0.13);
        } catch (e) {}
    }

    playSnAlert() {
        try {
            this.ensureStarted();
            if (!this.synth) return;
            const now = window.Tone.now();
            this.synth.triggerAttackRelease('G5', '16n', now);
            this.synth.triggerAttackRelease('B5', '16n', now + 0.12);
            this.synth.triggerAttackRelease('D6', '8n', now + 0.24);
        } catch (e) {}
    }

    playError() {
        try {
            this.ensureStarted();
            if (!this.synth) return;
            const now = window.Tone.now();
            this.synth.triggerAttackRelease('A3', '8n', now);
            this.synth.triggerAttackRelease('F3', '8n', now + 0.14);
        } catch (e) {}
    }

    dispose() {
        if (this.synth) {
            this.synth.dispose();
            this.synth = null;
        }
    }
}

export const sound = new SoundManager();
