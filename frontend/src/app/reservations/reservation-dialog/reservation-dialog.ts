import { Component, input, model } from '@angular/core';
import { DialogModule } from 'primeng/dialog';

import { Vehicle } from '../../vehicles/vehicle.model';

@Component({
  selector: 'app-reservation-dialog',
  imports: [DialogModule],
  templateUrl: './reservation-dialog.html',
})
export class ReservationDialog {
  readonly vehicle = input<Vehicle | null>(null);
  readonly visible = model(false);
}
