import { Component, ChangeDetectionStrategy, input, signal, ViewChild, ElementRef, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../services/gemini.service';
import { ChatMessage } from '../../models/chat.model';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
})
export class ChatbotComponent {
  selectedLocation = input<{ lat: number; lng: number } | null>();
  userInput = signal('');
  messages = signal<ChatMessage[]>([
    {
      sender: 'system',
      text: 'Hello! Ask me anything about a location, or click on the map to get started.',
    },
  ]);
  isLoading = signal(false);

  @ViewChild('chatContainer') private chatContainer!: ElementRef;

  constructor(private geminiService: GeminiService) {
     effect(() => {
      this.scrollToBottom();
    });
  }

  async sendMessage(): Promise<void> {
    const messageText = this.userInput().trim();
    if (!messageText || this.isLoading()) {
      return;
    }

    // Add user message to chat
    this.messages.update(m => [...m, { sender: 'user', text: messageText }]);
    this.userInput.set('');
    this.isLoading.set(true);

    // Add loading placeholder for AI response
    this.messages.update(m => [...m, { sender: 'ai', text: '', isLoading: true }]);

    // Construct prompt
    let prompt = messageText;
    const location = this.selectedLocation();
    if (location) {
      prompt += ` (Context: The user is asking about the location at latitude ${location.lat.toFixed(6)}, longitude ${location.lng.toFixed(6)}).`;
    }

    // Get AI response
    const aiResponse = await this.geminiService.generateText(prompt);
    this.isLoading.set(false);

    // Replace loading placeholder with actual response
    this.messages.update(m => {
      const allButLast = m.slice(0, -1);
      return [...allButLast, aiResponse];
    });
  }
  
  private scrollToBottom(): void {
    try {
      setTimeout(() => {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }, 0);
    } catch (err) { }
  }
}
