export class CardManager {
  constructor(storageManager) {
    this.storageManager = storageManager;
    this.dragNDrop = null;
    this.currentEditingCard = null;
    this.tagOptions = [
      { id: "feature", name: "Функция", color: "#61bd4f" },
      { id: "bug", name: "Баг", color: "#eb5a46" },
      { id: "design", name: "Дизайн", color: "#00c2e0" },
      { id: "dev", name: "Разработка", color: "#5ba4cf" },
      { id: "research", name: "Исследование", color: "#ff9f1a" },
      { id: "planning", name: "Планирование", color: "#c377e0" },
    ];
  }

  setDragNDrop(dragNDrop) {
    this.dragNDrop = dragNDrop;
  }

  renderColumns() {
    const container = document.getElementById("columns-container");
    if (!container) return;

    container.innerHTML = "";

    const state = this.storageManager.getState();

    if (!state.columns || state.columns.length === 0) {
      this.createDefaultColumns();
    }

    state.columns.forEach((column, columnIndex) => {
      const columnElement = this.createColumnElement(column, columnIndex);
      container.append(columnElement);
    });

    this.initEventListeners();
    this.updateCardCounts();

    if (this.dragNDrop) {
      this.dragNDrop.init();
    }
  }

  createDefaultColumns() {
    const state = this.storageManager.getState();
    state.columns = [
      {
        id: 1,
        title: "Запланировано",
        cards: [
          {
            id: 1,
            title: "Создать дизайн макета",
            description:
              "Разработать прототип нового интерфейса для админ-панели.",
            tags: ["design"],
            date: "15 мая",
          },
          {
            id: 2,
            title: "Исследование рынка",
            description:
              "Проанализировать конкурентов и определить ключевые тренды.",
            tags: ["research"],
            date: "18 мая",
          },
          {
            id: 3,
            title: "Планирование спринта",
            description:
              "Определить задачи на следующий спринт и оценить время выполнения.",
            tags: ["planning"],
            date: "Сегодня",
          },
        ],
      },
      {
        id: 2,
        title: "В работе",
        cards: [
          {
            id: 4,
            title: "Разработка API",
            description:
              "Создать эндпоинты для модуля аутентификации и авторизации.",
            tags: ["dev"],
            date: "20 мая",
          },
          {
            id: 5,
            title: "Исправить баг с отображением",
            description:
              "На мобильных устройствах некорректно отображается меню навигации.",
            tags: ["bug", "dev"],
            date: "Вчера",
          },
        ],
      },
      {
        id: 3,
        title: "Готово",
        cards: [
          {
            id: 6,
            title: "Написать документацию",
            description:
              "Подготовить руководство пользователя для нового функционала.",
            tags: ["feature"],
            date: "12 мая",
          },
          {
            id: 7,
            title: "Тестирование формы оплаты",
            description:
              "Проверить работу платежной системы с разными способами оплаты.",
            tags: ["feature"],
            date: "10 мая",
          },
          {
            id: 8,
            title: "Обновить библиотеки",
            description: "Обновить зависимости проекта до последних версий.",
            tags: ["dev"],
            date: "8 мая",
          },
        ],
      },
    ];
  }

  createColumnElement(columnData, columnIndex) {
    const column = document.createElement("div");
    column.className = "column";
    column.dataset.columnId = columnData.id;
    column.dataset.columnIndex = columnIndex;

    let cardsHTML = "";
    columnData.cards.forEach((card) => {
      cardsHTML += this.createCardHTML(card);
    });

    column.innerHTML = `
            <div class="column-header">
                <h3 class="column-title" contenteditable="true">${columnData.title}</h3>
                <div class="column-actions">
                    <span class="card-count">${columnData.cards.length}</span>
                    <button class="add-card-action" title="Добавить карточку"><span class="icon">➕</span></button>
                    <button class="menu-action" title="Меню"><span class="icon">•••</span></button>
                </div>
            </div>
            
            <div class="cards-container">
                ${cardsHTML}
            </div>
            
            <div class="add-card-form">
                <button class="close-form-btn" title="Закрыть"><i class="fas fa-times"></i></button>
                <input type="text" class="card-title-input" placeholder="Введите заголовок карточки..." maxlength="100">
                <textarea class="card-description-input" placeholder="Добавьте описание..."></textarea>
                <div class="tag-selector">
                    ${this.tagOptions
                      .map(
                        (tag) => `
                        <div class="tag-option" data-tag-id="${tag.id}" style="background-color: ${tag.color}">
                            ${tag.name}
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <div class="selected-tags-preview"></div>
                <div class="add-card-buttons">
                    <button class="btn btn-primary">Добавить карточку</button>
                    <button class="btn btn-secondary cancel-add-card">Отмена</button>
                </div>
            </div>
            
            <button class="add-card-btn">
                <span class="icon">➕</span> Добавить карточку
            </button>
        `;

    return column;
  }

  createCardHTML(card) {
    const tagsHTML = card.tags
      .map((tagId) => {
        const tag = this.tagOptions.find((t) => t.id === tagId);
        if (!tag) return "";

        // Проверяем длину названия тега
        const isLongTag = tag.name.length > 12;
        const tagClass = isLongTag ? "tag long-tag" : "tag";

        return `<span class="${tagClass}" style="background-color: ${tag.color}" title="${tag.name}">${tag.name}</span>`;
      })
      .join("");

    return `
        <div class="card draggable" data-card-id="${card.id}">
            <div class="card-hover-area"></div>
            <div class="card-actions">
                <button class="edit-btn" title="Редактировать"><span class="icon">🖍</span></button>
                <button class="delete-btn" title="Удалить"><span class="icon">🗑</span></button>
            </div>
            <div class="card-content">
                <div class="card-title">${card.title}</div>
                <div class="card-description">${card.description}</div>
                <div class="card-footer">
                    <div class="card-tags">
                        ${tagsHTML}
                    </div>
                    <div class="card-date">${card.date}</div>
                </div>
            </div>
        </div>
    `;
  }

  getTagClass(tagId) {
    const tag = this.tagOptions.find((t) => t.id === tagId);
    return tag ? `tag-${tag.id}` : "tag-feature";
  }

  getTagName(tagId) {
    const tag = this.tagOptions.find((t) => t.id === tagId);
    return tag ? tag.name : "Функция";
  }

  getTagColor(tagId) {
    const tag = this.tagOptions.find((t) => t.id === tagId);
    return tag ? tag.color : "#61bd4f";
  }

  initEventListeners() {
    this.removeEventListeners();

    // Кнопки добавления карточек
    document.querySelectorAll(".add-card-btn").forEach((button) => {
      button.addEventListener("click", this.showAddCardForm.bind(this));
    });

    // Кнопки закрытия форм
    document.querySelectorAll(".close-form-btn").forEach((button) => {
      button.addEventListener("click", this.hideAddCardForm.bind(this));
    });

    // Кнопки отмены
    document.querySelectorAll(".cancel-add-card").forEach((button) => {
      button.addEventListener("click", this.hideAddCardForm.bind(this));
    });

    // Кнопки добавления в заголовке колонки
    document.querySelectorAll(".add-card-action").forEach((button) => {
      button.addEventListener("click", function () {
        const column = this.closest(".column");
        const addCardBtn = column.querySelector(".add-card-btn");
        if (addCardBtn) addCardBtn.click();
      });
    });

    // Кнопки подтверждения добавления карточки
    document.querySelectorAll(".btn-primary").forEach((button) => {
      if (button.textContent === "Добавить карточку") {
        button.addEventListener("click", this.addNewCard.bind(this));
      }
    });

    // Кнопки редактирования карточек
    document.querySelectorAll(".card-actions .edit-btn").forEach((button) => {
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = e.target.closest(".card");
        this.editCard(card);
      });
    });

    // Кнопки удаления карточек
    document.querySelectorAll(".card-actions .delete-btn").forEach((button) => {
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = e.target.closest(".card");
        this.deleteCard(card);
      });
    });

    // Редактирование заголовков колонок
    document.querySelectorAll(".column-title").forEach((title) => {
      title.addEventListener("blur", this.saveColumnTitle.bind(this));

      title.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          this.blur();
        }
      });
    });

    // Обработчики для выбора тегов
    document.querySelectorAll(".tag-option").forEach((option) => {
      option.addEventListener("click", this.handleTagSelection.bind(this));
    });
  }

  removeEventListeners() {
    // Логика удаления старых обработчиков
  }

  showAddCardForm(e) {
    const column = e.target.closest(".column");
    if (!column) return;

    const form = column.querySelector(".add-card-form");
    const addButton = column.querySelector(".add-card-btn");
    const tagSelector = form.querySelector(".tag-selector");
    const preview = form.querySelector(".selected-tags-preview");

    if (form && addButton) {
      form.style.display = "block";
      addButton.style.display = "none";

      // Сбрасываем форму
      form.querySelector(".card-title-input").value = "";
      form.querySelector(".card-description-input").value = "";
      preview.innerHTML = "";

      // Сбрасываем выбор тегов
      tagSelector.querySelectorAll(".tag-option").forEach((option) => {
        option.classList.remove("selected");
      });

      // Фокусируемся на заголовке
      form.querySelector(".card-title-input").focus();
    }
  }

  hideAddCardForm(e) {
    let column;
    if (
      e.target.classList.contains("close-form-btn") ||
      e.target.closest(".close-form-btn")
    ) {
      column =
        e.target.closest(".column") ||
        e.target.closest(".close-form-btn").closest(".column");
    } else {
      column = e.target.closest(".column");
    }

    if (!column) return;

    const form = column.querySelector(".add-card-form");
    const addButton = column.querySelector(".add-card-btn");

    if (form && addButton) {
      form.style.display = "none";
      addButton.style.display = "flex";
    }
  }

  handleTagSelection(e) {
    const tagOption = e.target.closest(".tag-option");
    if (!tagOption) return;

    const isSelected = tagOption.classList.contains("selected");

    if (isSelected) {
      tagOption.classList.remove("selected");
    } else {
      tagOption.classList.add("selected");
    }

    // Обновляем предпросмотр выбранных тегов
    this.updateSelectedTagsPreview(
      tagOption.closest(".add-card-form, .card-edit-form"),
    );
  }

  updateSelectedTagsPreview(form) {
    const preview = form.querySelector(".selected-tags-preview");
    const selectedOptions = form.querySelectorAll(".tag-option.selected");

    preview.innerHTML = "";

    selectedOptions.forEach((option) => {
      const tagId = option.dataset.tagId;
      const tag = this.tagOptions.find((t) => t.id === tagId);
      if (!tag) return;

      const tagElement = document.createElement("span");
      tagElement.className = "tag-preview";
      tagElement.style.backgroundColor = tag.color;
      tagElement.innerHTML = `
                ${tag.name}
                <button class="remove-tag" data-tag-id="${tagId}">×</button>
            `;
      preview.append(tagElement);
    });

    // Добавляем обработчики для кнопок удаления тегов
    preview.querySelectorAll(".remove-tag").forEach((button) => {
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const tagId = button.dataset.tagId;
        const tagOption = form.querySelector(
          `.tag-option[data-tag-id="${tagId}"]`,
        );
        if (tagOption) {
          tagOption.classList.remove("selected");
        }
        this.updateSelectedTagsPreview(form);
      });
    });
  }

  getSelectedTags(form) {
    const selectedOptions = form.querySelectorAll(".tag-option.selected");
    return Array.from(selectedOptions).map((option) => option.dataset.tagId);
  }

  addNewCard(e) {
    const column = e.target.closest(".column");
    if (!column) return;

    const form = column.querySelector(".add-card-form");
    const titleInput = form.querySelector(".card-title-input");
    const descriptionInput = form.querySelector(".card-description-input");
    const columnIndex = parseInt(column.dataset.columnIndex);

    if (!titleInput || titleInput.value.trim() === "") {
      if (titleInput) {
        titleInput.focus();
        titleInput.style.borderColor = "#eb5a46";
        setTimeout(() => {
          if (titleInput) titleInput.style.borderColor = "#dfe1e6";
        }, 2000);
      }
      return;
    }

    // Получаем выбранные теги
    const selectedTags = this.getSelectedTags(form);

    // Создаем новую карточку
    const cardId = Date.now();
    const newCardData = {
      id: cardId,
      title: titleInput.value.trim(),
      description: descriptionInput.value.trim() || "Без описания",
      tags: selectedTags.length > 0 ? selectedTags : ["feature"],
      date: this.getFormattedDate(),
    };

    // Добавляем карточку в состояние
    const state = this.storageManager.getState();
    if (state.columns[columnIndex]) {
      state.columns[columnIndex].cards.push(newCardData);
    }

    // Скрываем форму
    this.hideAddCardForm({ target: form.querySelector(".cancel-add-card") });

    // Обновляем отображение
    this.renderColumns();

    // Сохраняем состояние
    this.storageManager.saveStateToStorage();
  }

  editCard(cardElement) {
    if (!cardElement) return;

    const cardId = parseInt(cardElement.dataset.cardId);
    const column = cardElement.closest(".column");
    const columnIndex = parseInt(column.dataset.columnIndex);

    // Сохраняем ссылку на редактируемую карточку
    this.currentEditingCard = { element: cardElement, cardId, columnIndex };

    // Находим карточку в состоянии
    const state = this.storageManager.getState();
    const columnData = state.columns[columnIndex];
    const cardData = columnData
      ? columnData.cards.find((c) => c.id === cardId)
      : null;

    if (!cardData) return;

    // Создаем форму редактирования
    cardElement.innerHTML = `
            <div class="card-edit-form">
                <button class="close-form-btn" title="Закрыть"><i class="fas fa-times"></i></button>
                <input type="text" class="card-title-edit" value="${cardData.title}" placeholder="Введите заголовок карточки..." maxlength="100">
                <textarea class="card-desc-edit" placeholder="Добавьте описание...">${cardData.description}</textarea>
                <div class="tag-selector">
                    ${this.tagOptions
                      .map(
                        (tag) => `
                        <div class="tag-option ${cardData.tags.includes(tag.id) ? "selected" : ""}" 
                             data-tag-id="${tag.id}" 
                             style="background-color: ${tag.color}">
                            ${tag.name}
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <div class="selected-tags-preview"></div>
                <div class="add-card-buttons">
                    <button class="btn btn-primary save-edit">Сохранить</button>
                    <button class="btn btn-secondary cancel-edit">Отмена</button>
                </div>
            </div>
        `;

    // Фокусируемся на поле заголовка
    const titleInput = cardElement.querySelector(".card-title-edit");
    if (titleInput) {
      titleInput.focus();
      titleInput.select();
    }

    // Обновляем предпросмотр тегов
    this.updateSelectedTagsPreview(
      cardElement.querySelector(".card-edit-form"),
    );

    // Обработчики для кнопок сохранения и отмены
    const saveBtn = cardElement.querySelector(".save-edit");
    const cancelBtn = cardElement.querySelector(".cancel-edit");
    const closeBtn = cardElement.querySelector(".close-form-btn");

    if (saveBtn) {
      saveBtn.addEventListener("click", () => this.saveCardEdit());
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => this.cancelCardEdit());
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.cancelCardEdit());
    }

    // Обработчики для выбора тегов
    cardElement.querySelectorAll(".tag-option").forEach((option) => {
      option.addEventListener("click", this.handleTagSelection.bind(this));
    });

    // Сохраняем по нажатию Enter в поле заголовка
    if (titleInput) {
      titleInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          this.saveCardEdit();
        }
      });
    }
  }

  saveCardEdit() {
    if (!this.currentEditingCard) return;

    const { cardId, columnIndex } = this.currentEditingCard;
    const cardElement = document.querySelector(`[data-card-id="${cardId}"]`);

    if (!cardElement) return;

    const titleInput = cardElement.querySelector(".card-title-edit");
    const descTextarea = cardElement.querySelector(".card-desc-edit");
    const form = cardElement.querySelector(".card-edit-form");

    if (!titleInput || !descTextarea || !form) return;

    // Проверяем заголовок
    if (titleInput.value.trim() === "") {
      titleInput.focus();
      titleInput.style.borderColor = "#eb5a46";
      setTimeout(() => {
        if (titleInput) titleInput.style.borderColor = "#dfe1e6";
      }, 2000);
      return;
    }

    // Получаем выбранные теги
    const selectedTags = this.getSelectedTags(form);

    // Обновляем состояние
    const state = this.storageManager.getState();
    const columnData = state.columns[columnIndex];
    if (!columnData) return;

    const cardIndex = columnData.cards.findIndex((c) => c.id === cardId);

    if (cardIndex !== -1) {
      columnData.cards[cardIndex].title = titleInput.value.trim();
      columnData.cards[cardIndex].description =
        descTextarea.value.trim() || "Без описания";
      columnData.cards[cardIndex].tags =
        selectedTags.length > 0 ? selectedTags : ["feature"];
      columnData.cards[cardIndex].date = this.getFormattedDate();
    }

    // Обновляем отображение
    this.renderColumns();

    // Сохраняем состояние
    this.storageManager.saveStateToStorage();

    // Сбрасываем ссылку
    this.currentEditingCard = null;
  }

  cancelCardEdit() {
    if (!this.currentEditingCard) return;

    this.renderColumns();
    this.currentEditingCard = null;
  }

  deleteCard(cardElement) {
    if (!cardElement) return;

    const cardId = parseInt(cardElement.dataset.cardId);
    const column = cardElement.closest(".column");
    const columnIndex = parseInt(column.dataset.columnIndex);

    // Удаляем из состояния
    const state = this.storageManager.getState();
    const columnData = state.columns[columnIndex];
    if (!columnData) return;

    const cardIndex = columnData.cards.findIndex((c) => c.id === cardId);

    if (cardIndex !== -1) {
      columnData.cards.splice(cardIndex, 1);
    }

    // Анимация удаления
    cardElement.classList.add("removing");

    setTimeout(() => {
      this.renderColumns();
      this.storageManager.saveStateToStorage();
    }, 300);
  }

  saveColumnTitle(e) {
    const titleElement = e.target;
    const column = titleElement.closest(".column");
    const columnIndex = parseInt(column.dataset.columnIndex);

    this.storageManager.updateColumnTitle(
      columnIndex,
      titleElement.textContent,
    );
    this.storageManager.saveStateToStorage();
  }

  updateCardCounts() {
    const columns = document.querySelectorAll(".column");

    columns.forEach((column) => {
      const cardsCount = column.querySelectorAll(".card").length;
      const counter = column.querySelector(".card-count");

      if (counter) {
        counter.textContent = cardsCount;
      }
    });
  }

  getFormattedDate() {
    const now = new Date();
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (now.toDateString() === today.toDateString()) {
      return `Сегодня, ${now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}`;
    } else if (now.toDateString() === yesterday.toDateString()) {
      return `Вчера, ${now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}`;
    } else {
      return now.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  handleCardDrop(sourceColumnIndex, targetColumnIndex, cardId, insertIndex) {
    const state = this.storageManager.getState();

    if (
      !state.columns[sourceColumnIndex] ||
      !state.columns[targetColumnIndex]
    ) {
      return;
    }

    const sourceColumn = state.columns[sourceColumnIndex];
    const cardIndex = sourceColumn.cards.findIndex((c) => c.id === cardId);

    if (cardIndex === -1) return;

    const [cardData] = sourceColumn.cards.splice(cardIndex, 1);

    // Обновляем дату при перемещении
    cardData.date = this.getFormattedDate();

    const targetColumn = state.columns[targetColumnIndex];
    targetColumn.cards.splice(insertIndex, 0, cardData);

    this.renderColumns();
    this.storageManager.saveStateToStorage();
  }
}
