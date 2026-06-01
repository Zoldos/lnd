function cambiarPagina(pagina) {
    document.getElementById("contenido").src = pagina;
}

function cambiarPaginaRandom() {
    var paginas = ["ubuntu", "arch", "bazzite", "batocera", "fedora", "debian"];
    var paginaActual = document.getElementById("contenido").src;
    var paginaRandom = 'html/' + paginas[Math.floor(Math.random() * paginas.length)] + '.html';
    if (paginaRandom === paginaActual) {
        return cambiarPaginaRandom();
    }
    document.getElementById("contenido").src = paginaRandom;
}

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

function cambiarDistro(distribucion) {
    document.getElementById('resultados').innerHTML = '';
    document.getElementById('resultados').style.display = 'none';
    cargarQuiz(distribucion);
}

function cargarQuiz(distribucion) {
    if (!quizzesData[distribucion]) {
        console.error('Distribución no encontrada:', distribucion);
        return;
    }

    var datosDistro = quizzesData[distribucion];
    renderizarQuiz(datosDistro, distribucion);
}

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