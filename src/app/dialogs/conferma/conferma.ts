import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

export interface ConfermaData {
  titolo: string;
  messaggio: string;
  conferma?: string;   // testo del bottone di conferma (default "Conferma")
}

// dialog generico Sì/No: afterClosed() restituisce true solo se l'utente conferma
@Component({
  selector: 'app-conferma',
  imports: [MatButtonModule, MatDialogModule],
  templateUrl: './conferma.html',
})
export class Conferma {
  readonly data = inject<ConfermaData>(MAT_DIALOG_DATA);
}