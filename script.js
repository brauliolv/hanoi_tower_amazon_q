class TorreHanoi {
    constructor() {
        this.towers = [[], [], []];
        this.selectedTower = null;
        this.selectedDisk = null;
        this.moveCount = 0;
        this.diskCount = 3;
        this.cheatMode = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeGame();
    }
    
    initializeElements() {
        this.diskCountSelect = document.getElementById('diskCount');
        this.resetBtn = document.getElementById('resetBtn');
        this.cheatBtn = document.getElementById('cheatBtn');
        this.moveCountSpan = document.getElementById('moveCount');
        this.minMovesSpan = document.getElementById('minMoves');
        this.messageDiv = document.getElementById('message');
        this.towerElements = document.querySelectorAll('.tower');
    }
    
    setupEventListeners() {
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => this.initializeGame());
        }
        if (this.diskCountSelect) {
            this.diskCountSelect.addEventListener('change', () => this.initializeGame());
        }
        if (this.cheatBtn) {
            this.cheatBtn.addEventListener('click', () => this.toggleCheatMode());
        }
        
        if (this.towerElements) {
            this.towerElements.forEach((tower, index) => {
                tower.addEventListener('click', () => this.handleTowerClick(index));
            });
        }
    }
    
    initializeGame() {
        if (this.diskCountSelect) {
            this.diskCount = parseInt(this.diskCountSelect.value);
        }
        this.towers = [[], [], []];
        this.selectedTower = null;
        this.selectedDisk = null;
        this.moveCount = 0;
        
        // Criar discos na primeira torre
        for (let i = this.diskCount; i >= 1; i--) {
            this.towers[0].push(i);
        }
        
        this.updateDisplay();
        this.updateMoveCount();
        this.updateMinMoves();
        this.showMessage('');
    }
    
    handleTowerClick(towerIndex) {
        if (this.selectedTower === null) {
            // Selecionar torre de origem
            if (this.towers[towerIndex].length > 0) {
                this.selectedTower = towerIndex;
                this.selectedDisk = this.towers[towerIndex][this.towers[towerIndex].length - 1];
                this.updateDisplay();
                this.showMessage(`Disco ${this.selectedDisk} selecionado da torre ${String.fromCharCode(65 + towerIndex)}`);
            } else {
                this.showMessage('Torre vazia! Selecione uma torre com discos.', 'error');
            }
        } else {
            // Tentar mover para torre de destino
            if (towerIndex === this.selectedTower) {
                // Cancelar seleção
                this.selectedTower = null;
                this.selectedDisk = null;
                this.updateDisplay();
                this.showMessage('Seleção cancelada.');
            } else {
                this.attemptMove(this.selectedTower, towerIndex);
            }
        }
    }
    
    attemptMove(fromTower, toTower) {
        const diskToMove = this.towers[fromTower][this.towers[fromTower].length - 1];
        const topDiskInDestination = this.towers[toTower].length > 0 ? 
            this.towers[toTower][this.towers[toTower].length - 1] : null;
        
        if (this.cheatMode || topDiskInDestination === null || diskToMove < topDiskInDestination) {
            // Movimento válido
            const disk = this.towers[fromTower].pop();
            this.towers[toTower].push(disk);
            this.moveCount++;
            
            this.selectedTower = null;
            this.selectedDisk = null;
            
            this.updateDisplay();
            this.updateMoveCount();
            
            const fromLetter = String.fromCharCode(65 + fromTower);
            const toLetter = String.fromCharCode(65 + toTower);
            this.showMessage(`Disco ${disk} movido de ${fromLetter} para ${toLetter}`);
            
            if (this.checkWin()) {
                this.showWinMessage();
            }
        } else {
            // Movimento inválido
            this.selectedTower = null;
            this.selectedDisk = null;
            this.updateDisplay();
            this.showMessage('Movimento inválido! Disco maior não pode ficar sobre disco menor.', 'error');
        }
    }
    
    checkWin() {
        return this.towers[2].length === this.diskCount;
    }
    
    toggleCheatMode() {
        this.cheatMode = !this.cheatMode;
        if (this.cheatBtn) {
            this.cheatBtn.textContent = this.cheatMode ? 'Modo Normal' : 'Modo Trapaça';
            this.cheatBtn.classList.toggle('cheat-active', this.cheatMode);
        }
        this.showMessage(this.cheatMode ? 'Modo Trapaça ATIVADO!' : 'Modo Normal ativado');
    }
    
    showWinMessage() {
        const minMoves = Math.pow(2, this.diskCount) - 1;
        let message = `🎉 Parabéns! Você completou o jogo em ${this.moveCount} movimentos!`;
        
        if (this.moveCount === minMoves) {
            message += ' Perfeito! Você usou o número mínimo de movimentos!';
        } else {
            message += ` (Mínimo possível: ${minMoves})`;
        }
        
        this.showMessage(message, 'success');
    }
    
    updateDisplay() {
        if (!this.towerElements) return;
        
        this.towerElements.forEach((towerElement, towerIndex) => {
            // Remover discos existentes
            const existingDisks = towerElement.querySelectorAll('.disk');
            existingDisks.forEach(disk => disk.remove());
            
            // Remover classe de seleção
            towerElement.classList.remove('selected');
            
            // Adicionar discos da torre atual
            this.towers[towerIndex].forEach((diskSize, diskIndex) => {
                const diskElement = document.createElement('div');
                diskElement.className = `disk disk-${diskSize}`;
                diskElement.style.bottom = `${10 + (diskIndex * 22)}px`;
                diskElement.textContent = String.fromCharCode(64 + diskSize);
                
                // Destacar disco selecionado
                if (towerIndex === this.selectedTower && diskIndex === this.towers[towerIndex].length - 1) {
                    diskElement.classList.add('selected');
                    towerElement.classList.add('selected');
                }
                
                towerElement.appendChild(diskElement);
            });
        });
    }
    
    updateMoveCount() {
        if (this.moveCountSpan) {
            this.moveCountSpan.textContent = this.moveCount;
        }
    }
    
    updateMinMoves() {
        const minMoves = Math.pow(2, this.diskCount) - 1;
        if (this.minMovesSpan) {
            this.minMovesSpan.textContent = minMoves;
        }
    }
    
    showMessage(message, type = '') {
        if (this.messageDiv) {
            this.messageDiv.textContent = message;
            this.messageDiv.className = `message ${type}`;
            
            if (type === 'error') {
                setTimeout(() => {
                    this.messageDiv.textContent = '';
                    this.messageDiv.className = 'message';
                }, 3000);
            }
        }
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new TorreHanoi();
});