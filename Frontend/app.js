// ============================================
// SELECCIONAR ELEMENTOS DEL HTML
// ============================================
const miFormulario = document.querySelector('form');
const inputNombre = document.querySelector('#nombre');
const idUsuario = document.querySelector('#identificador');
const inputDocumento = document.querySelector('#documento');
const contenedorLista = document.querySelector('#listado');

// Variable para guardar qué usuario está siendo editado
let usuarioEditando;


// ============================================
// FUNCIONES DE LA API (CONECTAR CON SERVIDOR)
// ============================================

// Crear un usuario nuevo
const registrarPersona = async (nombre, documento) => {
  const peticion = await fetch('http://localhost:3000/users', {
    method: "POST",
    headers: {
      'Content-type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      nombre,
      documento
    })
  });
  const resultado = await peticion.json();
  return resultado;
};

// Traer TODOS los usuarios de la base de datos
const obtenerRegistros = async () => {
  const peticion = await fetch('http://localhost:3000/users');
  const resultado = await peticion.json();
  return resultado;
};

// Buscar un usuario específico por ID
const obtenerUsuarioPorId = async (id) => {
  const peticion = await fetch(`http://localhost:3000/users/${id}`);
  const resultado = await peticion.json();
  return resultado;
};

// Actualizar (modificar) un usuario existente
const guardarCambios = async (id, nombre, documento) => {
  const peticion = await fetch(`http://localhost:3000/users/${id}`, {
    method: "PATCH",
    headers: {
      'Content-type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify({
      nombre,
      documento
    })
  });
  const resultado = await peticion.json();
  return resultado;
};

// Eliminar un usuario
const borrarRegistro = async (id) => {
  const peticion = await fetch(`http://localhost:3000/users/${id}`, {
    method: 'DELETE',
  });
  return peticion.ok;
};


// ============================================
// FUNCIONES PARA MOSTRAR EN LA PANTALLA
// ============================================

// Crear tarjeta de usuario (reutilizable)
const construirItemUsuario = (datosRegistro) => {
  const contenedor = document.createElement('div');
  const elementoNombre = document.createElement('p');
  const elementoDocumento = document.createElement('p');
  const btnEditar = document.createElement("button");
  const btnEliminar = document.createElement("button");

  // Poner el contenido
  elementoNombre.textContent = datosRegistro.nombre;
  elementoDocumento.textContent = datosRegistro.documento;
  btnEditar.textContent = "Editar";
  btnEliminar.textContent = "Eliminar";

  // Agregar las clases para el CSS
  elementoNombre.classList.add('nombre');
  elementoDocumento.classList.add('documento');
  btnEditar.classList.add('editar');
  btnEliminar.classList.add('eliminar');

  // Guardar el ID del usuario
  contenedor.setAttribute("data-id", datosRegistro.id);

  // Agregar todo a la tarjeta
  contenedor.append(elementoNombre, elementoDocumento, btnEditar, btnEliminar);

  return contenedor;
};

// Mostrar todos los usuarios en la lista
const visualizarRegistros = (registros) => {
  registros.forEach(datosRegistro => {
    const fila = construirItemUsuario(datosRegistro);
    contenedorLista.append(fila);
  });
};

// Agregar un usuario nuevo a la lista
const agregarRegistroALista = (datosRegistro) => {
  const fila = construirItemUsuario(datosRegistro);
  contenedorLista.append(fila);
};

// Llenar el formulario con los datos del usuario para editar
const cargarDatosFormulario = (datosRegistro) => {
  inputNombre.value = datosRegistro.nombre;
  inputDocumento.value = datosRegistro.documento;
  idUsuario.value = datosRegistro.id;
};


// ============================================
// EVENTOS (LO QUE PASA CUANDO EL USUARIO HACE CLIC)
// ============================================

// Cuando carga la página: traer los usuarios y mostrarlos
document.addEventListener('DOMContentLoaded', async () => {
  const lista = await obtenerRegistros();
  visualizarRegistros(lista);
});

// Cuando hace clic en Editar o Eliminar
document.addEventListener('click', async (e) => {
  // Si hace clic en el botón Eliminar
  if (e.target.classList.contains('eliminar')) {
    const itemSeleccionado = e.target.closest('div');
    usuarioEditando = itemSeleccionado;
    
    const confirmacion = confirm("¿Estás seguro de eliminar el registro?");
    if (confirmacion) {
      await borrarRegistro(itemSeleccionado.dataset.id);
      usuarioEditando.remove();
    }
  }

  // Si hace clic en el botón Editar
  if (e.target.classList.contains('editar')) {
    const itemSeleccionado = e.target.closest('div');
    usuarioEditando = itemSeleccionado;
    const datosRegistro = await obtenerUsuarioPorId(itemSeleccionado.dataset.id);
    cargarDatosFormulario(datosRegistro);
  }
});

// Cuando envía el formulario (Crear o Actualizar)
miFormulario.addEventListener('submit', async (e) => {
  e.preventDefault();
  let resultadoOperacion;

  // Validar que el nombre no esté vacío
  if (inputNombre.value.trim() === '') {
    alert("El nombre no puede estar vacío");
    inputNombre.focus();
    return;
  }

  // Validar que el documento no esté vacío
  if (inputDocumento.value.trim() === '') {
    alert("El documento no puede estar vacío");
    inputDocumento.focus();
    return;
  }

  // Si hay un ID, es una actualización
  if (idUsuario.value) {
    resultadoOperacion = await guardarCambios(idUsuario.value, inputNombre.value, inputDocumento.value);
    
    // Actualizar los datos en la tarjeta
    const nombreActualizado = usuarioEditando.querySelector('.nombre');
    const documentoActualizado = usuarioEditando.querySelector('.documento');
    nombreActualizado.textContent = resultadoOperacion.nombre;
    documentoActualizado.textContent = resultadoOperacion.documento;
  } else {
    // Si no hay ID, es un usuario nuevo
    resultadoOperacion = await registrarPersona(inputNombre.value, inputDocumento.value);
    agregarRegistroALista(resultadoOperacion);
  }

  // Vaciar el formulario
  if (resultadoOperacion.nombre !== "") {
    miFormulario.reset();
    idUsuario.value = "";
  }
});