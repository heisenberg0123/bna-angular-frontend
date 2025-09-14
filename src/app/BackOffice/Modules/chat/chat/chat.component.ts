import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('messageContainer')
  private messageContainer!: ElementRef;
  isChatOpen: boolean = false;
  userInput: string = '';
  messages: { text: string, isUser: boolean, timestamp: Date }[] = [];

  constructor(private http: HttpClient) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }

  sendMessage() {
    if (this.userInput.trim()) {
      // Add user message
      this.messages.push({
        text: this.userInput,
        isUser: true,
        timestamp: new Date()
      });

      // Send message to Spring Boot backend
      this.http.post<{ reply: string }>('http://localhost:8091/api/chat', { command: this.userInput })
        .subscribe({
          next: (response) => {
            // Add bot response
            this.messages.push({
              text: response.reply,
              isUser: false,
              timestamp: new Date()
            });
            this.scrollToBottom();
          },
          error: (error) => {
            console.error('Error sending message:', error);
            this.messages.push({
              text: 'Sorry, something went wrong. Please try again.',
              isUser: false,
              timestamp: new Date()
            });
            this.scrollToBottom();
          }
        });

      this.userInput = ''; // Clear input
    }
  }

  private scrollToBottom(): void {
    try {
      this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }
}
