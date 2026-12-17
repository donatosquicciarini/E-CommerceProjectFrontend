import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ResponseDTO } from '../models/dto';
import { AppSettings } from '../setting/config-model';
import { APP_SETTING } from '../setting/token';

@Service()
export class ImmaginiServices {
  private readonly settings: AppSettings = inject(APP_SETTING);
  private readonly http = inject(HttpClient);

  // il backend restituisce l'indirizzo completo a partire dal nome del file
  getUrl(filename: string) {
    const params = new HttpParams().set('filename', filename);
    return this.http.get<ResponseDTO>(this.settings.apiUrl + 'utilities/public/getUrl', { params });
  }
}
