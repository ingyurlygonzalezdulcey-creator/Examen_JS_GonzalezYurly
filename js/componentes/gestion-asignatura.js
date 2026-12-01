// Componente para gestionar usuarios
import {
    obtenerAsignaturas,
    guardarAsignaturas
} from "../servicios/asignaturas;"
class GestionAsignaturas extends HTMLElement {
    connectedCallback() {
        this.actualizarVista();
        window.addEventListener("sesion-actualizada", () => {
            this.actualizarVista();
        });
    }
    actualizarVista() {
        const sesion = obtenerSesion();
        if (!sesion) {
            this.innerHTML = "";
            return;
        }
        this.innerHTML = `
            <section class="gestion-asignaturas">
                <div class="contenido-asignaturas">
                    <h2>Gestión de asignaturas</h2>
                    <p>
                        Registra, consulta y administra las asignaturas
                        de la plataforma Acme School.
                    </p>
                    <div class="tarjeta-usuarios">
                        <h3>Registrar usuario</h3>
                        <form id="formulario-usuarios" autocomplete="off">
                            <label for="identificacion">Identificación</label>
                            <input type="text" id="identificacion" required>
                            <label for="nombre">Nombre completo</label>
                            <input type="text" id="nombre" required>
                            <label for="correo-usuario">Correo electrónico</label>
                            <input type="email" id="correo-usuario" required>
                            <label for="telefono">Teléfono</label>
                            <input type="tel" id="telefono" required>
                            <label for="rol">Rol</label>
                            <select id="rol" required>
                                <option value="">Selecciona un rol</option>
                                <option value="Administrativo">Administrativo</option>
                                <option value="Docente">Docente</option>
                            </select>
                            <label for="contrasena-usuario">Contraseña</label>
                            <input type="password" id="contrasena-usuario" required>
                            <button type="submit" id="boton-guardar-usuario">
                                 Guardar usuario
                            </button>
                            <button type="button" id="boton-cancelar-edicion" style="display: none;">
                                Cancelar edición
                            </button>
                        </form>
                    </div>
                    <div class="tabla-usuarios">
                        <h3>Usuarios registrados</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Codigo</th>
                                    <th>Nombre</th>
                                    <th>Descripcion</th>
                                    <th>Numero de Creditos</th>
                                    </tr>
                            </thead>
                            <tbody id="lista-usuarios"></tbody>
                        </table>
                    </div>
                </div>
            </section>
        `;
        const formulario = this.querySelector("#formulario-usuarios");
        formulario.addEventListener("submit", (evento) => {
            this.registrarUsuario(evento);
        });
        this.mostrarUsuarios();
        // Activar el botón para cancelar la edición
        const botonCancelar = this.querySelector("#boton-cancelar-edicion");
        botonCancelar.addEventListener("click", () => {
            this.querySelector("#formulario-usuarios").reset();
            this.querySelector("#identificacion").disabled = false;
            this.querySelector("#boton-guardar-usuario").textContent = "Guardar usuario";
            botonCancelar.style.display = "none";
        });
    }
    // Función para registrar o actualizar usuarios
    registrarUsuario(evento) {
        evento.preventDefault();
        const identificacion = this.querySelector("#identificacion").value;
        // Comprobar si estamos editando un usuario
        if (this.querySelector("#identificacion").disabled) {
            this.actualizarUsuario(identificacion);
            return;
        }
        const nombre = this.querySelector("#nombre").value;
        const correo = this.querySelector("#correo-usuario").value;
        const telefono = this.querySelector("#telefono").value;
        const rol = this.querySelector("#rol").value;
        const contrasena = this.querySelector("#contrasena-usuario").value;
        let usuarios = obtenerUsuarios();
        const usuarioExiste = usuarios.find((usuario) => {
            return usuario.identificacion === identificacion ||
                usuario.correo === correo;
        });
        if (usuarioExiste) {
            alert("Ya existe un usuario con esa identificación o correo.");
        } else {
            const nuevoUsuario = {
                identificacion: identificacion,
                nombre: nombre,
                correo: correo,
                telefono: telefono,
                rol: rol,
                contrasena: contrasena
            };
            usuarios.push(nuevoUsuario);
            guardarUsuarios(usuarios);
            this.mostrarUsuarios();
            alert("Usuario registrado correctamente.");
            this.querySelector("#formulario-usuarios").reset();
        }
    }
    // Función para cargar los datos del usuario que se va a editar
    editarUsuario(identificacion) {
        const usuarios = obtenerUsuarios();
        const usuarioEncontrado = usuarios.find((usuario) => {
            return usuario.identificacion === identificacion;
        });
        if (usuarioEncontrado) {
            this.querySelector("#identificacion").value = usuarioEncontrado.identificacion;
            this.querySelector("#nombre").value = usuarioEncontrado.nombre;
            this.querySelector("#correo-usuario").value = usuarioEncontrado.correo;
            this.querySelector("#telefono").value = usuarioEncontrado.telefono;
            this.querySelector("#rol").value = usuarioEncontrado.rol;
            this.querySelector("#contrasena-usuario").value = usuarioEncontrado.contrasena;
            this.querySelector("#identificacion").disabled = true;
            this.querySelector("#boton-guardar-usuario").textContent = "Actualizar usuario";
            this.querySelector("#boton-cancelar-edicion").style.display = "block";
        }
    }
    // Función para actualizar los datos de un usuario
    actualizarUsuario(identificacion) {
        let usuarios = obtenerUsuarios();
        const nombre = this.querySelector("#nombre").value;
        const correo = this.querySelector("#correo-usuario").value;
        const telefono = this.querySelector("#telefono").value;
        const rol = this.querySelector("#rol").value;
        const contrasena = this.querySelector("#contrasena-usuario").value;
        // Verificar que el correo no pertenezca a otro usuario
        const correoExiste = usuarios.find((usuario) => {
            return usuario.correo === correo &&
                usuario.identificacion !== identificacion;
        });
        if (correoExiste) {
            alert("El correo ya está registrado por otro usuario.");
            return;
        }
        usuarios = usuarios.map((usuario) => {
            if (usuario.identificacion === identificacion) {
                return {
                    identificacion: identificacion,
                    nombre: nombre,
                    correo: correo,
                    telefono: telefono,
                    rol: rol,
                    contrasena: contrasena
                };
            }
            return usuario;
        });
        guardarUsuarios(usuarios);
        alert("Usuario actualizado correctamente.");
        this.querySelector("#formulario-usuarios").reset();
        this.querySelector("#identificacion").disabled = false;
        this.querySelector("#boton-guardar-usuario").textContent = "Guardar usuario";
        this.querySelector("#boton-cancelar-edicion").style.display = "none";
        this.mostrarUsuarios();
    }
    // Función para mostrar los usuarios registrados
    mostrarUsuarios() {
        const usuarios = obtenerUsuarios();
        const lista = this.querySelector("#lista-usuarios");
        lista.innerHTML = "";
        usuarios.forEach((usuario) => {
            lista.innerHTML += `
            <tr>
                <td>${usuario.codigo}</td>
                <td>${usuario.nombre}</td>
                <td>${usuario.descripcion}</td>
                <td>${usuario.creditos}</td>
          
                <td>
                    <button
                        type="button"
                        class="boton-editar"
                        data-identificacion="${asignaturas.codigo}">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="boton-eliminar"
                        data-identificacion="${usuario.identificacion}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
        });
        // Activar los botones para editar usuarios
        const botonesEditar = this.querySelectorAll(".boton-editar");
        botonesEditar.forEach((boton) => {
            boton.addEventListener("click", () => {
                const identificacion = boton.getAttribute("data-identificacion");
                this.editarUsuario(identificacion);
            });
        });
        // Activar los botones para eliminar usuarios
        const botonesEliminar = this.querySelectorAll(".boton-eliminar");
        botonesEliminar.forEach((boton) => {
            boton.addEventListener("click", () => {
                const identificacion = boton.getAttribute("data-identificacion");
                this.eliminarUsuario(identificacion);
            });
        });
    }
} 
customElements.define("gestion-asignaturas", GestionAsignaturas);