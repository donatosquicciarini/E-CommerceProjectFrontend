import { Service, signal } from '@angular/core';
import { MeDTO } from '../models/dto';

@Service()
export class AuthServices {

  grant = signal({
    token: null as string | null,
    isAdmin: false,
    isLogged: false,
    userId: null as number | null,
    username: null as string | null,
    cartSize: 0
  });

  setToken(token: string) {
    this.grant.update(grant => ({ ...grant, token: token }));
  }

  setAutentificated(user: MeDTO) {
    this.grant.update(grant => ({
      ...grant,     // copia tutte le proprietà di grant
      isLogged: true,
      isAdmin: user.role === 'ADMIN',
      userId: user.id,
      username: user.username,
      cartSize: user.cartSize
    }));
  }

  setCartSize(cartSize: number) {
    this.grant.update(grant => ({ ...grant, cartSize: cartSize }));
  }

  resetAll() {
    this.grant.set({
      token: null,
      isAdmin: false,
      isLogged: false,
      userId: null,
      username: null,
      cartSize: 0
    });
  }
}