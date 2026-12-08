interface CardItem {
    id: number;
    symbol: string;
    isFlipped: boolean;
    isMatched: boolean;
}

class MemoryGame {
    private boardElement: HTMLElement;
    private movesElement: HTMLElement;
    private winMessageElement: HTMLElement;
    private finalMovesElement: HTMLElement;
    private restartBtn: HTMLButtonElement;

    private symbols: string[] = ['🌸', '🌿', '🦋', '🍓', '🌙', '⭐', '🍀', '🌷'];
    private cards: CardItem[] = [];
    private flippedCards: { card: CardItem; element: HTMLElement }[] = [];
    private moves: number = 0;
    private matchedPairs: number = 0;
    private isLocked: boolean = false;

    constructor() {
        this.boardElement = document.getElementById('board') as HTMLElement;
        this.movesElement = document.getElementById('moves') as HTMLElement;
        this.winMessageElement = document.getElementById('win-message') as HTMLElement;
        this.finalMovesElement = document.getElementById('final-moves') as HTMLElement;
        this.restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;

        this.restartBtn.addEventListener('click', () => this.init());
        this.init();
    }

    private init(): void {
        this.moves = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.isLocked = false;
        this.movesElement.textContent = '0';
        this.winMessageElement.classList.add('hidden');

        this.createDeck();
        this.renderBoard();
    }

    private createDeck(): void {
        const pairedSymbols = [...this.symbols, ...this.symbols];
        // Algoritmo Fisher-Yates para barajar
        for (let i = pairedSymbols.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pairedSymbols[i], pairedSymbols[j]] = [pairedSymbols[j], pairedSymbols[i]];
        }

        this.cards = pairedSymbols.map((symbol, index) => ({
            id: index,
            symbol,
            isFlipped: false,
            isMatched: false
        }));
    }

    private renderBoard(): void {
        this.boardElement.innerHTML = '';

        this.cards.forEach((card) => {
            const cardEl = document.createElement('div');
            cardEl.classList.add('card');
            cardEl.dataset.id = card.id.toString();

            cardEl.innerHTML = `
                <div class="card-face card-back">?</div>
                <div class="card-face card-front">${card.symbol}</div>
            `;

            cardEl.addEventListener('click', () => this.handleCardClick(card, cardEl));
            this.boardElement.appendChild(cardEl);
        });
    }

    private handleCardClick(card: CardItem, element: HTMLElement): void {
        if (this.isLocked || card.isFlipped || card.isMatched) return;

        card.isFlipped = true;
        element.classList.add('flipped');
        this.flippedCards.push({ card, element });

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesElement.textContent = this.moves.toString();
            this.checkMatch();
        }
    }

    private checkMatch(): void {
        this.isLocked = true;
        const [first, second] = this.flippedCards;

        if (first.card.symbol === second.card.symbol) {
            first.card.isMatched = true;
            second.card.isMatched = true;
            first.element.classList.add('matched');
            second.element.classList.add('matched');

            this.matchedPairs++;
            this.flippedCards = [];
            this.isLocked = false;

            if (this.matchedPairs === this.symbols.length) {
                this.finalMovesElement.textContent = this.moves.toString();
                this.winMessageElement.classList.remove('hidden');
            }
        } else {
            setTimeout(() => {
                first.card.isFlipped = false;
                second.card.isFlipped = false;
                first.element.classList.remove('flipped');
                second.element.classList.remove('flipped');

                this.flippedCards = [];
                this.isLocked = false;
            }, 900);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});