// Configuración de las áreas de impresión para cada vista
const PRINT_AREAS = {
    front: {
        // Área del canvas sobre la imagen de la camiseta frontal
        canvas: { left: 150, top: 120, width: 300, height: 400 },
        positions: [
            {
                id: 'left-chest',
                name: 'Pecho Izquierdo',
                icon: '🎯',
                desc: '10×10 cm',
                x: 380, y: 190, width: 100, height: 100,
                standard: { w: '10cm', h: '10cm' }
            },
            {
                id: 'center-chest',
                name: 'Pecho Central',
                icon: '👕',
                desc: '25×20 cm',
                x: 300, y: 260, width: 200, height: 160,
                standard: { w: '25cm', h: '20cm' }
            },
            {
                id: 'full-front',
                name: 'Frente Completo',
                icon: '🔲',
                desc: '30×40 cm',
                x: 300, y: 320, width: 300, height: 400,
                standard: { w: '30cm', h: '40cm' }
            }
        ]
    },
    back: {
        // Área del canvas sobre la imagen de la camiseta trasera
        canvas: { left: 150, top: 100, width: 300, height: 450 },
        positions: [
            {
                id: 'full-back',
                name: 'Espalda Completa',
                icon: '↩️',
                desc: '30×40 cm',
                x: 300, y: 325, width: 300, height: 400,
                standard: { w: '30cm', h: '40cm' }
            },
            {
                id: 'upper-back',
                name: 'Espalda Superior',
                icon: '⬆️',
                desc: '25×15 cm',
                x: 300, y: 200, width: 250, height: 150,
                standard: { w: '25cm', h: '15cm' }
            }
        ]
    }
};

// Estado
let canvas;
let currentView = 'front';
let showGuides = false;

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    setView('front');
    renderPositionButtons();
    setupKeyboardShortcuts();
});

function initCanvas() {
    const area = PRINT_AREAS[currentView].canvas;

    // Configurar el div contenedor del canvas
    const drawingArea = document.getElementById('drawing-area');
    drawingArea.style.left = area.left + 'px';
    drawingArea.style.top = area.top + 'px';
    drawingArea.style.width = area.width + 'px';
    drawingArea.style.height = area.height + 'px';

    // Crear canvas de Fabric.js
    canvas = new fabric.Canvas('fabric-canvas', {
        width: area.width,
        height: area.height,
        backgroundColor: 'transparent',
        preserveObjectStacking: true,
        selection: true
    });

    // Configurar controles de objetos
    fabric.Object.prototype.set({
        transparentCorners: false,
        cornerColor: '#3b82f6',
        cornerStrokeColor: '#fff',
        borderColor: '#3b82f6',
        cornerSize: 10,
        padding: 5,
        cornerStyle: 'circle',
        borderDashArray: [5, 5],
        borderScaleFactor: 1.5
    });

    // Eventos del canvas
    canvas.on('object:modified', function () {
        document.getElementById('drawing-area').classList.add('has-content');
    });

    canvas.on('selection:created', function () {
        document.getElementById('drawing-area').classList.add('has-content');
    });

    canvas.on('selection:cleared', function () {
        if (canvas.getObjects().length === 0) {
            document.getElementById('drawing-area').classList.remove('has-content');
        }
    });
}

function setView(view) {
    currentView = view;

    // Actualizar botones
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active', 'border-blue-500', 'bg-blue-50', 'text-blue-700');
        btn.classList.add('border-gray-200', 'text-gray-600');
    });

    const activeBtn = document.getElementById(`btn-${view}`);
    activeBtn.classList.remove('border-gray-200', 'text-gray-600');
    activeBtn.classList.add('active', 'border-blue-500', 'bg-blue-50', 'text-blue-700');

    // Actualizar etiqueta
    document.getElementById('view-label').textContent = view === 'front' ? 'FRENTE' : 'ESPALDA';

    // Cambiar imagen de la camiseta
    const shirtImg = document.getElementById('tshirt-image');

    // URLs de imágenes de camisetas (reemplazar con tus propias imágenes)
    const shirtImages = {
        front: 'Frontal.png', //https://ourcodeworld.com/public-media/gallery/gallery-5d5afd3f1c7d6.png
        back: 'Back.png' // Necesitarás una imagen de camiseta trasera
    };

    // Animación de flip
    const container = document.getElementById('tshirt-container');
    container.classList.add('flip-animation');

    setTimeout(() => {
        shirtImg.src = shirtImages[view];

        // Reconfigurar canvas para la nueva vista
        const area = PRINT_AREAS[view].canvas;
        const drawingArea = document.getElementById('drawing-area');
        drawingArea.style.left = area.left + 'px';
        drawingArea.style.top = area.top + 'px';
        drawingArea.style.width = area.width + 'px';
        drawingArea.style.height = area.height + 'px';

        canvas.setWidth(area.width);
        canvas.setHeight(area.height);
        canvas.clear();

        renderPositionButtons();
        updateGuides();
    }, 300);

    setTimeout(() => {
        container.classList.remove('flip-animation');
    }, 600);
}

function renderPositionButtons() {
    const container = document.getElementById('position-list');
    const positions = PRINT_AREAS[currentView].positions;

    container.innerHTML = positions.map(pos => `
        <button onclick="applyPosition('${pos.id}')" 
                class="position-btn w-full p-3 rounded-lg bg-gray-50 text-left flex items-center group"
                data-position="${pos.id}">
            <div class="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center mr-3 text-lg">
                ${pos.icon}
            </div>
            <div class="flex-1">
                <div class="flex items-center justify-between">
                    <p class="font-semibold text-gray-900 text-sm">${pos.name}</p>
                    <span class="text-[10px] font-mono text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded">${pos.standard.w}×${pos.standard.h}</span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">${pos.desc}</p>
            </div>
        </button>
    `).join('');
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        alert('Por favor sube un archivo de imagen válido');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        fabric.Image.fromURL(e.target.result, function (img) {
            // Calcular escala inicial para que quepa bien
            const maxWidth = canvas.width * 0.8;
            const maxHeight = canvas.height * 0.8;

            let scale = 1;
            if (img.width > maxWidth || img.height > maxHeight) {
                scale = Math.min(maxWidth / img.width, maxHeight / img.height);
            }

            img.set({
                left: canvas.width / 2,
                top: canvas.height / 2,
                originX: 'center',
                originY: 'center',
                scaleX: scale,
                scaleY: scale,
                cornerStyle: 'circle',
                transparentCorners: false,
                cornerColor: '#3b82f6',
                cornerStrokeColor: '#ffffff',
                borderColor: '#3b82f6',
                cornerSize: 12,
                padding: 10
            });

            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.renderAll();

            document.getElementById('drawing-area').classList.add('has-content');
        });
    };
    reader.readAsDataURL(file);

    event.target.value = '';
}

function applyPosition(positionId) {
    const position = PRINT_AREAS[currentView].positions.find(p => p.id === positionId);
    if (!position) return;

    const activeObject = canvas.getActiveObject();
    if (!activeObject) {
        alert('Primero selecciona o sube una imagen');
        return;
    }

    // Animar a la posición
    activeObject.animate({
        left: position.x - PRINT_AREAS[currentView].canvas.left,
        top: position.y - PRINT_AREAS[currentView].canvas.top,
        scaleX: position.width / activeObject.width,
        scaleY: position.height / activeObject.height
    }, {
        duration: 400,
        onChange: canvas.renderAll.bind(canvas),
        easing: fabric.util.ease.easeOutCubic
    });

    // Actualizar UI
    document.querySelectorAll('.position-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.position === positionId);
    });
}

function setShirtColor(color) {
    document.getElementById('tshirt-container').style.backgroundColor = color;

    // Actualizar botones
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick').includes(`'${color}'`)) {
            btn.classList.add('active');
        }
    });
}

function deleteSelected() {
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
        canvas.remove(activeObject);
        canvas.renderAll();

        if (canvas.getObjects().length === 0) {
            document.getElementById('drawing-area').classList.remove('has-content');
        }
    }
}

function toggleGuides() {
    showGuides = !showGuides;
    updateGuides();
}

function updateGuides() {
    // Ocultar todas las guías primero
    document.querySelectorAll('.guide-overlay').forEach(guide => {
        guide.classList.remove('active');
    });

    if (!showGuides) return;

    // Mostrar guías según la vista actual
    if (currentView === 'front') {
        document.getElementById('guide-left-chest').classList.add('active');
        document.getElementById('guide-center-chest').classList.add('active');
        document.getElementById('guide-full-front').classList.add('active');
    } else {
        document.getElementById('guide-full-back').classList.add('active');
    }
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
        // Delete key
        if (e.keyCode === 46 || e.key === 'Delete') {
            deleteSelected();
        }

        // Arrow keys para mover objetos
        const activeObject = canvas.getActiveObject();
        if (activeObject) {
            const step = e.shiftKey ? 10 : 1;

            switch (e.keyCode) {
                case 37: // Left
                    activeObject.set('left', activeObject.left - step);
                    break;
                case 38: // Up
                    activeObject.set('top', activeObject.top - step);
                    break;
                case 39: // Right
                    activeObject.set('left', activeObject.left + step);
                    break;
                case 40: // Down
                    activeObject.set('top', activeObject.top + step);
                    break;
            }
            canvas.renderAll();
        }
    });
}

function exportDesign() {
    const node = document.getElementById('tshirt-container');

    // Ocultar guías temporalmente
    const guidesWereVisible = showGuides;
    if (showGuides) toggleGuides();

    domtoimage.toPng(node, {
        quality: 1,
        bgcolor: null,
        style: {
            'transform': 'none'
        }
    }).then(function (dataUrl) {
        const link = document.createElement('a');
        link.download = `mockup-${currentView}-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();

        // Restaurar guías si estaban visibles
        if (guidesWereVisible) toggleGuides();
    }).catch(function (error) {
        console.error('Error al exportar:', error);
        alert('Error al exportar. Intenta de nuevo.');
    });
}

// Prevenir arrastre de imágenes fuera del canvas
document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});