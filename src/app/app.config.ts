import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCs_c6SUSm4pxnmCrL_eAOtr7w-1oIgzgI",
  authDomain: "manumanuweb-28404.firebaseapp.com",
  projectId: "manumanuweb-28404",
  storageBucket: "manumanuweb-28404.firebasestorage.app",
  messagingSenderId: "350340472284",
  appId: "1:350340472284:web:1c93f08e31e9f1d940c319",
  measurementId: "G-PXRTM8ZEM5"
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage())
  ]
};