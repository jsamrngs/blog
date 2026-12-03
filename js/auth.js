import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
}
from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const loginBtn = document.getElementById("loginBtn");

const errorBox = document.getElementById("error");

loginBtn.addEventListener("click", async () => {

    const email = document
        .getElementById("email")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value;

    if(!email || !password){

        errorBox.textContent =
        "Complete todos los campos";

        return;
    }

    try{

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        window.location.href =
        "admin.html";

    }

    catch(error){

        console.error(error);

        errorBox.textContent =
        "Correo o contraseña incorrectos";
    }

});

onAuthStateChanged(auth, (user)=>{

    if(user){

        window.location.href =
        "admin.html";

    }

});