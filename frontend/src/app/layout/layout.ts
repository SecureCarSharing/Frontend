import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, ToastModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {}
