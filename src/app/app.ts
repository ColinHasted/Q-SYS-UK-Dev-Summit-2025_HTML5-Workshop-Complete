import { Component, inject, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import { QrwcAngularService } from './services/qrwc-angular-service';
import { EquipmentRack } from './equipment-rack/equipment-rack';
import { VentPlateComponent } from './equipment-rack/vent-plate/vent-plate';
import { Core24fComponent } from './core-24f/core-24f';

import { BlankPanelComponent } from './equipment-rack/blank-panel/blank-panel';
import { PinkNoiseComponent } from './pink-noise/pink-noise';

@Component({
  selector: 'app-root',
  imports: [
    EquipmentRack,
    VentPlateComponent,
    Core24fComponent,
    BlankPanelComponent,
    PinkNoiseComponent,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.scss',
})
export class App implements OnInit {
  // Change this to your Core's IP address if different
  // Or use the `host` query parameter in the URL to override it
  readonly coreIpAddress = '192.168.1.220';

  // TODO - 00 ~ Run 'npm install' from the terminal to install the dependancies.
  // TODO - 01 ~ Run 'npm install @q-sys/qrwc' to install the QRWC library.
  // TODO - 02 ~ Run 'ng serve' to launch the application and open it in your default browser.

  readonly qrwcService = inject(QrwcAngularService);

  protected readonly title = signal('Q-SYS QRWC Workshop');

  async ngOnInit(): Promise<void> {

      const entries = this.getQueryParameters();
      const pollVal = entries['poll'];
      const coreIP = String(entries['host'] ?? this.coreIpAddress);

      const pollingInterval =
        typeof pollVal === 'number'
          ? pollVal
          : parseInt(String(pollVal ?? ''), 10) || 200;

      await this.qrwcService.connect(coreIP, pollingInterval).catch((err) => {
        console.error('QRWC connection error:', err);
      });

  }

  /**
   * Get query parameters from the current URL.
   * - Returns a map where keys are lower-cased.
   * - Attempts to coerce numeric and boolean-looking values to the appropriate types.
   */
  getQueryParameters(): Record<string, string | number | boolean> {
    // If window isn't available (SSR), return an empty object.
    if (typeof window === 'undefined' || !window.location) {
      return {};
    }

    const url = new URL(window.location.href);
    const params = url.searchParams;
    const queries: Record<string, string | number | boolean> = {};

    const parseValue = (v: string): string | number | boolean => {
      if (/^-?\d+$/.test(v)) return parseInt(v, 10);
      if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
      if (/^(true|false)$/i.test(v)) return v.toLowerCase() === 'true';
      return v;
    };

    for (const [key, value] of params) {
      queries[key.toLowerCase()] = parseValue(value);
    }

    return queries;
  }
}
