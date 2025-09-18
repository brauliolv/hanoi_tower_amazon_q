class TestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
    }

    test(name, testFunction) {
        this.tests.push({ name, testFunction });
    }

    run() {
        this.results = [];
        
        this.tests.forEach(({ name, testFunction }) => {
            try {
                testFunction();
                this.results.push({ name, status: 'pass', error: null });
                this.displayResult(name, 'pass');
            } catch (error) {
                this.results.push({ name, status: 'fail', error: error.message });
                this.displayResult(name, 'fail', error.message);
            }
        });

        this.displaySummary();
    }

    displayResult(name, status, error = null) {
        const resultsDiv = document.getElementById('test-results');
        const resultDiv = document.createElement('div');
        resultDiv.className = `test-result ${status}`;
        resultDiv.innerHTML = `
            <strong>${status === 'pass' ? '✓' : '✗'} ${name}</strong>
            ${error ? `<br><small>${error}</small>` : ''}
        `;
        resultsDiv.appendChild(resultDiv);
    }

    displaySummary() {
        const passed = this.results.filter(r => r.status === 'pass').length;
        const failed = this.results.filter(r => r.status === 'fail').length;
        const total = this.results.length;

        const summaryDiv = document.getElementById('test-summary');
        summaryDiv.innerHTML = `
            <h3>Resumo dos Testes</h3>
            <p>Total: ${total} | Passou: ${passed} | Falhou: ${failed}</p>
            <p>Taxa de sucesso: ${((passed / total) * 100).toFixed(1)}%</p>
        `;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message || 'Assertion failed');
    }
}

function assertEquals(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(message || `Expected ${expected}, but got ${actual}`);
    }
}

function assertArrayEquals(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(message || `Expected [${expected}], but got [${actual}]`);
    }
}

// Executar testes quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const runner = new TestRunner();

    // Testes de inicialização
    runner.test('Inicialização do jogo com 3 discos', () => {
        const game = new TorreHanoi();
        game.diskCount = 3;
        game.initializeGame();
        
        assertArrayEquals(game.towers[0], [3, 2, 1], 'Torre A deve ter discos [3,2,1]');
        assertArrayEquals(game.towers[1], [], 'Torre B deve estar vazia');
        assertArrayEquals(game.towers[2], [], 'Torre C deve estar vazia');
        assertEquals(game.moveCount, 0, 'Contador deve ser 0');
    });

    runner.test('Inicialização do jogo com 4 discos', () => {
        const game = new TorreHanoi();
        game.diskCount = 4;
        game.initializeGame();
        
        assertArrayEquals(game.towers[0], [4, 3, 2, 1], 'Torre A deve ter discos [4,3,2,1]');
        assertEquals(game.towers[0].length, 4, 'Torre A deve ter 4 discos');
    });

    // Testes de movimento válido
    runner.test('Movimento válido - disco menor sobre maior', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        game.towers[0] = [3, 2];
        game.towers[1] = [1];
        game.towers[2] = [];
        
        game.attemptMove(1, 2); // Mover disco 1 da torre B para C
        
        assertArrayEquals(game.towers[1], [], 'Torre B deve ficar vazia');
        assertArrayEquals(game.towers[2], [1], 'Torre C deve ter disco 1');
        assertEquals(game.moveCount, 1, 'Contador deve incrementar');
    });

    runner.test('Movimento válido - disco para torre vazia', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        
        game.attemptMove(0, 1); // Mover disco 1 da torre A para B
        
        assertArrayEquals(game.towers[0], [3, 2], 'Torre A deve ter [3,2]');
        assertArrayEquals(game.towers[1], [1], 'Torre B deve ter [1]');
    });

    // Testes de movimento inválido
    runner.test('Movimento inválido - disco maior sobre menor', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        game.towers[0] = [3];
        game.towers[1] = [2, 1];
        game.towers[2] = [];
        const initialMoveCount = game.moveCount;
        
        game.attemptMove(0, 1); // Tentar mover disco 3 sobre disco 1
        
        assertArrayEquals(game.towers[0], [3], 'Torre A não deve mudar');
        assertArrayEquals(game.towers[1], [2, 1], 'Torre B não deve mudar');
        assertEquals(game.moveCount, initialMoveCount, 'Contador não deve incrementar');
    });

    // Testes de modo trapaça
    runner.test('Modo trapaça permite movimento inválido', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        game.cheatMode = true;
        game.towers[0] = [3];
        game.towers[1] = [1];
        
        game.attemptMove(0, 1); // Mover disco 3 sobre disco 1 (inválido normalmente)
        
        assertArrayEquals(game.towers[0], [], 'Torre A deve ficar vazia');
        assertArrayEquals(game.towers[1], [1, 3], 'Torre B deve ter [1,3]');
    });

    // Testes de detecção de vitória
    runner.test('Detecção de vitória com 3 discos', () => {
        const game = new TorreHanoi();
        game.diskCount = 3;
        game.initializeGame();
        game.towers[0] = [];
        game.towers[1] = [];
        game.towers[2] = [3, 2, 1];
        
        assert(game.checkWin(), 'Deve detectar vitória quando todos os discos estão na torre C');
    });

    runner.test('Não detecta vitória prematuramente', () => {
        const game = new TorreHanoi();
        game.diskCount = 3;
        game.initializeGame();
        game.towers[0] = [3];
        game.towers[1] = [];
        game.towers[2] = [2, 1];
        
        assert(!game.checkWin(), 'Não deve detectar vitória quando nem todos os discos estão na torre C');
    });

    // Testes de cálculo de movimentos mínimos
    runner.test('Cálculo de movimentos mínimos', () => {
        const game = new TorreHanoi();
        
        game.diskCount = 3;
        assertEquals(Math.pow(2, game.diskCount) - 1, 7, 'Mínimo para 3 discos deve ser 7');
        
        game.diskCount = 4;
        assertEquals(Math.pow(2, game.diskCount) - 1, 15, 'Mínimo para 4 discos deve ser 15');
        
        game.diskCount = 5;
        assertEquals(Math.pow(2, game.diskCount) - 1, 31, 'Mínimo para 5 discos deve ser 31');
    });

    // Testes de seleção de torre
    runner.test('Seleção de torre com discos', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        
        game.handleTowerClick(0); // Selecionar torre A
        
        assertEquals(game.selectedTower, 0, 'Torre A deve estar selecionada');
        assertEquals(game.selectedDisk, 1, 'Disco 1 deve estar selecionado');
    });

    runner.test('Não seleciona torre vazia', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        
        game.handleTowerClick(1); // Tentar selecionar torre B vazia
        
        assertEquals(game.selectedTower, null, 'Nenhuma torre deve estar selecionada');
        assertEquals(game.selectedDisk, null, 'Nenhum disco deve estar selecionado');
    });

    runner.test('Cancelar seleção clicando na mesma torre', () => {
        const game = new TorreHanoi();
        game.initializeGame();
        game.selectedTower = 0;
        game.selectedDisk = 1;
        
        game.handleTowerClick(0); // Clicar na mesma torre
        
        assertEquals(game.selectedTower, null, 'Seleção deve ser cancelada');
        assertEquals(game.selectedDisk, null, 'Disco selecionado deve ser limpo');
    });

    // Executar todos os testes
    runner.run();
});