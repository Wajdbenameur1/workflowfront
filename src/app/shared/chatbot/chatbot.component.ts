import { Component, OnInit, AfterViewChecked, ElementRef, ViewChild } from '@angular/core';
import { ChatbotService } from '../../core/services/chatbot.service';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

const MESSAGES_KEY = 'atj_chat_messages';
const SESSION_KEY  = 'workflow-chat-session';

@Component({
  selector: 'app-chatbot',
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css'
})
export class ChatbotComponent implements OnInit, AfterViewChecked {

  @ViewChild('chatBody') chatBody!: ElementRef;

  messages: ChatMessage[] = [];
  input = '';
  isOpen = false;
  isExpanded = false;
  isLoading = false;
  errorMessage = '';
  sessionId = '';

  constructor(private chatbotService: ChatbotService) {}

  ngOnInit(): void {
    this.sessionId = localStorage.getItem(SESSION_KEY) ?? '';
    // Restaurer les messages sauvegardés
    const saved = sessionStorage.getItem(MESSAGES_KEY);
    if (saved) {
      try { this.messages = JSON.parse(saved); } catch { this.messages = []; }
    }
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      if (this.chatBody) {
        this.chatBody.nativeElement.scrollTop = this.chatBody.nativeElement.scrollHeight;
      }
    } catch {}
  }

  private saveMessages(): void {
    sessionStorage.setItem(MESSAGES_KEY, JSON.stringify(this.messages));
  }

  clearHistory(): void {
    this.messages = [];
    sessionStorage.removeItem(MESSAGES_KEY);
    localStorage.removeItem(SESSION_KEY);
    this.sessionId = '';
    this.startConversation();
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
        localStorage.setItem(SESSION_KEY, response.session_id);
        const botResponse = response.reponse_html ?? response.reponse;
        this.messages = [{ sender: 'bot', text: botResponse }];
        this.saveMessages();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Le chatbot est indisponible pour le moment.';
      }
    });
  }

  sendMessage(): void {
    const message = this.input.trim();
    if (!message || this.isLoading) return;

    this.messages.push({ sender: 'user', text: message });
    this.input = '';
    this.isLoading = true;
    this.errorMessage = '';
    this.saveMessages();

    this.chatbotService.sendMessage(message, this.sessionId).subscribe({
      next: (response) => {
        this.sessionId = response.session_id;
        localStorage.setItem(SESSION_KEY, response.session_id);
        const botResponse = response.reponse_html ?? response.reponse;
        this.messages.push({ sender: 'bot', text: botResponse });
        this.saveMessages();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        const errMsg = 'Je ne peux pas répondre pour le moment.';
        this.messages.push({ sender: 'bot', text: errMsg });
        this.saveMessages();
      }
    });
  }
}
