// 2. Tu configuración (La que acabas de copiar)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, push, onValue,update,set  } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

//mostrar o ocultar contrasena
const input = document.getElementById("auth-pass");
const toggle = document.getElementById("toggle-pass");
toggle.addEventListener("click", ()=>{
    if (input.type === "password") {
        input.type = "text";
        toggle.textContent = "ocultar";
    }else {
        input.type = "password";
        toggle.textContent = "mostrar";
    }
});
const firebaseConfig = {
  apiKey: "AIzaSyAUj_8piDqnkVQTjmhASXxKJvQ_cqFSlL4",
  authDomain: "dataonline-3504b.firebaseapp.com",
  databaseURL: "https://dataonline-3504b-default-rtdb.firebaseio.com",
  projectId: "dataonline-3504b",
  storageBucket: "dataonline-3504b.firebasestorage.app",
  messagingSenderId: "753344707254",
  appId: "1:753344707254:web:6beeaadcb856daeddf8417",
  measurementId: "G-2LH9440EM3"
};

// 3. Inicializar servicios
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
// --- 1. FUNCIÓN PARA MOSTRAR DATOS ---
// --- 2. CONTROL DE SESIÓN (ESTADO) ---
function escucharDatos(uid) {
    const familiaRef = ref(db, `usuarios/${uid}/familia`);
    
    onValue(familiaRef, (snapshot) => {
        const data = snapshot.val();
        const display = document.getElementById('datos-guardados');
        
        if (data) {
            display.innerHTML = ""; // Limpiar antes de mostrar
            
            // Recorremos el diccionario (tio, prima, etc)
            Object.keys(data).forEach((parentesco) => {
                const persona = data[parentesco];
                display.innerHTML += `
                    <div style="border-bottom: 1px solid #ccc; margin-bottom: 10px;">
                        <p><strong>Relación:</strong> ${parentesco.toUpperCase()}</p>
                        <p>Nombre: ${persona.nombre} ${persona.apellido}</p>
                        <p>Edad: ${persona.edad}</p>
                    </div>
                `;
            });
        } else {
            display.innerHTML = "<p>No hay familiares registrados.</p>";
        }
    });
}
// Esto detecta automáticamente si el usuario ya está logueado
onAuthStateChanged(auth, (user) => {
    if (user) {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('data-section').classList.remove('hidden');
        escucharDatos(user.uid);
    } else {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('data-section').classList.add('hidden');
    }
});

// --- 3. BOTÓN LOGIN (ENTRAR) ---
document.getElementById('btn-login').addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;
    try {
        await signInWithEmailAndPassword(auth, email, pass);
        alert("¡Bienvenido de nuevo!");
    } catch (error) {
        alert("Error: Correo o contraseña incorrectos");
    }
});

// --- 4. BOTÓN REGISTRO ---
document.getElementById('btn-registro').addEventListener('click', async () => {
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;
    try {
        await createUserWithEmailAndPassword(auth, email, pass);
        alert("Cuenta creada con éxito");
    } catch (error) {
        alert("Error al registrar: " + error.message);
    }
});

// --- 5. CERRAR SESIÓN ---
document.getElementById('btn-logout').addEventListener('click', () => {
    signOut(auth).then(() => {
        // Limpiamos los campos de texto del login
        document.getElementById('auth-email').value = "";
        document.getElementById('auth-pass').value = "";
        
        // También podemos limpiar el div de datos para que no parpadee info vieja al volver
        document.getElementById('datos-guardados').innerHTML = "<p>Cargando datos...</p>";
        
        alert("Sesión cerrada correctamente");
    }).catch((error) => {
        console.error("Error al cerrar sesión:", error);
    });
});

// ... dentro del evento submit de registroForm ...

document.getElementById('registroForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    const tipo = document.getElementById('item-tipo').value.toLowerCase(); // ej: "tio"

    if (user) {
        // Creamos la ruta: usuarios/ID_USUARIO/familia/tio
        const rutaReferencia = ref(db, `usuarios/${user.uid}/familia/${tipo}`);
        
        const nuevosDatos = {
            nombre: document.getElementById('nombre').value,
            apellido: document.getElementById('apellido').value,
            edad: document.getElementById('edad').value
        };

        // Usamos set para que la clave sea el nombre del "tipo" (tio, prima, etc)
        set(rutaReferencia, nuevosDatos)
        .then(() => {
            alert(`Datos de ${tipo} guardados correctamente`);
            document.getElementById('registroForm').reset();
        });
    }
});
