import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { MapComponent } from './components/map/map.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MapComponent, ChatbotComponent, NgIf],
})
export class AppComponent {
  selectedLocation = signal<{ lat: number; lng: number } | null>(null);
  isChatVisible = signal(true);

  onLocationChanged(location: { lat: number; lng: number }) {
    this.selectedLocation.set(location);
    this.isChatVisible.set(true);
  }

  toggleChat() {
    this.isChatVisible.update(v => !v);
  }
}
