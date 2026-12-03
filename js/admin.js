import { auth, db } from "./firebase.js";
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const usuario = document.getElementById("usuario");
const logoutBtn = document.getElementById("logoutBtn");
const postForm = document.getElementById("postForm");
const tituloInput = document.getElementById("titulo");
const slugInput = document.getElementById("slug");
const mensajeEstado = document.getElementById("mensajeEstado");
const listaPosts = document.getElementById("listaPosts");

// 1. Verificar autenticación
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }
    usuario.textContent = `Conectado como: ${user.email}`;
    cargarPostsAdmin();
});

// 2. Cerrar sesión
logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "login.html";
});

// 3. Generar slug automáticamente al escribir el título
tituloInput.addEventListener("input", () => {
    const slugGenerado = tituloInput.value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Quita tildes
        .replace(/[^a-z0-9\s-]/g, "")    // Quita caracteres especiales
        .trim()
        .replace(/\s+/g, "-");           // Reemplaza espacios por guiones
    slugInput.value = slugGenerado;
});

// 4. Guardar nuevo post en Firestore
postForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensajeEstado.textContent = "Guardando en Firestore...";

    const nuevoPost = {
        titulo: tituloInput.value.trim(),
        slug: slugInput.value.trim(),
        categoria: document.getElementById("categoria").value.trim(),
        autor: document.getElementById("autor").value.trim(),
        portada: document.getElementById("portada").value.trim() || "images/open-source-intelligence-OSINT.png",
        estado: document.getElementById("estado").value,
        extracto: document.getElementById("extracto").value.trim(),
        contenido: document.getElementById("contenido").value.trim(),
        fecha: serverTimestamp()
    };

    try {
        await addDoc(collection(db, "posts"), nuevoPost);
        mensajeEstado.textContent = ">> Artículo guardado correctamente.";
        postForm.reset();
        document.getElementById("categoria").value = "OSINT";
        document.getElementById("autor").value = "V";
        cargarPostsAdmin();
    } catch (error) {
        console.error("Error al guardar:", error);
        mensajeEstado.style.color = "#ff4d4d";
        mensajeEstado.textContent = `Error: ${error.message}`;
    }
});

// 5. Listar y eliminar posts existentes
async function cargarPostsAdmin() {
    try {
        const q = query(collection(db, "posts"), orderBy("fecha", "desc"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            listaPosts.innerHTML = "<p style='color:#8b949e'>No hay entradas guardadas todavía.</p>";
            return;
        }

        listaPosts.innerHTML = "";
        snapshot.forEach((documento) => {
            const data = documento.data();
            const item = document.createElement("div");
            item.className = "post-item";
            item.innerHTML = `
                <div>
                    <strong>${data.titulo}</strong>
                    <span class="badge ${data.estado}">${data.estado}</span>
                    <div style="font-size:0.75rem; color:#8b949e;">/${data.slug} | Cat: ${data.categoria}</div>
                </div>
                <button class="btn btn-danger" data-id="${documento.id}">Eliminar</button>
            `;
            listaPosts.appendChild(item);
        });

        // Eventos de eliminación
        document.querySelectorAll(".btn-danger").forEach((btn) => {
            btn.addEventListener("click", async (e) => {
                const id = e.target.getAttribute("data-id");
                if (confirm("¿Seguro que quieres eliminar este post permanentemente?")) {
                    await deleteDoc(doc(db, "posts", id));
                    cargarPostsAdmin();
                }
            });
        });

    } catch (error) {
        console.error("Error al listar:", error);
        listaPosts.innerHTML = `<p style='color:#ff4d4d'>Error cargando posts (revisa permisos de Firestore): ${error.message}</p>`;
    }
}