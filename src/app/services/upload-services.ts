import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { tap } from 'rxjs';
import { ResponseDTO } from '../models/dto';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';
import { ProdottiServices } from './prodotti-services';

@Service()
export class UploadServices {
  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);
  private readonly prodottiServices = inject(ProdottiServices);

  getBaseUrl(): string {
    return this.settings.apiUrl + 'utilities/';
  }

  // il backend salva il file, lo collega al prodotto e in msg restituisce il nome del file.
  // Content-Type non si imposta: con FormData lo mette il browser (multipart/form-data)
  upload(file: File, id: number) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('id', String(id));

    return this.http.post<ResponseDTO>(this.getBaseUrl() + 'admin/upload', formData)
      .pipe(tap(() => this.prodottiServices.list()));   // la tabella mostra subito «Sì» nella colonna Foto
  }

  // come il prof: dal nome del file appena caricato all'indirizzo completo, per l'anteprima
  getUrl(name: string) {
    const params = new HttpParams().set('filename', name);
    return this.http.get<ResponseDTO>(this.getBaseUrl() + 'public/getUrl', { params });
  }
}