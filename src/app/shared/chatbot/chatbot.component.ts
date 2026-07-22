import { Component, OnInit } from '@angular/core';
import { ChatbotService } from '../../core/services/chatbot.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css'
})
export class ChatbotComponent implements OnInit {
  messages: ChatMessage[] = [];
  input = '';
  isOpen = false;
  isExpanded = false;
  isLoading = false;
  errorMessage = '';
  sessionId = '';

  constructor(private chatbotService: ChatbotService) {}

  ngOnInit(): void {
    this.sessionId = localStorage.getItem('workflow-chat-session') ?? '';
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.messages.length === 0) {
      this.startConversation();
    }
  }

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }

  startConversation(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.chatbotService.startConversation(this.sessionId).subscribe({
      next: (response) => {
        this.sessionId = response.session_id;
        localStorage.setItem('workflow-chat-session', response.session_id);
        const botResponse = response.reponse_html ?? response.reponse;
        this.messages = [{ sender: 'bot', text: botResponse }];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Le chatbot est indisponible pour le moment. Vérifiez que le service chatbot FastAPI est démarré.';
      }
    });
  }

  sendMessage(): void {
    const message = this.input.trim();
    if (!message || this.isLoading) {
      return;
    }

    this.messages.push({ sender: 'user', text: message });
    this.input = '';
    this.isLoading = true;
    this.errorMessage = '';

    this.chatbotService.sendMessage(message, this.sessionId).subscribe({
      next: (response) => {
        this.sessionId = response.session_id;
        localStorage.setItem('workflow-chat-session', response.session_id);
        const botResponse = response.reponse_html ?? response.reponse;
        this.messages.push({ sender: 'bot', text: botResponse });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.messages.push({
          sender: 'bot',
          text: 'Je ne peux pas répondre pour le moment. Vérifiez que le service chatbot FastAPI est bien démarré.'
        });
      }
    });
  }
}
