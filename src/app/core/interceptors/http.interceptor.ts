import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';


export const httpInterceptor: HttpInterceptorFn = (req, next)=> {
  const snackbar = inject(MatSnackBar);

  console.log("Checking in interceptor:" + req.url)

  const isEnergycapApi =
  req.url.startsWith(environment.apiBaseUrl) || req.url.startsWith('/api');

  const updatedReq = isEnergycapApi
    ? req.clone({
        setHeaders: {
          'ECI-ApiKey': environment.energyCapApiKey,
          Accept: 'application/json',
        },
      })
    : req;

    console.log("Checking updatedReq" +  JSON.stringify(updatedReq.headers))

  return next(updatedReq).pipe(
    catchError((error: unknown) => {
      const httpError = error as HttpErrorResponse;

      let message = 'Request failed';
      if (httpError.status >= 500) {
        message = 'Server error';
      } else if (httpError.status === 404) {
        message = 'Not found';
      }

      snackbar.open(message, 'Close', { duration: 3000 });

      return throwError(() => httpError);
    })
  );
}
