// Home hero with an optional signed-in greeting and a timer-driven typing effect for the rotating headline.

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { AsyncPipe, NgIf } from '@angular/common';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink, AsyncPipe, NgIf],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent {

  private auth = inject(AuthService);
  private intervalId: any;

  words = ['fast', 'secure', 'reliable'];
  currentWord = this.words[0];

  user$ = this.auth.user$;
  isLoggedIn = this.auth.isLoggedIn();

  private wordIndex = 0;
  private charIndex = 0;
  private deleting = false;

  ngOnInit() {
    this.startTypingEffect();

  }

  startTypingEffect() {

    this.intervalId = setInterval(() => {
      const word = this.words[this.wordIndex];

      if (!this.deleting) {
        this.currentWord = word.substring(0, this.charIndex + 1);
        this.charIndex++;

        if (this.charIndex === word.length) {
          this.deleting = true;
          clearInterval(this.intervalId);
          setTimeout(() => this.startTypingEffect(), 1500);
        }
      } else {
        this.currentWord = word.substring(0, this.charIndex - 1);
        this.charIndex--;

        if (this.charIndex === 0) {
          this.deleting = false;
          this.wordIndex = (this.wordIndex + 1) % this.words.length;
        }
      }
    }, 100);
  }
}