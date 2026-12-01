
import { obtenerSesion } from "../servicios/usuarios.js";
import { obtenerAsignaturas, guardarAsignaturas } from "../servicios/asignaturas.js";
import { obtenerExamenes } from "../servicios/examenes.js";
const CAMPOS = ["codigo", "nombre", "descripcion", "creditos"];
class GestionAsignaturas extends HTMLElement {
    connectedCallback() {
        this.actualizarVista();
        window.addEventListener("sesion-actualizada", () => this.actualizarVista());
    }
    actualizarVista() {
        if (!obtenerSesion()) {
            this.innerHTML = "";
            return;
        }
        this.innerHTML = `
            <section class="gestion-asignaturas">
                <div class="contenido-asignaturas">
                    <h2>Gestión de asignaturas</h2>
                    <p>
                        Registra, consulta y administra las asignaturas
                        para organizar los exámenes de Acme School.
                    </p>
                    <div class="tarjeta-asignaturas">
                        <h3>Registrar asignatura</h3>
                        <form id="formulario-asignaturas" autocomplete="off">
                            <label for="codigo-asignatura">Código de la asignatura</label>
                            <input type="text" id="codigo-asignatura" required>
                            <label for="nombre-asignatura">Nombre de la asignatura</label>
                            <input type="text" id="nombre-asignatura" required>
                            <label for="creditos-asignatura">Número de créditos</label>
                            <input type="number" id="creditos-asignatura" min="1" step="1" required>
                            <label for="descripcion-asignatura">Descripción</label>
                            <textarea id="descripcion-asignatura" required></textarea>
                            <button type="submit" id="boton-guardar-asignatura">Guardar asignatura</button>
                            <button type="button" id="boton-cancelar-asignatura" style="display: none;">
                                Cancelar edición
                            </button>
                        </form>
                    </div>
                    <div class="tabla-asignaturas">
                        <h3>Asignaturas registradas</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Nombre</th>
                                    <th>Descripción</th>
                                    <th>Créditos</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody id="lista-asignaturas"></tbody>
                        </table>
                    </div>
                </div>
            </section>
        `;
        this.formulario = this.querySelector("#formulario-asignaturas");
        this.formulario.addEventListener("submit", (evento) => this.guardarAsignatura(evento));
        this.querySelector("#boton-cancelar-asignatura")
            .addEventListener("click", () => this.prepararFormulario());
        this.mostrarAsignaturas();
    }
    campo(dato) {
        return this.querySelector(`#${dato}-asignatura`);
    }
    // Registrar o actualizar una asignatura
    guardarAsignatura(evento) {
        evento.preventDefault();
        const asignatura = {
            codigo: this.campo("codigo").value.trim(),
            nombre: this.campo("nombre").value.trim(),
            descripcion: this.campo("descripcion").value.trim(),
            creditos: Number(this.campo("creditos").value)
        };
        if (!asignatura.codigo || !asignatura.nombre || !asignatura.descripcion ||
            !Number.isInteger(asignatura.creditos) || asignatura.creditos < 1) {
            alert("Completa todos los campos. Los créditos deben ser un número entero mayor que cero.");
            return;
        }
        const editando = this.campo("codigo").disabled;
        const asignaturas = obtenerAsignaturas();
        const indice = asignaturas.findIndex((registrada) => registrada.codigo === asignatura.codigo);
        if (!editando && indice !== -1) {
            alert("Ya existe una asignatura con ese código.");
            return;
        }
        if (indice === -1) {
            asignaturas.push(asignatura);
        } else {
            asignaturas[indice] = asignatura;
        }
        this.guardarCambios(asignaturas);
        this.prepararFormulario();
        alert(`Asignatura ${editando ? "actualizada" : "registrada"} correctamente.`);
    }
    mostrarAsignaturas() {
        const asignaturas = obtenerAsignaturas();
        const lista = this.querySelector("#lista-asignaturas");
        lista.innerHTML = asignaturas.length === 0
            ? `<tr><td colspan="5">No hay asignaturas registradas.</td></tr>`
            : "";
        asignaturas.forEach((asignatura) => {
            const fila = lista.insertRow();
            // textContent evita que los datos del usuario se interpreten como HTML
            CAMPOS.forEach((dato) => {
                fila.insertCell().textContent = asignatura[dato];
            });
            const acciones = fila.insertCell();
            acciones.innerHTML = `
                <button type="button" class="boton-editar-asignatura">Editar</button>
                <button type="button" class="boton-eliminar-asignatura">Eliminar</button>
            `;
            acciones.firstElementChild.addEventListener("click", () => this.prepararFormulario(asignatura));
            acciones.lastElementChild.addEventListener("click", () => this.eliminarAsignatura(asignatura.codigo));
        });
    }
    prepararFormulario(asignatura = null) {
        const editando = asignatura !== null;
        this.formulario.reset();
        if (editando) {
            CAMPOS.forEach((dato) => {
                this.campo(dato).value = asignatura[dato];
            });
        }
        this.campo("codigo").disabled = editando;
        this.querySelector("#boton-guardar-asignatura").textContent =
            editando ? "Actualizar asignatura" : "Guardar asignatura";
        this.querySelector("#boton-cancelar-asignatura").style.display = editando ? "block" : "none";
    }
    eliminarAsignatura(codigo) {
        const tieneExamenes = obtenerExamenes().some((examen) => examen.asignatura === codigo);
        if (tieneExamenes) {
            alert("No se puede eliminar la asignatura porque tiene exámenes asociados.");
            return;
        }
        if (!confirm("¿Deseas eliminar esta asignatura?")) {
            return;
        }
        this.guardarCambios(obtenerAsignaturas().filter((asignatura) => asignatura.codigo !== codigo));
        if (this.campo("codigo").value === codigo) {
            this.prepararFormulario();
        }
        alert("Asignatura eliminada correctamente.");
    }
    guardarCambios(asignaturas) {
        guardarAsignaturas(asignaturas);
        this.mostrarAsignaturas();
        window.dispatchEvent(new Event("asignaturas-actualizadas"));
    }
}
customElements.define("gestion-asignaturas", GestionAsignaturas);
