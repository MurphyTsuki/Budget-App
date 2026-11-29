import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  NavigationError,
  provideRouter,
  withComponentInputBinding,
  withHashLocation,
  withInMemoryScrolling,
  withNavigationErrorHandler,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app.routes';

const RELOAD_KEY = 'chunkReload';

/**
 * Une page de l'ancienne version introuvable (le site a été mis à jour pendant que l'appli était ouverte) :
 * on recharge pour prendre la nouvelle version. Une fois par minute au plus, pour ne pas boucler hors ligne.
 */
function reloadOnMissingPage(error: NavigationError): void {
  if (!/dynamically imported module|Importing a module script failed/i.test(String(error.error))) return;
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) < 60000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return;
  }
  location.reload();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // Adresses en #/... : fonctionne sur n'importe quel hébergement statique
      withHashLocation(),
      // Les paramètres d'adresse (:category, :account) arrivent directement dans les input() des pages
      withComponentInputBinding(),
      // Chaque changement de page remonte en haut
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withNavigationErrorHandler(reloadOnMissingPage),
    ),
    // PWA : l'appli s'installe et s'ouvre sans réseau (seulement dans la version compilée)
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
