import { StorageManager } from "./storageManager";
import { DragNDrop } from "./widgets/dragNDrop";
import { CardManager } from "./widgets/cardManager";

export class TrelloApp {
  constructor() {
    this.storageManager = new StorageManager();
    this.cardManager = new CardManager(this.storageManager);
    this.dragNDrop = new DragNDrop(this.cardManager);

    this.cardManager.setDragNDrop(this.dragNDrop);

    this.init();
  }

  init() {
    const hasSavedState = this.storageManager.loadStateFromStorage();

    if (!hasSavedState) {
      this.cardManager.createDefaultColumns();
      this.storageManager.saveStateToStorage();
    }

    this.cardManager.renderColumns();
    this.setupAutoSave();
  }

  setupAutoSave() {
    document.addEventListener("input", (e) => {
      if (e.target.classList.contains("column-title")) {
        setTimeout(() => this.storageManager.saveStateToStorage(), 500);
      }
    });

    window.addEventListener("beforeunload", () =>
      this.storageManager.saveStateToStorage(),
    );
    setInterval(() => this.storageManager.saveStateToStorage(), 30000);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.app = new TrelloApp();
});
