const textarea = document.querySelector('.notes__new-textarea');
const errorText = document.querySelector('.notes__new-error-text');
const noteBtn = document.querySelector('.notes__new-btn');
const emptyInfo = document.querySelector('.notes__empty');
const cardsWrapper = document.querySelector('.notes__cards-wrapper');
const headerCount = document.querySelector('.header__count');

const STORAGE_KEY = 'notes-app:items';

function loadCards() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(saved);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.filter((card) => {
    return (
      card !== null &&
      typeof card === 'object' &&
      typeof card.id === 'string' &&
      typeof card.title === 'string' &&
      typeof card.date === 'string'
    );
  });
}

let cards = loadCards();

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function toggleEmptyState() {
  if (cardsWrapper.children.length === 0) {
    emptyInfo.style.display = 'flex';
  } else {
    emptyInfo.style.display = 'none';
  }
}

function renderCards() {
  cardsWrapper.innerHTML = '';

  cards.forEach((card) => {
    const cardArticle = document.createElement('article');
    
    cardArticle.classList.add('notes__card');
    cardArticle.dataset.id = card.id;

    const cardTitle = document.createElement('h2');
    cardTitle.classList.add('notes__card-heading');
    cardTitle.textContent = card.title;

    const cardDate = document.createElement('span');
    cardDate.classList.add('notes__card-date');
    cardDate.textContent = card.date;

    const btnWrapper = document.createElement('div');
    btnWrapper.classList.add('notes__card-btn-wrapper');

    const btnEdit = document.createElement('button');
    btnEdit.classList.add('notes__btn-edit');
    btnEdit.setAttribute('type', 'button');
    btnEdit.textContent = 'Изменить';

    const btnDelete = document.createElement('button');
    btnDelete.classList.add('notes__btn-delete');
    btnDelete.setAttribute('type', 'button');
    btnDelete.textContent = 'Удалить';

    btnWrapper.append(btnEdit, btnDelete);
    cardArticle.append(cardTitle, cardDate, btnWrapper);
    cardsWrapper.append(cardArticle);
  });
  headerCount.textContent = `Всего: ${cards.length}`
  toggleEmptyState();
}

textarea.addEventListener('input', () => {
  textarea.classList.remove('error');
  errorText.style.display = 'none';
});

noteBtn.addEventListener('click', () => {
  const textareaValue = textarea.value.trim();

  if (textareaValue === '') {
    textarea.classList.add('error');
    errorText.style.display = 'block';
    return;
  }

  const now = new Date()
    .toLocaleString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
    .replace(',', '');

  const newCard = {
    id: crypto.randomUUID(),
    title: textareaValue,
    date: now,
  };

  cards.push(newCard);
  saveCards();
  renderCards();

  textarea.value = '';
});

function editNote(title, id) {
  cards.forEach((card) => {
    if (card.id === id) {
      card.title = title;
    }
  });
  saveCards();
  renderCards();
}

cardsWrapper.addEventListener('click', (event) => {
  if (event.target.classList.contains('notes__btn-delete')) {
    const cardElement = event.target.closest('.notes__card');
    const cardId = cardElement.dataset.id;

    cards = cards.filter((card) => card.id !== cardId);

    saveCards();
    renderCards();
  }

  if (event.target.classList.contains('notes__btn-edit')) {
    const cardElement = event.target.closest('.notes__card');
    cardElement.classList.add('edit');

    const noteName = cardElement.querySelector('.notes__card-heading');
    noteName.style.display = 'none';

    const noteDate = cardElement.querySelector('.notes__card-date');
    noteDate.style.display = 'none';

    const editName = document.createElement('h2');
    editName.classList.add('notes__card-edit-heading');
    editName.textContent = 'Изменить заметку';
    cardElement.append(editName);

    const editTextarea = document.createElement('textarea');
    editTextarea.classList.add('notes__new-textarea');
    editTextarea.value = noteName.textContent;
    cardElement.append(editTextarea);

    const noteBtnWrapper = cardElement.querySelector('.notes__card-btn-wrapper');
    noteBtnWrapper.style.display = 'none';

    const editBtnWrapper = document.createElement('div');
    editBtnWrapper.classList.add('notes__edit-dtn-wrapper');
    cardElement.append(editBtnWrapper);

    const saveBtn = document.createElement('button');
    saveBtn.setAttribute('type', 'button');
    saveBtn.classList.add('notes__card-save-btn');
    saveBtn.textContent = 'Сохранить';

    const cancelBtn = document.createElement('button');
    cancelBtn.setAttribute('type', 'button');
    cancelBtn.classList.add('notes__card-cancel-btn');
    cancelBtn.textContent = 'Отмена';

    editBtnWrapper.append(cancelBtn, saveBtn);
  }

  if (event.target.classList.contains('notes__card-save-btn')) {
    const cardElement = event.target.closest('.notes__card');
    const cardId = cardElement.dataset.id;
    const editTextarea = cardElement.querySelector('.notes__new-textarea');
    const newTitle = editTextarea.value.trim();

    if (newTitle === '') {
      editTextarea.classList.add('error');
      return;
    }

    editNote(newTitle, cardId);
  }

  if(event.target.classList.contains('notes__card-cancel-btn')) {
    renderCards();
  }
});

renderCards();
