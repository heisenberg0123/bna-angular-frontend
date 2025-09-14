import { CanActivateFn, Router } from '@angular/router';

import { inject } from '@angular/core';
import { AuthService } from './auth-services/auth-service/auth.service';
import { StorageService } from './auth-services/storage-service/storage.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const storageService = inject(StorageService);
  const router = inject(Router);



if (StorageService.isAdminLogin() || StorageService.isCustomerLogin()) {
    return true;
  } else {
    router.navigate(['/signin'], { queryParams: { returnUrl: state.url } });
    return false;
  }


};
