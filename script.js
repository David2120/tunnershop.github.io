document.addEventListener('DOMContentLoaded', () => {
    const addForm = document.getElementById('addParticipantForm');
    const participantList = document.getElementById('participantList');
    const winnerList = document.getElementById('winnerList');

    // Cargar datos del localStorage al iniciar la página
    renderAll();

    // Evento para AÑADIR un nuevo participante desde el panel
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const pilotName = document.getElementById('pilotName').value.trim();
        const carModel = document.getElementById('carModel').value.trim();
        const licensePlate = document.getElementById('licensePlate').value.trim().toUpperCase();

        const newParticipant = {
            id: Date.now(), // ID único
            pilotName,
            carModel,
            licensePlate
        };

        const participants = getFromStorage('kddParticipants');
        participants.push(newParticipant);
        saveToStorage('kddParticipants', participants);

        addForm.reset();
        renderAll();
    });

    // Delegación de eventos para los botones de la lista de participantes
    participantList.addEventListener('click', (e) => {
        const target = e.target;
        const participantItem = target.closest('.participant-item');
        if (!participantItem) return;

        const participantId = parseInt(participantItem.dataset.id);

        if (target.classList.contains('btn-prize')) {
            const prizeRank = parseInt(target.dataset.prize);
            assignWinner(participantId, prizeRank);
        }

        if (target.classList.contains('btn-delete')) {
            deleteParticipant(participantId);
        }
    });

    // --- Funciones de Lógica y Almacenamiento ---

    function getFromStorage(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    }

    function saveToStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function renderAll() {
        renderParticipants();
        renderWinners();
    }

    // Renderiza la lista de participantes
    function renderParticipants() {
        const participants = getFromStorage('kddParticipants');
        const winners = getFromStorage('kddWinners');
        const winnerIds = winners.map(w => w.id);

        participantList.innerHTML = ''; // Limpiar lista

        const nonWinnerParticipants = participants.filter(p => !winnerIds.includes(p.id));

        if (nonWinnerParticipants.length === 0) {
            participantList.innerHTML = '<p>No hay participantes pendientes de premio.</p>';
            return;
        }

        nonWinnerParticipants.forEach(p => {
            const item = document.createElement('div');
            item.classList.add('participant-item');
            item.dataset.id = p.id;
            item.innerHTML = `
                <div class="item-info">
                    <strong>${p.pilotName}</strong>
                    <span>${p.carModel} - Matrícula: ${p.licensePlate}</span>
                </div>
                <div class="item-actions">
                    <button class="btn-prize" data-prize="1">🥇 1º</button>
                    <button class="btn-prize" data-prize="2">🥈 2º</button>
                    <button class="btn-prize" data-prize="3">🥉 3º</button>
                    <button class="btn-delete">❌</button>
                </div>
            `;
            participantList.appendChild(item);
        });
    }

    // Renderiza la lista de ganadores
    function renderWinners() {
        const winners = getFromStorage('kddWinners').sort((a, b) => a.rank - b.rank); // Ordenar por puesto
        winnerList.innerHTML = '';

        if (winners.length === 0) {
            winnerList.innerHTML = '<p>Aún no se han asignado premios.</p>';
            return;
        }

        winners.forEach(winner => {
            const item = document.createElement('div');
            item.classList.add('winner-item', `winner-${winner.rank}`);
            item.innerHTML = `
                <div class="item-info winner-info">
                    <span class="prize">🏆 ${winner.rank}º Premio</span>
                    <strong>${winner.pilotName}</strong>
                    <span>${winner.carModel} - Matrícula: ${winner.licensePlate}</span>
                </div>
            `;
            winnerList.appendChild(item);
        });
    }

    // Asigna un ganador
    function assignWinner(participantId, prizeRank) {
        const participants = getFromStorage('kddParticipants');
        const participantToWin = participants.find(p => p.id === participantId);

        if (!participantToWin) return;

        let winners = getFromStorage('kddWinners');

        // Comprobar si ya existe un ganador para ese puesto
        const existingWinnerIndex = winners.findIndex(w => w.rank === prizeRank);
        if (existingWinnerIndex > -1) {
            if (!confirm(`Ya hay un ganador para el ${prizeRank}º puesto. ¿Deseas reemplazarlo?`)) {
                return;
            }
            // Eliminar el ganador anterior para reemplazarlo
            winners.splice(existingWinnerIndex, 1);
        }

        winners.push({ ...participantToWin, rank: prizeRank });
        saveToStorage('kddWinners', winners);
        renderAll();
    }

    // Elimina un participante
    function deleteParticipant(participantId) {
        if (!confirm('¿Seguro que quieres eliminar a este participante? Esta acción también lo quitará de la lista de ganadores si lo estuviera.')) {
            return;
        }

        let participants = getFromStorage('kddParticipants');
        participants = participants.filter(p => p.id !== participantId);
        saveToStorage('kddParticipants', participants);

        let winners = getFromStorage('kddWinners');
        winners = winners.filter(w => w.id !== participantId);
        saveToStorage('kddWinners', winners);

        renderAll();
    }
});