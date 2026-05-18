document.addEventListener('DOMContentLoaded', () => {
    initDragAndDrop();
    initPedalSelection();
});

function initDragAndDrop() {
    // Target the container that holds ONLY the .fx-block elements
    const chainContainer = document.getElementById('effects-chain');
    if (!chainContainer) return; // Safeguard if element isn't loaded yet

    // Initialize SortableJS
    const sortable = new Sortable(chainContainer, {
        handle: '.drag-handle',   /* ── CRITICAL: Restricts dragging to just the ☰ icon ── */
        animation: 200,           /* Smooth sliding animation when swapping cards (in ms) */
        ghostClass: 'fx-ghost',   /* Class applied to the placeholder card while dragging */
        
        onStart: function (evt) {
            document.body.classList.add('is-dragging');

            // Clear '.selected' from whichever pedal currently has it
            const currentlySelected = chainContainer.querySelector('.fx-block.selected');
            if (currentlySelected) {
                currentlySelected.classList.remove('selected');
            }

            // evt.item is the exact .fx-block element you just grabbed!
            evt.item.classList.add('selected');
            
            console.log("Dragged & Selected:", evt.item.getAttribute('data-id'));
            // Optional: loadParametersFor(evt.item.getAttribute('data-id'))
        },

        // This function fires the exact millisecond you let go of a dragged block
        onEnd: function (evt) {
            document.body.classList.remove('is-dragging');

            try {
            // Get an array of data-id strings in their brand new order
            // e.g., ['delay', 'distortion', 'chorus']
            const currentOrder = sortable.toArray();
            console.log("New Pedal Order:", currentOrder);

            // Update your debug text on screen if you have it
            updateDebugOutput(currentOrder);

            // 🚀 Send the updated chain to your ESP32 via WebSocket
            sendChainToESP32(currentOrder);

            } catch (error) {
                console.error("Error during drag cleanup:", error);
            }
        },
    });
}

// Quick helper to format a string for your UI output
function updateDebugOutput(orderArray) {
    const debugEl = document.getElementById('debug-output');
    if (debugEl) {
        debugEl.innerText = `Input → ${orderArray.map(id => id.toUpperCase()).join(' → ')} → Output`;
    }
}

// Placeholder for your WebSocket communication
function sendChainToESP32(orderArray) {
    const chainString = orderArray.join(','); 
    
    // CRITICAL: Use 'typeof' so the browser doesn't throw a ReferenceError 
    // if the webSocket variable hasn't been initialized yet.
    if (typeof webSocket !== 'undefined' && webSocket && webSocket.readyState === WebSocket.OPEN) {
        webSocket.send(`chain:${chainString}`);
    } else {
        // Log it locally so you know the layout works, without crashing the page
        console.warn("WebSocket offline. Pedal order updated locally:", chainString);
    }
}

function initPedalSelection() {
    const chainContainer = document.getElementById('effects-chain');
    if (!chainContainer) return;

    // Listen for clicks inside the entire effects chain container
    chainContainer.addEventListener('click', (e) => {
        // Find the closest parent that is an actual effect block (.fx-block)
        const block = e.target.closest('.fx-block');
        
        // If they clicked the drag handle, ignore it so selection doesn't interfere with dragging
        if (e.target.classList.contains('drag-handle')) return;

        if (block) {
            // 1. Remove the '.selected' class from whichever pedal currently has it
            const currentlySelected = chainContainer.querySelector('.fx-block.selected');
            if (currentlySelected) {
                currentlySelected.classList.remove('selected');
            }

            // 2. Add the '.selected' class to the pedal that was just clicked
            block.classList.add('selected');
            
            console.log("Selected Pedal:", block.getAttribute('data-id'));
            // 🚀 Optional: This is where you will tell your parameters card 
            // to load up the sliders for this specific pedal!
            // loadParametersFor(block.getAttribute('data-id'));
        }
    });
}