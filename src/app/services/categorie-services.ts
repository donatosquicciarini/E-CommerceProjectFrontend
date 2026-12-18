import { inject, Service, signal } from "@angular/core";
import { CategoriesDTO } from "../models/dto";
import { AppSettings } from "../setting/config-model";
import { APP_SETTING } from "../setting/token";
import { HttpClient } from "@angular/common/http";
import { CategoriesReq } from "../models/dto-input";
import { tap } from "rxjs";
import { MatSnackBar } from "@angular/material/snack-bar";

@Service()
export class CategorieServices {
    categorie = signal<CategoriesDTO[]>([]);

    private readonly settings: AppSettings=inject(APP_SETTING);
    private readonly http = inject(HttpClient);
    private readonly snackBar = inject(MatSnackBar);

    getBaseUrl():string{
        return this.settings.apiUrl + 'categories/';
    }

    list(){
        this.http.get<CategoriesDTO[]>(this.getBaseUrl() + 'list')
         .subscribe({
            next: (r) => this.categorie.set(r),
            error: () => this.snackBar.open('Categorie non disponibili', 'Chiudi', { duration: 3000 }),
         });
    }

    create(body: CategoriesReq) {
        return this.http.post(this.getBaseUrl() + 'create', body)
         .pipe(tap(() => this.list()));
    }

    update(body: CategoriesReq) {
        return this.http.patch(this.getBaseUrl() + 'update', body)
         .pipe(tap(() => this.list()));
    }

    delete(id: number) {
        return this.http.delete(this.getBaseUrl() + 'delete/' + id)
         .pipe(tap(() => this.list()));
    }
}