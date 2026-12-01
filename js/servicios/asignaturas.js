function obtenerAsignaturas() {
    return JSON.parse(localStorage.getItem("asignaturas")) || [];
}

function guardarAsignaturas(asignaturas) {
    localStorage.setItem("asignaturas", JSON.stringify(asignaturas));
}

function buscarAsignatura(codigo) {
    const asignaturas = obtenerAsignaturas();
    return asignaturas.find((asignatura) => {
        return asignatura.codigo === codigo;
    });
}

export {
    obtenerAsignaturas,
    guardarAsignaturas,
    buscarAsignatura
};
