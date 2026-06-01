## https://github.com/Zoldos/lnd
## Explicación del código JavaScript (`aitor.js`)

El archivo tiene dos objetivos principales: **navegación entre páginas** y **gestión del quiz**.

---

### Navegación

```js
function cambiarPagina(pagina) {
    document.getElementById("contenido").src = pagina;
}
```

Cambia el `src` del `<iframe>` con id `contenido` para cargar otra página dentro de él.

```js
function cambiarPaginaRandom() {
    var paginas = ["ubuntu", "arch", "bazzite", "batocera", "fedora", "debian"];
    var paginaActual = document.getElementById("contenido").src;
    var paginaRandom = 'html/' + paginas[Math.floor(Math.random() * paginas.length)] + '.html';
    if (paginaRandom === paginaActual) {
        return cambiarPaginaRandom();
    }
    document.getElementById("contenido").src = paginaRandom;
}
```

Elige una página al azar de la lista, evitando repetir la actual mediante **recursión** (la función se llama a sí misma si repite página).
La lista no contiene `html/` ni `.html` para no repetirlos, y se le añaden al escoger una aleatoria.

---

### Carga del quiz

```js
var quizzesData = {};

function inicializarQuiz() {
    fetch('../js/quizzes.json')
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            quizzesData = data;
            if (document.getElementById('distribuciones')) {
                cargarQuiz('ubuntu');
            }
        })
        .catch(function(error) {
            console.error('Error al cargar quizzes.json:', error);
            document.getElementById('resultados').innerHTML = '<strong class="error">Error al cargar los datos del quiz.</strong>';
        });
}
```

Se ejecuta con el `onload` del `<body>`.
Hace una petición al archivo `quizzes.json` y almacena su contenido en la variable global `quizzesData`.
Usa `cargarQuiz()` y pone Ubuntu por defecto.
Por último, usa `.then` y `.catch` para recibir y manejar los datos y posibles errores.

---

### Cambio de distribución

```js
function cambiarDistro(distribucion) {
    document.getElementById('resultados').innerHTML = '';
    document.getElementById('resultados').style.display = 'none';
    cargarQuiz(distribucion);
}
```

Cuando el usuario cambia el `<select>`, limpia los resultados anteriores y carga el nuevo quiz.
El `<select>` lo llama con `onchange="cambiarDistro(this.value)"`.

---
### Carga de la distribución
```js
function cargarQuiz(distribucion) {
    if (!quizzesData[distribucion]) {
        console.error('Distribución no encontrada:', distribucion);
        return;
    }

    var datosDistro = quizzesData[distribucion];
    renderizarQuiz(datosDistro, distribucion);
}
```

Pasa los datos del quiz de la distribución a la función `renderizarQuiz()`.
Si la distribución no existe, muestra un error por consola.

---
### Renderizado del quiz

```js
function renderizarQuiz(datosDistro, distribucion) {
    var html = '<form id="quizForm">';
    
    for (var i = 0; i < datosDistro.preguntas.length; i++) {
        var pregunta = datosDistro.preguntas[i];
        var numeroP = i + 1;
        
        html += '<div class="pregunta">';
        html += '<h2>' + numeroP + '. ' + pregunta.pregunta + '</h2>';
        
        for (var j = 0; j < pregunta.opciones.length; j++) {
            var opcion = pregunta.opciones[j];
            var id = 'q' + numeroP + '_' + j;
            html += '<label>';
            html += '<input type="radio" name="q' + numeroP + '" value="' + opcion + '" id="' + id + '">';
            html += ' ' + opcion;
            html += '</label><br>';
        }
        
        html += '</div>';
    }
    
    html += '<button type="button" id="verificar" onclick="verificarQuiz()">Verificar respuestas</button>';
    html += '</form>';
    
    document.getElementById('quizForm').innerHTML = html;
}
```

Construye el formulario dinámicamente concatenando HTML en un string usando `+=`.
Cada opción se convierte en un `<input type="radio">` con nombre `q1`, `q2`, etc.

---

### Verificación de respuestas

```js
function verificarQuiz() {
    var distribuciones = Object.keys(quizzesData);
    var distribucionActual = document.getElementById('distribuciones').value;
    var datosDistro = quizzesData[distribucionActual];

    var puntos = 0;
    var total = datosDistro.preguntas.length;
    var detalles = [];

    for (var i = 0; i < datosDistro.preguntas.length; i++) {
        var numeroP = i + 1;
        var respuestaCorrecta = datosDistro.preguntas[i].respuesta_correcta;
        var seleccionada = document.querySelector('input[name="q' + numeroP + '"]:checked');

        if (!seleccionada) {
            detalles.push('Debes responder la pregunta ' + numeroP + '.');
            continue;
        }

        if (seleccionada.value === respuestaCorrecta) {
            puntos += 1;
            detalles.push('Pregunta ' + numeroP + ': correcta.');
        } else {
            detalles.push('Pregunta ' + numeroP + ': incorrecta. La respuesta correcta es "' + respuestaCorrecta + '".');
        }
    }

    var resultados = document.getElementById('resultados');
    resultados.classList.remove('error');
    resultados.style.display = 'block';

    if (detalles.some(function (linea) { return linea.startsWith('Debes'); })) {
        resultados.classList.add('error');
        resultados.innerHTML = '<strong>Completa todas las preguntas antes de verificar.</strong>';
        return;
    }

    resultados.innerHTML = '<h2>Resultado: ' + puntos + ' / ' + total + '</h2><p>' + detalles.join('<br>') + '</p>';
}
```

Recorre cada pregunta, busca el radio marcado con `querySelector`, y lo compara con `respuesta_correcta` del JSON.
Al final muestra el resultado, o un error si hay preguntas sin contestar (usando `.some()` para detectarlo).

---

### Flujo completo resumido

```
onload → inicializarQuiz() → fetch(quizzes.json) → cargarQuiz('ubuntu') → renderizarQuiz()
                                                                                    ↓
                                                              [usuario selecciona respuestas]
                                                                                    ↓
                                                                         verificarQuiz()
```