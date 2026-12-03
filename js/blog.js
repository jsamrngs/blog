import { db } from "./firebase.js";
import {
    collection,
    getDocs,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const contenedorPosts = document.getElementById("posts-container");
const listaSugeridos = document.getElementById("suggested-posts");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");

let todosLosPosts = [];
let paginaActual = 1;
const POSTS_POR_PAGINA = 5;

async function iniciarBlog() {
    try {
        const q = query(
            collection(db, "posts"),
            where("estado", "==", "publicado"),
            orderBy("fecha", "desc")
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            contenedorPosts.innerHTML = `
                <div class="w3-card-4 w3-margin w3-white w3-padding-24 w3-center">
                    <p>// No hay publicaciones disponibles todavía.</p>
                </div>`;
            btnNext.classList.add("w3-disabled");
            return;
        }

        // Guardamos todos los documentos en un arreglo
        todosLosPosts = snapshot.docs.map(doc => doc.data());

        // Renderizamos los sugeridos (los 4 más recientes)
        renderizarSugeridos(todosLosPosts.slice(0, 4));

        // Renderizamos la primera página
        renderizarPagina(paginaActual);

    } catch (error) {
        console.error("Error cargando artículos:", error);
    }
}

function renderizarPagina(pagina) {
    contenedorPosts.innerHTML = "";

    const inicio = (pagina - 1) * POSTS_POR_PAGINA;
    const fin = inicio + POSTS_POR_PAGINA;
    const postsPagina = todosLosPosts.slice(inicio, fin);

    postsPagina.forEach((post) => {
        let fechaTexto = "Reciente";
        if (post.fecha && post.fecha.toDate) {
            fechaTexto = post.fecha.toDate().toLocaleDateString("es-CL");
        }

        const cardHTML = `
            <div class="w3-card-4 w3-margin w3-white">
                <img src="${post.portada || 'images/open-source-intelligence-OSINT.png'}" alt="${post.titulo}" style="width: 120px; padding: 10px;">
                <div class="w3-container">
                    <h3><b>${post.titulo}</b></h3>
                    <h5><span class="w3-tag w3-small">${post.categoria}</span> <span class="w3-opacity">${fechaTexto}</span></h5>
                </div>
                <div class="w3-container">
                    <p>${post.extracto}</p>
                    <p>
                        <a href="post.html?slug=${post.slug}">
                            <button class="w3-button w3-padding-large w3-border"><b>Leer más »</b></button>
                        </a>
                    </p>
                </div>
            </div>
            <hr>
        `;
        contenedorPosts.insertAdjacentHTML("beforeend", cardHTML);
    });

    // Actualizar estado visual de los botones
    const totalPaginas = Math.ceil(todosLosPosts.length / POSTS_POR_PAGINA);

    btnPrev.classList.toggle("w3-disabled", pagina === 1);
    btnNext.classList.toggle("w3-disabled", pagina >= totalPaginas);

    // Subir suavemente al inicio de los posts al cambiar de página
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderizarSugeridos(posts) {
    if (!listaSugeridos) return;
    listaSugeridos.innerHTML = "";
    posts.forEach(post => {
        listaSugeridos.insertAdjacentHTML("beforeend", `
            <li class="w3-padding-16">
                <img src="${post.portada || 'images/open-source-intelligence-OSINT.png'}" class="w3-left w3-margin-right" style="width:50px">
                <span class="w3-large">${post.titulo}</span><br>
                <a href="post.html?slug=${post.slug}"><span>Leer</span></a>
            </li>
        `);
    });
}

// Eventos de botones
btnPrev.addEventListener("click", () => {
    if (paginaActual > 1) {
        paginaActual--;
        renderizarPagina(paginaActual);
    }
});

btnNext.addEventListener("click", () => {
    const totalPaginas = Math.ceil(todosLosPosts.length / POSTS_POR_PAGINA);
    if (paginaActual < totalPaginas) {
        paginaActual++;
        renderizarPagina(paginaActual);
    }
});

iniciarBlog();