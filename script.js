// MarketPriceCalc v2.0

let catalog = {
    categories: []
};

let currentCheck = [];
let selectedItem = null;
let salesHistory = [];

// Load from localStorage
function loadData() {
    const savedCatalog = localStorage.getItem('marketCatalog');
    if (savedCatalog) {
        catalog = JSON.parse(savedCatalog);
    }
    
    const savedHistory = localStorage.getItem('salesHistory');
    if (savedHistory) {
        salesHistory = JSON.parse(savedHistory);
    }
    
    renderCatalog();
    renderCheck();
    renderHistory();
}

// Save to localStorage
function saveData() {
    localStorage.setItem('marketCatalog', JSON.stringify(catalog));
}

function saveHistory() {
    localStorage.setItem('salesHistory', JSON.stringify(salesHistory));
}

// Render catalog tree
function renderCatalog() {
    const container = document.getElementById('catalog-tree');
    container.innerHTML = '';

    if (catalog.categories.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#777; padding:20px;">Каталог пуст. Добавьте первую категорию.</p>';
        return;
    }

    catalog.categories.forEach((cat, catIndex) => {
        const catEl = document.createElement('div');
        catEl.className = 'category';
        catEl.innerHTML = `
            <span><i class="fas fa-folder"></i> ${cat.name}</span>
            <div class="actions">
                <button onclick="addSubcategory(${catIndex})" title="Добавить подкатегорию">+ Подкат.</button>
                <button onclick="editCategory(${catIndex})" title="Редактировать">✏️</button>
                <button onclick="deleteCategory(${catIndex})" title="Удалить" style="color:#e74c3c">🗑</button>
            </div>
        `;
        container.appendChild(catEl);

        if (cat.subcategories && cat.subcategories.length > 0) {
            cat.subcategories.forEach((sub, subIndex) => {
                const subEl = document.createElement('div');
                subEl.className = 'subcategory';
                subEl.innerHTML = `
                    <span><i class="fas fa-folder-open"></i> ${sub.name}</span>
                    <div class="actions">
                        <button onclick="addItem(${catIndex}, ${subIndex})" title="Добавить товар">+ Товар</button>
                        <button onclick="editSubcategory(${catIndex}, ${subIndex})" title="Редактировать">✏️</button>
                        <button onclick="deleteSubcategory(${catIndex}, ${subIndex})" title="Удалить" style="color:#e74c3c">🗑</button>
                    </div>
                `;
                container.appendChild(subEl);

                if (sub.items && sub.items.length > 0) {
                    sub.items.forEach((item, itemIndex) => {
                        const itemEl = document.createElement('div');
                        itemEl.className = 'item';
                        itemEl.innerHTML = `
                            <span>${item.name} — <strong>${item.price} ₽</strong> / ${item.unit}</span>
                            <div class="actions">
                                <button onclick="selectItem('${cat.name}', '${sub.name}', '${item.name}')" class="select-btn">Выбрать</button>
                                <button onclick="editItem(${catIndex}, ${subIndex}, ${itemIndex})" title="Редактировать">✏️</button>
                                <button onclick="deleteItem(${catIndex}, ${subIndex}, ${itemIndex})" title="Удалить" style="color:#e74c3c">🗑</button>
                            </div>
                        `;
                        container.appendChild(itemEl);
                    });
                }
            });
        }
    });
}

// Select item
window.selectItem = function(catName, subName, itemName) {
    for (let cat of catalog.categories) {
        if (cat.name === catName) {
            for (let sub of cat.subcategories) {
                if (sub.name === subName) {
                    selectedItem = sub.items.find(i => i.name === itemName);
                    if (selectedItem) {
                        document.getElementById('selected-product').textContent = `${catName} → ${subName} → ${selectedItem.name}`;
                        document.getElementById('unit-display').textContent = selectedItem.unit;
                        document.getElementById('unit-price-input').value = selectedItem.price;
                        document.getElementById('add-to-check-btn').disabled = false;
                        calculateTotal();
                        return;
                    }
                }
            }
        }
    }
};

window.updateSelectedPrice = function() {
    if (!selectedItem) return;
    const newPrice = parseFloat(document.getElementById('unit-price-input').value);
    if (!isNaN(newPrice)) {
        selectedItem.price = newPrice;
        calculateTotal();
    }
};

// Calculate total
function calculateTotal() {
    const qty = parseFloat(document.getElementById('quantity').value) || 0;
    if (!selectedItem) return;
    const total = (qty * selectedItem.price).toFixed(2);
    document.getElementById('total-price').textContent = `${total} ₽`;
}

// Add to check
document.getElementById('add-to-check-btn').addEventListener('click', () => {
    if (!selectedItem) return;
    const qty = parseFloat(document.getElementById('quantity').value) || 1;
    const total = qty * selectedItem.price;
    
    currentCheck.push({
        name: selectedItem.name,
        unit: selectedItem.unit,
        qty: qty,
        price: selectedItem.price,
        total: total
    });
    
    renderCheck();
    document.getElementById('quantity').value = 1;
});

function renderCheck() {
    const container = document.getElementById('check-list');
    container.innerHTML = '';
    let totalSum = 0;
    
    currentCheck.forEach((item, index) => {
        totalSum += item.total;
        const el = document.createElement('div');
        el.className = 'check-item';
        el.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                ${item.qty} ${item.unit} × ${item.price} ₽
            </div>
            <div style="text-align:right">
                <strong>${item.total.toFixed(2)} ₽</strong><br>
                <button onclick="removeFromCheck(${index})" style="color:red; font-size:0.9em">Удалить</button>
            </div>
        `;
        container.appendChild(el);
    });
    
    document.getElementById('check-total').textContent = `${totalSum.toFixed(2)} ₽`;
    document.getElementById('check-count').textContent = `(${currentCheck.length})`;
}

window.removeFromCheck = function(index) {
    currentCheck.splice(index, 1);
    renderCheck();
};

function renderHistory() {
    const container = document.getElementById('sales-history');
    container.innerHTML = '';
    
    if (salesHistory.length === 0) {
        container.innerHTML = '<p style="color:#777; text-align:center; padding:15px;">Пока нет продаж сегодня</p>';
        return;
    }
    
    salesHistory.forEach(sale => {
        const el = document.createElement('div');
        el.className = 'check-item';
        el.innerHTML = `
            <div>
                <strong>${sale.time}</strong> — ${sale.items} поз.
            </div>
            <div style="text-align:right; color:#27ae60;">
                <strong>${sale.total.toFixed(2)} ₽</strong>
            </div>
        `;
        container.appendChild(el);
    });
}

// Modal
let currentModalType = null;
let editingData = null;

function showModal(title, content) {
    document.getElementById('modal').style.display = 'block';
    const body = document.getElementById('modal-body');
    body.innerHTML = `
        <h3>${title}</h3>
        ${content}
        <div style="margin-top:25px; text-align:right">
            <button onclick="closeModal()" style="margin-right:12px; padding:10px 20px">Отмена</button>
            <button onclick="saveModalData()" class="primary-btn" style="width:auto; padding:10px 25px">Сохранить</button>
        </div>
    `;
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

window.closeModal = closeModal;

function saveModalData() {
    const nameInput = document.getElementById('modal-name');
    const priceInput = document.getElementById('modal-price');
    const unitInput = document.getElementById('modal-unit');
    
    const name = nameInput ? nameInput.value.trim() : '';
    const price = priceInput ? parseFloat(priceInput.value) : null;
    const unit = unitInput ? unitInput.value.trim() : '';

    if (!name) {
        alert('Название обязательно!');
        return;
    }

    if (currentModalType === 'add-category' || currentModalType === 'edit-category') {
        if (currentModalType === 'add-category') {
            catalog.categories.push({ name: name, subcategories: [] });
        } else {
            catalog.categories[editingData.catIndex].name = name;
        }
    } 
    else if (currentModalType === 'add-subcategory' || currentModalType === 'edit-subcategory') {
        const cat = catalog.categories[editingData.catIndex];
        if (currentModalType === 'add-subcategory') {
            cat.subcategories.push({ name: name, items: [] });
        } else {
            cat.subcategories[editingData.subIndex].name = name;
        }
    } 
    else if ((currentModalType === 'add-item' || currentModalType === 'edit-item') && price !== null && unit) {
        const sub = catalog.categories[editingData.catIndex].subcategories[editingData.subIndex];
        if (currentModalType === 'add-item') {
            sub.items.push({ name: name, unit: unit, price: price });
        } else {
            const item = sub.items[editingData.itemIndex];
            item.name = name;
            item.unit = unit;
            item.price = price;
        }
    }

    saveData();
    renderCatalog();
    closeModal();
}

// CRUD
window.addSubcategory = function(catIndex) {
    currentModalType = 'add-subcategory';
    editingData = { catIndex };
    showModal('Новая подкатегория', `<input type="text" id="modal-name" placeholder="Название подкатегории" style="width:100%; padding:12px; font-size:18px;">`);
};

window.addItem = function(catIndex, subIndex) {
    currentModalType = 'add-item';
    editingData = { catIndex, subIndex };
    showModal('Новый товар', `
        <input type="text" id="modal-name" placeholder="Название товара" style="width:100%; padding:12px; font-size:18px; margin-bottom:10px;">
        <input type="number" id="modal-price" placeholder="Цена" step="0.01" style="width:100%; padding:12px; font-size:18px; margin-bottom:10px;">
        <input type="text" id="modal-unit" placeholder="Единица (кг, шт, л...)" style="width:100%; padding:12px; font-size:18px;">
    `);
};

window.editCategory = function(catIndex) {
    currentModalType = 'edit-category';
    editingData = { catIndex };
    const cat = catalog.categories[catIndex];
    showModal('Редактировать категорию', `<input type="text" id="modal-name" value="${cat.name}" style="width:100%; padding:12px; font-size:18px;">`);
};

window.editSubcategory = function(catIndex, subIndex) {
    currentModalType = 'edit-subcategory';
    editingData = { catIndex, subIndex };
    const sub = catalog.categories[catIndex].subcategories[subIndex];
    showModal('Редактировать подкатегорию', `<input type="text" id="modal-name" value="${sub.name}" style="width:100%; padding:12px; font-size:18px;">`);
};

window.editItem = function(catIndex, subIndex, itemIndex) {
    currentModalType = 'edit-item';
    editingData = { catIndex, subIndex, itemIndex };
    const item = catalog.categories[catIndex].subcategories[subIndex].items[itemIndex];
    showModal('Редактировать товар', `
        <input type="text" id="modal-name" value="${item.name}" style="width:100%; padding:12px; font-size:18px; margin-bottom:10px;">
        <input type="number" id="modal-price" value="${item.price}" step="0.01" style="width:100%; padding:12px; font-size:18px; margin-bottom:10px;">
        <input type="text" id="modal-unit" value="${item.unit}" style="width:100%; padding:12px; font-size:18px;">
    `);
};

window.deleteCategory = function(catIndex) {
    if (confirm('Удалить категорию и всё внутри?')) {
        catalog.categories.splice(catIndex, 1);
        saveData();
        renderCatalog();
    }
};

window.deleteSubcategory = function(catIndex, subIndex) {
    if (confirm('Удалить подкатегорию?')) {
        catalog.categories[catIndex].subcategories.splice(subIndex, 1);
        saveData();
        renderCatalog();
    }
};

window.deleteItem = function(catIndex, subIndex, itemIndex) {
    if (confirm('Удалить товар?')) {
        catalog.categories[catIndex].subcategories[subIndex].items.splice(itemIndex, 1);
        saveData();
        renderCatalog();
    }
};

// Event listeners
document.getElementById('add-category-btn').addEventListener('click', () => {
    currentModalType = 'add-category';
    editingData = null;
    showModal('Новая категория', `<input type="text" id="modal-name" placeholder="Название категории" style="width:100%; padding:12px; font-size:18px;">`);
});

document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    document.getElementById('theme-toggle').innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

document.getElementById('export-btn').addEventListener('click', () => {
    const dataStr = JSON.stringify(catalog, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = 'market_catalog.json';
    link.click();
});

document.getElementById('import-btn').addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = function(ev) {
            try {
                catalog = JSON.parse(ev.target.result);
                saveData();
                renderCatalog();
                alert('Каталог загружен!');
            } catch(e) { alert('Ошибка файла'); }
        };
        reader.readAsText(file);
    };
    input.click();
});

document.getElementById('clear-all-btn').addEventListener('click', () => {
    if (confirm('Очистить ВСЁ?')) {
        catalog = { categories: [] };
        currentCheck = [];
        salesHistory = [];
        localStorage.clear();
        renderCatalog();
        renderCheck();
        renderHistory();
    }
});

document.getElementById('clear-check-btn').addEventListener('click', () => {
    if (confirm('Очистить текущий чек?')) {
        currentCheck = [];
        renderCheck();
    }
});

document.getElementById('new-check-btn').addEventListener('click', () => {
    if (currentCheck.length > 0) {
        const total = currentCheck.reduce((sum, item) => sum + item.total, 0);
        salesHistory.push({
            time: new Date().toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'}),
            items: currentCheck.length,
            total: total
        });
        saveHistory();
        renderHistory();
    }
    currentCheck = [];
    renderCheck();
});

document.getElementById('quantity').addEventListener('input', calculateTotal);

// Init
loadData();

// Demo data
if (catalog.categories.length === 0) {
    catalog.categories = [ /* demo data as before */ ];
    saveData();
    renderCatalog();
}