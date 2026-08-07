export class VoiceRecognizer {
  private recognition: any = null;
  public isListening: boolean = false;
  private onResultCallback: ((spokenText: string) => void) | null = null;

  constructor() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const lastIndex = event.results.length - 1;
        const transcript = event.results[lastIndex][0].transcript.trim();
        if (this.onResultCallback && transcript) {
          this.onResultCallback(transcript);
        }
      };

      this.recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        this.isListening = false;
      };

      this.recognition.onend = () => {
        if (this.isListening) {
          try {
            this.recognition.start();
          } catch (e) {
            this.isListening = false;
          }
        }
      };
    }
  }

  public isSupported(): boolean {
    return this.recognition !== null;
  }

  public startListening(callback: (spokenText: string) => void) {
    if (!this.recognition) return;
    this.onResultCallback = callback;
    if (!this.isListening) {
      try {
        this.recognition.start();
        this.isListening = true;
      } catch (err) {
        console.warn('Could not start speech recognition:', err);
      }
    }
  }

  public stopListening() {
    if (this.recognition && this.isListening) {
      this.isListening = false;
      try {
        this.recognition.stop();
      } catch (e) {}
    }
  }
}

export const voiceRecognizer = new VoiceRecognizer();
