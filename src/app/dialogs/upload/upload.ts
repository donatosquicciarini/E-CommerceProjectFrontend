import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductsDTO } from '../../models/dto';
import { ImmaginiServices } from '../../services/immagini-services';
import { UploadServices } from '../../services/upload-services';

// stesso limite del backend (spring.servlet.multipart.max-file-size)
const MAX_SIZE = 5 * 1024 * 1024;

@Component({
  selector: 'app-upload',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class Upload implements OnInit {
  private readonly data = inject<{ prodotto: ProductsDTO }>(MAT_DIALOG_DATA);
  private readonly uploadServices = inject(UploadServices);
  private readonly immaginiServices = inject(ImmaginiServices);
  private readonly snackBar = inject(MatSnackBar);

  prodotto = signal<ProductsDTO | null>(null);
  imageUrl = signal<string | null>(null);   // anteprima: foto attuale o appena caricata
  fileName = signal('');
  msg = signal('');
  invio = signal(false);                    // true durante il caricamento: evita doppi invii

  constructor() {
    if (this.data) {
      this.prodotto.set(this.data.prodotto);
    }
  }

  ngOnInit(): void {
    const nome = this.prodotto().imageUrl;
    if (nome) this.mostraImmagine(nome);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';   // così si può scegliere di nuovo lo stesso file dopo un errore
    if (!file) return;

    this.msg.set('');
    this.fileName.set(file.name);

    // controlli anche qui: il messaggio arriva subito, senza inviare file sbagliati
    if (!file.type.startsWith('image/')) {
      this.msg.set('Il file non è un\'immagine');
      return;
    }
    if (file.size > MAX_SIZE) {
      this.msg.set('Immagine troppo grande (max 5 MB)');
      return;
    }

    this.onUpload(file);
  }

  onUpload(file: File) {
    this.invio.set(true);
    this.uploadServices.upload(file, this.prodotto().id).subscribe({
      next: (r) => {
        this.invio.set(false);
        this.mostraImmagine(r.msg);   // r.msg = nome del file salvato
        this.snackBar.open('Foto caricata', 'Chiudi', { duration: 3000 });
      },
      error: (err: HttpErrorResponse) => {
        this.invio.set(false);
        this.msg.set(err.status === 0 ? 'Backend non raggiungibile' : err.error?.msg ?? 'Caricamento non riuscito');
      }
    });
  }

  // dal nome del file all'indirizzo completo, come nella home
  private mostraImmagine(nome: string) {
    if (nome.startsWith('http')) {
      this.imageUrl.set(nome);
      return;
    }
    this.immaginiServices.getUrl(nome).subscribe({
      next: (r) => this.imageUrl.set(r.msg)
    });
  }
}