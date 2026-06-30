import { initializeApp } from 'firebase/app';

import {
  getAuth,
} from 'firebase/auth';

import {
  getFirestore,
} from 'firebase/firestore';

import {
  getStorage,
} from 'firebase/storage';

/*
  Configuração do Firebase.
*/

const firebaseConfig = {
  apiKey: 'AIzaSyCzAwRW0PE8tQ1bnAPnTa3nhA3kSdKTr18',
  authDomain: 'govflow-f9ed2.firebaseapp.com',
  projectId: 'govflow-f9ed2',
  storageBucket: 'govflow-f9ed2.firebasestorage.app',
  messagingSenderId: '626469575647',
  appId: '1:626469575647:web:600edd46feb09b9e5dc26a',
};

/*
  Inicializa Firebase.
*/

const app = initializeApp(firebaseConfig);

/*
  Serviços utilizados.
*/

export const auth = getAuth(app);

export const db = getFirestore(app);

export const storage = getStorage(app);