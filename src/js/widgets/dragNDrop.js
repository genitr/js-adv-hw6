export class DragNDrop {
  constructor(cardManager) {
    this.cardManager = cardManager;
    this.draggedCard = null;
    this.ghostCard = null;
    this.dropPlaceholder = null;
    this.isDragging = false;
    this.startX = 0;
    this.startY = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this.originalCardHeight = 0;
  }

  init() {
    // Находим все области для перетаскивания на карточках
    document.querySelectorAll(".card-hover-area").forEach((area) => {
      area.addEventListener("mousedown", (e) => this.startDrag(e));
      area.addEventListener("touchstart", (e) => this.startDragTouch(e), {
        passive: false,
      });
    });

    // Добавляем глобальные обработчики для перемещения и завершения
    document.addEventListener("mousemove", (e) => this.drag(e));
    document.addEventListener("mouseup", (e) => this.endDrag(e));

    document.addEventListener("touchmove", (e) => this.dragTouch(e), {
      passive: false,
    });
    document.addEventListener("touchend", (e) => this.endDrag(e));
  }

  startDrag(e) {
    // Проверяем, что нажали на область перетаскивания карточки
    if (e.button !== 0) return;

    const card = e.target.closest(".card");
    if (!card) return;

    // Начинаем перетаскивание
    this.draggedCard = card;
    this.isDragging = true;

    // Сохраняем начальные координаты
    this.startX = e.clientX;
    this.startY = e.clientY;

    // Получаем смещение относительно карточки
    const rect = card.getBoundingClientRect();
    this.offsetX = e.clientX - rect.left;
    this.offsetY = e.clientY - rect.top;
    this.originalCardHeight = rect.height;

    // Сразу скрываем оригинальную карточку (полностью удаляем визуально)
    card.classList.add("dragging-original");

    // Создаем ghost-карточку
    this.createGhostCard(card, e.clientX, e.clientY);

    // Предотвращаем выделение текста
    e.preventDefault();

    // Меняем курсор
    document.body.style.cursor = "grabbing";
    document.body.style.userSelect = "none";
  }

  startDragTouch(e) {
    const touch = e.touches[0];
    const card = e.target.closest(".card");

    if (!card) return;

    // Начинаем перетаскивание
    this.draggedCard = card;
    this.isDragging = true;

    // Сохраняем начальные координаты
    this.startX = touch.clientX;
    this.startY = touch.clientY;

    // Получаем смещение относительно карточки
    const rect = card.getBoundingClientRect();
    this.offsetX = touch.clientX - rect.left;
    this.offsetY = touch.clientY - rect.top;
    this.originalCardHeight = rect.height;

    // Сразу скрываем оригинальную карточку (полностью удаляем визуально)
    card.classList.add("dragging-original");

    // Создаем ghost-карточку
    this.createGhostCard(card, touch.clientX, touch.clientY);

    // Предотвращаем скроллинг страницы
    e.preventDefault();
  }

  drag(e) {
    if (!this.isDragging || !this.draggedCard || !this.ghostCard) return;

    // Обновляем позицию ghost-карточки
    this.ghostCard.style.left = e.clientX - this.offsetX + "px";
    this.ghostCard.style.top = e.clientY - this.offsetY + "px";

    // Определяем колонку и позицию под курсором
    this.updateDropPosition(e.clientX, e.clientY);
  }

  dragTouch(e) {
    if (
      !this.isDragging ||
      !this.draggedCard ||
      !this.ghostCard ||
      !e.touches[0]
    )
      return;

    const touch = e.touches[0];

    // Обновляем позицию ghost-карточки
    this.ghostCard.style.left = touch.clientX - this.offsetX + "px";
    this.ghostCard.style.top = touch.clientY - this.offsetY + "px";

    // Определяем колонку и позицию под курсором
    this.updateDropPosition(touch.clientX, touch.clientY);

    e.preventDefault();
  }

  updateDropPosition(x, y) {
    // Находим колонку под курсором
    const targetColumn = this.getColumnUnderCursor(x, y);

    // Убираем подсветку со всех колонок
    document.querySelectorAll(".column").forEach((col) => {
      col.classList.remove("drop-zone");
    });

    // Удаляем старый плейсхолдер, если он есть
    if (this.dropPlaceholder) {
      this.dropPlaceholder.remove();
      this.dropPlaceholder = null;
    }

    if (targetColumn) {
      // Подсвечиваем целевую колонку
      targetColumn.classList.add("drop-zone");

      // Находим контейнер карточек
      const cardsContainer = targetColumn.querySelector(".cards-container");

      // Находим позицию для вставки
      const insertPosition = this.findInsertPosition(cardsContainer, y);

      // Создаем плейсхолдер в месте будущей вставки
      this.createDropPlaceholder(cardsContainer, insertPosition);
    }
  }

  endDrag(e) {
    if (!this.isDragging || !this.draggedCard) return;

    // Получаем координаты
    let clientX, clientY;
    if (e.type === "touchend" && e.changedTouches && e.changedTouches[0]) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else if (e.type === "mouseup") {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      clientX = this.startX;
      clientY = this.startY;
    }

    // Находим колонку под курсором
    const targetColumn = this.getColumnUnderCursor(clientX, clientY);

    if (targetColumn) {
      // Находим контейнер карточек
      const cardsContainer = targetColumn.querySelector(".cards-container");

      // Находим позицию для вставки
      const insertPosition = this.findInsertPosition(cardsContainer, clientY);

      // Получаем данные о перетаскивании
      const sourceColumn = this.draggedCard.closest(".column");
      const sourceColumnIndex = parseInt(sourceColumn.dataset.columnIndex);
      const targetColumnIndex = parseInt(targetColumn.dataset.columnIndex);
      const cardId = parseInt(this.draggedCard.dataset.cardId);

      // Определяем индекс для вставки
      let insertIndex = 0;
      if (insertPosition.insertBefore) {
        const insertBeforeCardId = parseInt(
          insertPosition.insertBefore.dataset.cardId,
        );
        // Находим индекс карточки, перед которой будем вставлять
        const state = this.cardManager.storageManager.getState();
        insertIndex = state.columns[targetColumnIndex].cards.findIndex(
          (c) => c.id === insertBeforeCardId,
        );
      } else {
        // Вставляем в конец
        const state = this.cardManager.storageManager.getState();
        insertIndex = state.columns[targetColumnIndex].cards.length;
      }

      // Вызываем обработчик в CardManager
      this.cardManager.handleCardDrop(
        sourceColumnIndex,
        targetColumnIndex,
        cardId,
        insertIndex,
      );
    } else {
      // Если не попали в колонку, просто отменяем перетаскивание
      this.cardManager.renderColumns();
    }

    // Очищаем состояние перетаскивания
    this.cleanup();
  }

  createGhostCard(card, x, y) {
    this.ghostCard = document.createElement("div");
    this.ghostCard.className = "card-ghost";

    // Копируем содержимое карточки (без кнопок действий)
    const content = card.querySelector(".card-content").cloneNode(true);
    this.ghostCard.append(content);

    // Устанавливаем размеры
    const rect = card.getBoundingClientRect();
    this.ghostCard.style.width = rect.width + "px";

    // Позиционируем
    this.ghostCard.style.left = x - this.offsetX + "px";
    this.ghostCard.style.top = y - this.offsetY + "px";

    // Добавляем на страницу
    document.body.append(this.ghostCard);
  }

  createDropPlaceholder(container, insertPosition) {
    this.dropPlaceholder = document.createElement("div");
    this.dropPlaceholder.className = "card-placeholder visible";
    this.dropPlaceholder.style.height = this.originalCardHeight + "px";

    // Вставляем плейсхолдер в нужное место
    if (insertPosition.insertBefore) {
      container.insertBefore(this.dropPlaceholder, insertPosition.insertBefore);
    } else {
      container.append(this.dropPlaceholder);
    }
  }

  getColumnUnderCursor(x, y) {
    const columns = document.querySelectorAll(".column");

    for (const column of columns) {
      const rect = column.getBoundingClientRect();
      if (
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      ) {
        return column;
      }
    }

    return null;
  }

  findInsertPosition(container, y) {
    const cards = container.querySelectorAll(".card:not(.dragging-original)");
    const placeholder = container.querySelector(".card-placeholder");

    // Если есть плейсхолдер, временно удаляем его из расчета
    const cardsForCalculation = [];
    cards.forEach((card) => {
      if (card !== placeholder) {
        cardsForCalculation.push(card);
      }
    });

    // Если в контейнере нет карточек, вставляем в начало
    if (cardsForCalculation.length === 0) {
      return { insertBefore: null };
    }

    // Проверяем позицию относительно каждой карточки
    for (let i = 0; i < cardsForCalculation.length; i++) {
      const card = cardsForCalculation[i];
      const cardRect = card.getBoundingClientRect();
      const cardMiddle = cardRect.top + cardRect.height / 2;

      // Если курсор выше середины карточки, вставляем перед ней
      if (y < cardMiddle) {
        return { insertBefore: card };
      }
    }

    // Если курсор ниже всех карточек, вставляем в конец
    return { insertBefore: null };
  }

  cleanup() {
    // Удаляем ghost-карточку
    if (this.ghostCard) {
      this.ghostCard.remove();
      this.ghostCard = null;
    }

    // Удаляем плейсхолдер для вставки
    if (this.dropPlaceholder) {
      this.dropPlaceholder.remove();
      this.dropPlaceholder = null;
    }

    // Убираем подсветку колонок
    document.querySelectorAll(".column").forEach((col) => {
      col.classList.remove("drop-zone");
    });

    // Восстанавливаем курсор и выделение
    document.body.style.cursor = "";
    document.body.style.userSelect = "";

    // Сбрасываем флаг перетаскивания
    this.isDragging = false;
    this.draggedCard = null;
  }
}
