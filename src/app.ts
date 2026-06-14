interface GameState {
  attempts: number;
  matchedPairs: number;
  isProcessing: boolean;
}

enum CardValue {
  Two = "2",
  Three = "3",
  Four = "4",
  Five = "5",
  Six = "6",
  Seven = "7",
  Eight = "8",
  Nine = "9",
  Ten = "10",
}

class CardMatchingGame {
  private boardElement!: HTMLElement;
  private attemptsElement!: HTMLElement;
  private overlayElement!: HTMLElement;
  private statusTextElement!: HTMLElement;
  private restartButton!: HTMLElement;

  private state!: GameState;
  private firstCard: HTMLElement | null = null;
  private secondCard: HTMLElement | null = null;
  private totalPairsNeeded: number = 3;

  constructor() {
    window.addEventListener("DOMContentLoaded", () => this.init());
  }

  private init(): void {
    this.boardElement = document.getElementById("game-board") as HTMLElement;
    this.attemptsElement = document.getElementById(
      "attempts-count",
    ) as HTMLElement;
    this.overlayElement = document.getElementById(
      "message-overlay",
    ) as HTMLElement;
    this.statusTextElement = document.getElementById(
      "game-status-text",
    ) as HTMLElement;
    this.restartButton = document.getElementById("restart-btn") as HTMLElement;

    if (!this.boardElement || !this.attemptsElement || !this.overlayElement) {
      console.error("Required DOM elements missing!");
      return;
    }

    this.restartButton.addEventListener("click", () => this.startNewGame());
    this.startNewGame();
  }

  private getRandomCardValues(): string[] {
    const pool: string[] = Object.values(CardValue);
    const selectedValues: string[] = [];

    while (selectedValues.length < this.totalPairsNeeded) {
      const randomIndex = Math.floor(Math.random() * pool.length);
      const val = pool[randomIndex];
      if (!selectedValues.includes(val)) {
        selectedValues.push(val);
      }
    }
    return [...selectedValues, ...selectedValues];
  }

  private shuffle(array: string[]): string[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  public startNewGame(): void {
    this.state = {
      attempts: 3,
      matchedPairs: 0,
      isProcessing: false,
    };

    this.firstCard = null;
    this.secondCard = null;
    this.attemptsElement.innerText = this.state.attempts.toString();
    this.overlayElement.classList.add("hidden");
    this.boardElement.innerHTML = "";

    const gameValues = this.shuffle(this.getRandomCardValues());

    gameValues.forEach((value: string) => {
      const cardItem = this.createCardElement(value);
      this.boardElement.appendChild(cardItem);
    });
  }

  private createCardElement(value: string): HTMLElement {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.value = value;

    card.innerHTML = `
            <div class="card-inner">
                <div class="card-back"></div>
                <div class="card-front">${value}</div>
            </div>
        `;

    card.addEventListener("click", () => this.handleCardFlip(card));
    return card;
  }

  private handleCardFlip(clickedCard: HTMLElement): void {
    if (this.state.isProcessing) return;
    if (clickedCard.classList.contains("flipped")) return;

    clickedCard.classList.add("flipped");

    if (!this.firstCard) {
      this.firstCard = clickedCard;
      return;
    }

    this.secondCard = clickedCard;
    this.state.isProcessing = true;
    this.checkMatch();
  }

  private checkMatch(): void {
    const value1 = this.firstCard!.dataset.value;
    const value2 = this.secondCard!.dataset.value;

    if (value1 === value2) {
      this.handleMatch();
    } else {
      this.handleMismatch();
    }
  }

  private handleMatch(): void {
    this.firstCard!.classList.add("disabled");
    this.secondCard!.classList.add("disabled");
    this.state.matchedPairs++;

    this.resetTurn();
    this.checkGameStatus();
  }

  private handleMismatch(): void {
    this.state.attempts--;
    this.attemptsElement.innerText = this.state.attempts.toString();

    setTimeout(() => {
      this.firstCard!.classList.remove("flipped");
      this.secondCard!.classList.remove("flipped");
      this.resetTurn();
      this.checkGameStatus();
    }, 1000);
  }

  private resetTurn(): void {
    this.firstCard = null;
    this.secondCard = null;
    this.state.isProcessing = false;
  }

  private checkGameStatus(): void {
    if (this.state.matchedPairs === this.totalPairsNeeded) {
      this.endGame(true);
    } else if (this.state.attempts <= 0) {
      this.endGame(false);
    }
  }

  private endGame(isWin: boolean): void {
    this.statusTextElement.innerText = isWin ? "You Win!" : "Game Over";
    this.overlayElement.classList.remove("hidden");
  }
}

// Instantiate the game
new CardMatchingGame();
