// Конфигурация Firebase
// ВАЖНО: Замените эти значения на ваши реальные данные из Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyCoAzacJxjLvxDfhj3bnUa-n0eIfwsRe0E",
    authDomain: "fudtrackproject.firebaseapp.com",
    projectId: "fudtrackproject",
    storageBucket: "fudtrackproject.firebasestorage.app",
    messagingSenderId: "895133803080",
    appId: "1:895133803080:web:cf09cfaf343a41ffb32e7d",
    measurementId: "G-CRW7L9T0JF"
  
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);

// Инициализация сервисов
const db = firebase.firestore();
const auth = firebase.auth();

