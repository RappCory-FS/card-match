"use strict";
var CardValue;
(function (CardValue) {
    CardValue["Two"] = "2";
    CardValue["Three"] = "3";
    CardValue["Four"] = "4";
    CardValue["Five"] = "5";
    CardValue["Six"] = "6";
    CardValue["Seven"] = "7";
    CardValue["Eight"] = "8";
    CardValue["Nine"] = "9";
    CardValue["Ten"] = "10";
})(CardValue || (CardValue = {}));
class CardMatchingGame {
    boardElement;
    attemptsElement;
    overlayElement;
    statusTextElement;
    restartButton;
    state;
    firstCard = null;
    secondCard = null;
    totalPairsNeeded = 3;
    constructor() {
        window.addEventListener("DOMContentLoaded", () => this.init());
    }
    init() {
        this.boardElement = document.getElementById("game-board");
        this.attemptsElement = document.getElementById("attempts-count");
        this.overlayElement = document.getElementById("message-overlay");
        this.statusTextElement = document.getElementById("game-status-text");
        this.restartButton = document.getElementById("restart-btn");
        if (!this.boardElement || !this.attemptsElement || !this.overlayElement) {
            console.error("Required DOM elements missing!");
            return;
        }
        this.restartButton.addEventListener("click", () => this.startNewGame());
        this.startNewGame();
    }
    getRandomCardValues() {
        const pool = Object.values(CardValue);
        const selectedValues = [];
        while (selectedValues.length < this.totalPairsNeeded) {
            const randomIndex = Math.floor(Math.random() * pool.length);
            const val = pool[randomIndex];
            if (!selectedValues.includes(val)) {
                selectedValues.push(val);
            }
        }
        return [...selectedValues, ...selectedValues];
    }
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    startNewGame() {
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
        gameValues.forEach((value) => {
            const cardItem = this.createCardElement(value);
            this.boardElement.appendChild(cardItem);
        });
    }
    createCardElement(value) {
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
    handleCardFlip(clickedCard) {
        if (this.state.isProcessing)
            return;
        if (clickedCard.classList.contains("flipped"))
            return;
        clickedCard.classList.add("flipped");
        if (!this.firstCard) {
            this.firstCard = clickedCard;
            return;
        }
        this.secondCard = clickedCard;
        this.state.isProcessing = true;
        this.checkMatch();
    }
    checkMatch() {
        const value1 = this.firstCard.dataset.value;
        const value2 = this.secondCard.dataset.value;
        if (value1 === value2) {
            this.handleMatch();
        }
        else {
            this.handleMismatch();
        }
    }
    handleMatch() {
        this.firstCard.classList.add("disabled");
        this.secondCard.classList.add("disabled");
        this.state.matchedPairs++;
        this.resetTurn();
        this.checkGameStatus();
    }
    handleMismatch() {
        this.state.attempts--;
        this.attemptsElement.innerText = this.state.attempts.toString();
        setTimeout(() => {
            this.firstCard.classList.remove("flipped");
            this.secondCard.classList.remove("flipped");
            this.resetTurn();
            this.checkGameStatus();
        }, 1000);
    }
    resetTurn() {
        this.firstCard = null;
        this.secondCard = null;
        this.state.isProcessing = false;
    }
    checkGameStatus() {
        if (this.state.matchedPairs === this.totalPairsNeeded) {
            this.endGame(true);
        }
        else if (this.state.attempts <= 0) {
            this.endGame(false);
        }
    }
    endGame(isWin) {
        this.statusTextElement.innerText = isWin ? "You Win!" : "Game Over";
        this.overlayElement.classList.remove("hidden");
    }
}
// Instantiate the game
new CardMatchingGame();
