import { Injectable, signal } from '@angular/core';

export type InputMode = 'choice' | 'type';

const KEY = 'iv.inputMode.v2';

/** Shared Choose / Type setting for all training modes. Default: choice. */
@Injectable({ providedIn: 'root' })
export class InputModeService {
  readonly mode = signal<InputMode>(localStorage.getItem(KEY) === 'type' ? 'type' : 'choice');

  set(mode: InputMode): void {
    this.mode.set(mode);
    localStorage.setItem(KEY, mode);
  }
}
