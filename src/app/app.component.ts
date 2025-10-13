import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonModule, NgIf } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, NgIf],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'my-material-app';
  isLanding = false;
  private sub: Subscription | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // set initial state
    this.isLanding = this.router.url === '/' || this.router.url === '';
    this.sub = this.router.events.subscribe(ev => {
      if (ev instanceof NavigationEnd) {
        this.isLanding = ev.urlAfterRedirects === '/' || ev.urlAfterRedirects === '';
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.sub = null;
  }
}
