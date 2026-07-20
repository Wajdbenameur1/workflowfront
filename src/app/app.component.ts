import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'workflowfront';
  showChatbot = true;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateChatbotVisibility(this.router.url);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateChatbotVisibility(event.urlAfterRedirects);
      });
  }

  private updateChatbotVisibility(url: string): void {
    this.showChatbot = !['/login', '/forgot-password'].includes(url);
  }
}
