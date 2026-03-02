class AudioPlayer {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voices = [];
    this.loadVoices();
  }

  loadVoices() {
    this.voices = this.synth.getVoices();
    if (this.voices.length === 0) {
      this.synth.onvoiceschanged = () => {
        this.voices = this.synth.getVoices();
      };
    }
  }

  getRussianVoice() {
    return this.voices.find(voice => voice.lang.startsWith('ru')) || this.voices[0];
  }

  speak(text) {
    if (this.synth.speaking) {
      this.synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const russianVoice = this.getRussianVoice();
    
    if (russianVoice) {
      utterance.voice = russianVoice;
    }
    
    utterance.lang = 'ru-RU';
    utterance.rate = 0.8;
    utterance.pitch = 1;
    
    this.synth.speak(utterance);
  }

  stop() {
    this.synth.cancel();
  }
}
