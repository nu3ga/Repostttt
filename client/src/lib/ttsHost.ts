export class TTSHost {
  private onVisualizerData: (data: number) => void;
  private voices: SpeechSynthesisVoice[] = [];
  private visualizerInterval: ReturnType<typeof setInterval> | null = null;
  private hasInitialized: boolean = false;

  constructor(onVisualizerData: (data: number) => void) {
    this.onVisualizerData = onVisualizerData;
  }

  private async loadVoices(): Promise<void> {
    return new Promise((resolve) => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            this.voices = voices;
            resolve();
        } else {
            window.speechSynthesis.onvoiceschanged = () => {
                this.voices = window.speechSynthesis.getVoices();
                resolve();
            };
            setTimeout(() => {
                this.voices = window.speechSynthesis.getVoices();
                resolve();
            }, 1000);
        }
    });
  }

  async unlock() {
    const silent = new SpeechSynthesisUtterance('');
    silent.volume = 0;
    window.speechSynthesis.speak(silent);

    await this.loadVoices();
    this.hasInitialized = true;
    
    this.speak("Audio sistēmas aktivizētas.", true);
  }

  stop() {
    window.speechSynthesis.cancel();
    if (this.visualizerInterval) clearInterval(this.visualizerInterval);
    this.onVisualizerData(0);
  }

  speak(text: string, force: boolean = false) {
    if (!this.hasInitialized && !force) return;

    this.stop();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const preferredVoice = this.voices.find(v => v.lang.includes('lv') || v.lang.includes('Latvian'));
    const englishVoice = this.voices.find(v => v.name.includes('Zira') || v.name.includes('Google US English') || v.lang === 'en-US');
    
    if (preferredVoice) {
        utterance.voice = preferredVoice;
    } else if (englishVoice) {
        utterance.voice = englishVoice;
    }

    utterance.rate = 1.0; 
    utterance.pitch = 1.0; 
    utterance.volume = 1.0;

    utterance.onstart = () => {
      if (this.visualizerInterval) clearInterval(this.visualizerInterval);
      this.visualizerInterval = setInterval(() => {
        const time = Date.now() / 100;
        const base = Math.random() * 0.3;
        const wave = Math.sin(time * 10) * 0.4 + 0.5;
        this.onVisualizerData(base + wave * 0.4); 
      }, 50);
    };

    utterance.onend = () => {
      this.stop();
    };

    utterance.onerror = (e) => {
        console.warn("TTS Error", e);
        this.stop();
    }

    window.speechSynthesis.speak(utterance);
  }
}
