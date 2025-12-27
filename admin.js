// Проверка авторизации при загрузке страницы
document.addEventListener('DOMContentLoaded', async function() {
    if (!checkAuth()) {
        return;
    }

    // Инициализация вкладок
    initTabs();
    
    // Загрузка данных
    await loadAllData();

    // Обработчик выхода
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('Вы уверены, что хотите выйти?')) {
            logoutUser();
            window.location.href = 'login.html';
        }
    });

    // Обработчики форм
    initForms();
});

// Инициализация вкладок
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const targetTab = this.getAttribute('data-tab');

            // Удаляем активный класс у всех кнопок и контента
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Добавляем активный класс к выбранной кнопке и контенту
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            // Перезагружаем данные для активной вкладки
            await loadTabData(targetTab);
        });
    });
}

// Загрузка всех данных
async function loadAllData() {
    await loadTabData('products');
}

// Загрузка данных для конкретной вкладки
async function loadTabData(tab) {
    switch(tab) {
        case 'products':
            await loadProducts();
            break;
        case 'ingredients':
            await loadIngredients();
            break;
        case 'locations':
            await loadLocations();
            break;
        case 'revenue':
            await loadRevenue();
            break;
        case 'employees':
            await loadEmployees();
            break;
    }
}

// Загрузка товаров
async function loadProducts() {
    try {
        const products = await getProducts();
        const tbody = document.getElementById('productsTable');
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">Товары не добавлены</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>
                    ${product.imageUrl ? `
                        <img src="${product.imageUrl}" alt="${product.name}" class="table-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\'%3E%3Crect fill=\'%23ddd\' width=\'100\' height=\'100\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\'%3EНет фото%3C/text%3E%3C/svg%3E'">
                    ` : '<span class="no-image">Нет фото</span>'}
                </td>
                <td>${product.name}</td>
                <td>${product.description || '-'}</td>
                <td>${product.price} ₽</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="editProduct('${product.id}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProductItem('${product.id}')">Удалить</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        document.getElementById('productsTable').innerHTML = '<tr><td colspan="6" class="no-data">Ошибка загрузки данных</td></tr>';
    }
}

// Загрузка ингредиентов
async function loadIngredients() {
    try {
        const ingredients = await getIngredients();
        const tbody = document.getElementById('ingredientsTable');
        
        if (ingredients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">Ингредиенты не добавлены</td></tr>';
            return;
        }

        tbody.innerHTML = ingredients.map(ingredient => `
            <tr>
                <td>${ingredient.id}</td>
                <td>${ingredient.name}</td>
                <td>${ingredient.unit}</td>
                <td>${ingredient.quantity}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="editIngredient('${ingredient.id}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteIngredientItem('${ingredient.id}')">Удалить</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки ингредиентов:', error);
        document.getElementById('ingredientsTable').innerHTML = '<tr><td colspan="5" class="no-data">Ошибка загрузки данных</td></tr>';
    }
}

// Загрузка точек выезда
async function loadLocations() {
    try {
        console.log('Начало загрузки локаций...');
        const locations = await getLocations();
        console.log('Загружено локаций:', locations.length, locations);
        
        const tbody = document.getElementById('locationsTable');
        
        if (!tbody) {
            console.error('Элемент locationsTable не найден!');
            return;
        }
        
        if (locations.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">Точки выезда не добавлены</td></tr>';
            return;
        }

        tbody.innerHTML = locations.map(location => {
            // Экранируем специальные символы для безопасности
            const safeAddress = String(location.address || '').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
            const safeDate = String(location.date || '-');
            const safeTime = String(location.time || '-');
            const safeImageUrl = String(location.imageUrl || '').replace(/"/g, '&quot;');
            const safeId = String(location.id);
            
            return `
            <tr>
                <td>${safeId}</td>
                <td>
                    ${safeImageUrl ? `
                        <img src="${safeImageUrl}" alt="${safeAddress}" class="table-image" onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23ddd%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22%3EНет фото%3C/text%3E%3C/svg%3E';">
                    ` : '<span class="no-image">Нет фото</span>'}
                </td>
                <td>${safeAddress}</td>
                <td>${safeDate}</td>
                <td>${safeTime}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="editLocation('${safeId}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteLocationItem('${safeId}')">Удалить</button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');
        
        console.log('Локации успешно отображены');
    } catch (error) {
        console.error('Ошибка загрузки точек выезда:', error);
        console.error('Детали ошибки:', error.message, error.stack);
        const tbody = document.getElementById('locationsTable');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="6" class="no-data">Ошибка загрузки данных: ${error.message}</td></tr>`;
        }
    }
}

// Загрузка выручки
async function loadRevenue() {
    try {
        const revenue = await getRevenue();
        const tbody = document.getElementById('revenueTable');
        
        if (revenue.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="no-data">Записи о выручке не добавлены</td></tr>';
            return;
        }

        tbody.innerHTML = revenue.map(item => `
            <tr>
                <td>${item.id}</td>
                <td>${item.date}</td>
                <td>${item.amount} ₽</td>
                <td>${item.location}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="editRevenue('${item.id}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteRevenueItem('${item.id}')">Удалить</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки выручки:', error);
        document.getElementById('revenueTable').innerHTML = '<tr><td colspan="5" class="no-data">Ошибка загрузки данных</td></tr>';
    }
}

// Загрузка сотрудников
async function loadEmployees() {
    try {
        const employees = await getEmployees();
        const tbody = document.getElementById('employeesTable');
        
        if (employees.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">Сотрудники не добавлены</td></tr>';
            return;
        }

        tbody.innerHTML = employees.map(employee => `
            <tr>
                <td>${employee.id}</td>
                <td>${employee.name}</td>
                <td>${employee.position}</td>
                <td>${employee.phone}</td>
                <td>${employee.email}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="editEmployee('${employee.id}')">Редактировать</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteEmployeeItem('${employee.id}')">Удалить</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки сотрудников:', error);
        document.getElementById('employeesTable').innerHTML = '<tr><td colspan="6" class="no-data">Ошибка загрузки данных</td></tr>';
    }
}

// Модальные окна - Товары
async function openProductModal(id = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');
    
    form.reset();
    document.getElementById('productId').value = '';
    
    if (id) {
        try {
            const products = await getProducts();
            const product = products.find(p => p.id === id);
            if (product) {
                title.textContent = 'Редактировать товар';
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productDescription').value = product.description || '';
                document.getElementById('productPrice').value = product.price;
                document.getElementById('productImage').value = product.imageUrl || '';
            }
        } catch (error) {
            console.error('Ошибка загрузки товара:', error);
        }
    } else {
        title.textContent = 'Добавить товар';
    }
    
    modal.classList.add('active');
}

function editProduct(id) {
    openProductModal(id);
}

async function deleteProductItem(id) {
    if (confirm('Вы уверены, что хотите удалить этот товар?')) {
        try {
            await deleteProduct(id);
            await loadProducts();
        } catch (error) {
            console.error('Ошибка удаления товара:', error);
            alert('Ошибка при удалении товара');
        }
    }
}

// Модальные окна - Ингредиенты
async function openIngredientModal(id = null) {
    const modal = document.getElementById('ingredientModal');
    const form = document.getElementById('ingredientForm');
    const title = document.getElementById('ingredientModalTitle');
    
    form.reset();
    document.getElementById('ingredientId').value = '';
    
    if (id) {
        try {
            const ingredients = await getIngredients();
            const ingredient = ingredients.find(i => i.id === id);
            if (ingredient) {
                title.textContent = 'Редактировать ингредиент';
                document.getElementById('ingredientId').value = ingredient.id;
                document.getElementById('ingredientName').value = ingredient.name;
                document.getElementById('ingredientUnit').value = ingredient.unit;
                document.getElementById('ingredientQuantity').value = ingredient.quantity;
            }
        } catch (error) {
            console.error('Ошибка загрузки ингредиента:', error);
        }
    } else {
        title.textContent = 'Добавить ингредиент';
    }
    
    modal.classList.add('active');
}

function editIngredient(id) {
    openIngredientModal(id);
}

async function deleteIngredientItem(id) {
    if (confirm('Вы уверены, что хотите удалить этот ингредиент?')) {
        try {
            await deleteIngredient(id);
            await loadIngredients();
        } catch (error) {
            console.error('Ошибка удаления ингредиента:', error);
            alert('Ошибка при удалении ингредиента');
        }
    }
}

// Модальные окна - Точки выезда
async function openLocationModal(id = null) {
    const modal = document.getElementById('locationModal');
    const form = document.getElementById('locationForm');
    const title = document.getElementById('locationModalTitle');
    
    form.reset();
    document.getElementById('locationId').value = '';
    
    if (id) {
        try {
            const locations = await getLocations();
            const location = locations.find(l => l.id === id);
            if (location) {
                title.textContent = 'Редактировать точку выезда';
                document.getElementById('locationId').value = location.id;
                document.getElementById('locationAddress').value = location.address;
                document.getElementById('locationDate').value = location.date;
                document.getElementById('locationTime').value = location.time;
                document.getElementById('locationImage').value = location.imageUrl || '';
            }
        } catch (error) {
            console.error('Ошибка загрузки точки выезда:', error);
        }
    } else {
        title.textContent = 'Добавить точку выезда';
    }
    
    modal.classList.add('active');
}

function editLocation(id) {
    openLocationModal(id);
}

async function deleteLocationItem(id) {
    if (confirm('Вы уверены, что хотите удалить эту точку выезда?')) {
        try {
            await deleteLocation(id);
            await loadLocations();
        } catch (error) {
            console.error('Ошибка удаления точки выезда:', error);
            alert('Ошибка при удалении точки выезда');
        }
    }
}

// Модальные окна - Выручка
async function openRevenueModal(id = null) {
    const modal = document.getElementById('revenueModal');
    const form = document.getElementById('revenueForm');
    const title = document.getElementById('revenueModalTitle');
    
    form.reset();
    document.getElementById('revenueId').value = '';
    
    if (id) {
        try {
            const revenue = await getRevenue();
            const revenueItem = revenue.find(r => r.id === id);
            if (revenueItem) {
                title.textContent = 'Редактировать запись о выручке';
                document.getElementById('revenueId').value = revenueItem.id;
                document.getElementById('revenueDate').value = revenueItem.date;
                document.getElementById('revenueAmount').value = revenueItem.amount;
                document.getElementById('revenueLocation').value = revenueItem.location;
            }
        } catch (error) {
            console.error('Ошибка загрузки выручки:', error);
        }
    } else {
        title.textContent = 'Добавить запись о выручке';
    }
    
    modal.classList.add('active');
}

function editRevenue(id) {
    openRevenueModal(id);
}

async function deleteRevenueItem(id) {
    if (confirm('Вы уверены, что хотите удалить эту запись о выручке?')) {
        try {
            await deleteRevenue(id);
            await loadRevenue();
        } catch (error) {
            console.error('Ошибка удаления выручки:', error);
            alert('Ошибка при удалении записи о выручке');
        }
    }
}

// Модальные окна - Сотрудники
async function openEmployeeModal(id = null) {
    const modal = document.getElementById('employeeModal');
    const form = document.getElementById('employeeForm');
    const title = document.getElementById('employeeModalTitle');
    
    form.reset();
    document.getElementById('employeeId').value = '';
    
    if (id) {
        try {
            const employees = await getEmployees();
            const employee = employees.find(e => e.id === id);
            if (employee) {
                title.textContent = 'Редактировать сотрудника';
                document.getElementById('employeeId').value = employee.id;
                document.getElementById('employeeName').value = employee.name;
                document.getElementById('employeePosition').value = employee.position;
                document.getElementById('employeePhone').value = employee.phone;
                document.getElementById('employeeEmail').value = employee.email;
            }
        } catch (error) {
            console.error('Ошибка загрузки сотрудника:', error);
        }
    } else {
        title.textContent = 'Добавить сотрудника';
    }
    
    modal.classList.add('active');
}

function editEmployee(id) {
    openEmployeeModal(id);
}

async function deleteEmployeeItem(id) {
    if (confirm('Вы уверены, что хотите удалить этого сотрудника?')) {
        try {
            await deleteEmployee(id);
            await loadEmployees();
        } catch (error) {
            console.error('Ошибка удаления сотрудника:', error);
            alert('Ошибка при удалении сотрудника');
        }
    }
}

// Закрытие модального окна
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Закрытие модального окна при клике вне его
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    });
}

// Инициализация форм
function initForms() {
    // Форма товара
    document.getElementById('productForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const id = document.getElementById('productId').value;
        const product = {
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            imageUrl: document.getElementById('productImage').value.trim() || null
        };

        try {
            if (id) {
                await updateProduct(id, product);
            } else {
                await addProduct(product);
            }
            closeModal('productModal');
            await loadProducts();
        } catch (error) {
            console.error('Ошибка сохранения товара:', error);
            alert('Ошибка при сохранении товара');
        }
    });

    // Форма ингредиента
    document.getElementById('ingredientForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const id = document.getElementById('ingredientId').value;
        const ingredient = {
            name: document.getElementById('ingredientName').value,
            unit: document.getElementById('ingredientUnit').value,
            quantity: parseFloat(document.getElementById('ingredientQuantity').value)
        };

        try {
            if (id) {
                await updateIngredient(id, ingredient);
            } else {
                await addIngredient(ingredient);
            }
            closeModal('ingredientModal');
            await loadIngredients();
        } catch (error) {
            console.error('Ошибка сохранения ингредиента:', error);
            alert('Ошибка при сохранении ингредиента');
        }
    });

    // Форма точки выезда
    document.getElementById('locationForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const id = document.getElementById('locationId').value;
        const location = {
            address: document.getElementById('locationAddress').value,
            date: document.getElementById('locationDate').value,
            time: document.getElementById('locationTime').value,
            imageUrl: document.getElementById('locationImage').value.trim() || null
        };

        try {
            if (id) {
                await updateLocation(id, location);
            } else {
                await addLocation(location);
            }
            closeModal('locationModal');
            await loadLocations();
        } catch (error) {
            console.error('Ошибка сохранения точки выезда:', error);
            alert('Ошибка при сохранении точки выезда');
        }
    });

    // Форма выручки
    document.getElementById('revenueForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const id = document.getElementById('revenueId').value;
        const revenue = {
            date: document.getElementById('revenueDate').value,
            amount: parseFloat(document.getElementById('revenueAmount').value),
            location: document.getElementById('revenueLocation').value
        };

        try {
            if (id) {
                await updateRevenue(id, revenue);
            } else {
                await addRevenue(revenue);
            }
            closeModal('revenueModal');
            await loadRevenue();
        } catch (error) {
            console.error('Ошибка сохранения выручки:', error);
            alert('Ошибка при сохранении выручки');
        }
    });

    // Форма сотрудника
    document.getElementById('employeeForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const id = document.getElementById('employeeId').value;
        const employee = {
            name: document.getElementById('employeeName').value,
            position: document.getElementById('employeePosition').value,
            phone: document.getElementById('employeePhone').value,
            email: document.getElementById('employeeEmail').value
        };

        try {
            if (id) {
                await updateEmployee(id, employee);
            } else {
                await addEmployee(employee);
            }
            closeModal('employeeModal');
            await loadEmployees();
        } catch (error) {
            console.error('Ошибка сохранения сотрудника:', error);
            alert('Ошибка при сохранении сотрудника');
        }
    });
}
