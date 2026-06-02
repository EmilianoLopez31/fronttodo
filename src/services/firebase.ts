import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBOoUCcDiF0yyqfKNVAAFamZ88cDfcTaT0",
  authDomain: "todolisttest-ec498.firebaseapp.com",
  projectId: "todolisttest-ec498",
  storageBucket: "todolisttest-ec498.firebasestorage.app",
  messagingSenderId: "479072049045",
  appId: "1:479072049045:web:bef232a6b347a3c89c",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
