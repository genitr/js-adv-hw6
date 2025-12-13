export class StorageManager {
  constructor() {
    this.appState = {
      columns: [],
      lastSaved: null,
    };
  }

  saveStateToStorage() {
    try {
      this.appState.lastSaved = new Date().toISOString();
      localStorage.setItem("trelloAppState", JSON.stringify(this.appState));
      console.log("Состояние сохранено:", this.appState.lastSaved);
    } catch (error) {
      console.error("Ошибка при сохранении состояния:", error);
    }
  }

  loadStateFromStorage() {
    try {
      const savedState = localStorage.getItem("trelloAppState");

      if (savedState) {
        const parsedState = JSON.parse(savedState);
        this.appState.columns = parsedState.columns || [];
        this.appState.lastSaved = parsedState.lastSaved;
        console.log("Состояние загружено:", this.appState.lastSaved);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Ошибка при загрузке состояния:", error);
      return false;
    }
  }

  clearState() {
    localStorage.removeItem("trelloAppState");
    this.appState = {
      columns: [],
      lastSaved: null,
    };
    console.log("Состояние очищено");
  }

  getState() {
    return this.appState;
  }

  setState(newState) {
    this.appState = newState;
  }

  updateColumnTitle(columnIndex, title) {
    if (this.appState.columns[columnIndex]) {
      this.appState.columns[columnIndex].title = title;
    }
  }
}
