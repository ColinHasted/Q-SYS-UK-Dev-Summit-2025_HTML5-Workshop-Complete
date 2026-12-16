import {
  Component,
  effect,
  HostBinding,
  inject,
  signal,
  untracked,
  ChangeDetectionStrategy
} from '@angular/core';

import { RackScrewComponent } from '../equipment-rack/rack-screw/rack-screw';
import { MixerFaderComponent } from './mixer-fader/mixer-fader';
import { QrwcAngularService } from '../services/qrwc-angular-service';
import type { QrwcControl } from '../services/qrwc-types';
import { IControlState } from '@q-sys/qrwc';

@Component({
  selector: 'app-pink-noise',
  standalone: true,
  imports: [RackScrewComponent, MixerFaderComponent],
  templateUrl: './pink-noise.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./pink-noise.scss'],
})
export class PinkNoiseComponent {
  @HostBinding('attr.data-rack-units') rackUnits = '1';

  // The name of the component in the Q-SYS design to control
  readonly componentName = 'Pink_Noise_Generator';

  // Inject the QRWC service (this gives us access to the Q-SYS connection)
  readonly qrwc = inject(QrwcAngularService);

  // Signals to store the current state (these automatically update the UI when changed)
  readonly Mute = signal(false); // Is the pink noise muted?
  readonly Level = signal(-100); // Current volume level in dB

  // References to the Q-SYS controls (set when component is found)
  private muteControl?: QrwcControl;
  private levelControl?: QrwcControl;

  constructor() {
    // Angular effect: Watch for when the Pink Noise component becomes available
    // This runs when we connect to Q-SYS and the component is discovered
    effect(() => {
      const component = this.qrwc.components()?.[this.componentName];

      console.log('🔄 Pink Noise - Checking for component...');

      if (!component) {
        console.log('⏳ Pink Noise - Component not available yet...');
        return;
      }

      console.log('✅ Pink Noise - Component found! Setting up controls...');

      // Use untracked() for ALL setup work to prevent signal writes from re-triggering the effect
      // This is important because calling .set() on signals can trigger change detection

      // Setup the MUTE control
      this.muteControl = component.controls['mute'];
      if (this.muteControl) {
        const initialMute = this.muteControl.state.Bool ?? false;

        // Set the initial value from Q-SYS
        this.Mute.set(initialMute);
        console.log('🔇 Pink Noise - Mute control initialized:', initialMute);

        // Register event handler for mute updates
        this.muteControl.on('update', (state) => {
          this.Mute.set(state.Bool ?? false);
          console.log('🔇 Pink Noise - Mute updated from Q-SYS:', state.Bool);
        });
      }

      // Setup the LEVEL control
      this.levelControl = component.controls['level'];
      if (this.levelControl) {
        const initialLevel = this.levelControl.state.Value ?? -100;

        // Set the initial value from Q-SYS
        this.Level.set(initialLevel);
        console.log('🎚️ Pink Noise - Level control initialized:', initialLevel, 'dB');

        // Register event handler for level updates
        this.levelControl.on('update', (state) => {
          this.Level.set(state.Value ?? -100);
          console.log('🎚️ Pink Noise - Level updated from Q-SYS:', state.Value, 'dB');
        });
      }
    });
  }

  /**
   * Called when the user moves the level fader
   */
  onLevelChange(value: Event): void {
    const inputElement = value.target as HTMLInputElement;
    const newLevel = inputElement.value;

    // Send the new level to Q-SYS
    this.levelControl?.update(newLevel);
    console.log('🎚️ Pink Noise - Sending level to Q-SYS:', newLevel, 'dB');
  }

  /**
   * Called when the user clicks the mute button
   */
  onMuteToggle(): void {
    const newMuteState = !this.Mute();

    // Send the new mute state to Q-SYS
    this.muteControl?.update(newMuteState);
    console.log('🔇 Pink Noise - Sending mute to Q-SYS:', newMuteState);
  }
}
