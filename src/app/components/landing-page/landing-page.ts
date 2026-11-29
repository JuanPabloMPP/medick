import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing-page',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage {
  readonly authService = inject(AuthService);

  selectedSpec = signal('Cardiología Clínica');
  selectedCampus = signal('Campus Principal');
  selectedDate = signal('2025-04-18');

  showFeedback = signal(false);
  feedbackMessage = signal('');

  onSearch(): void {
    this.feedbackMessage.set(
      `Turnos disponibles para ${this.selectedSpec()} en ${this.selectedCampus()}.`
    );
    this.showFeedback.set(true);
  }

  closeFeedback(): void {
    this.showFeedback.set(false);
  }
}
