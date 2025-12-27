// Управление пользователями через Firebase Auth
async function registerUser(name, email, password) {
    try {
        // Создаем пользователя в Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Сохраняем дополнительную информацию в Firestore
        await db.collection('users').doc(user.uid).set({
            name: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        return { success: true };
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        
        // Возвращаем детальную информацию об ошибке
        let errorMessage = 'Ошибка регистрации';
        
        if (error.code) {
            switch(error.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'Этот email уже используется';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Неверный формат email';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage = 'Операция не разрешена. Проверьте настройки Firebase';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Пароль слишком слабый (минимум 6 символов)';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Ошибка сети. Проверьте подключение к интернету';
                    break;
                default:
                    errorMessage = error.message || 'Ошибка регистрации';
            }
        } else if (error.message) {
            errorMessage = error.message;
        }
        
        return { success: false, error: errorMessage, code: error.code };
    }
}

async function loginUser(email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Получаем дополнительную информацию из Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        const userData = userDoc.data();

        // Сохраняем в localStorage для быстрого доступа
        localStorage.setItem('currentUser', JSON.stringify({
            uid: user.uid,
            name: userData?.name || '',
            email: user.email
        }));

        return { success: true };
    } catch (error) {
        console.error('Ошибка входа:', error);
        
        // Возвращаем детальную информацию об ошибке
        let errorMessage = 'Ошибка входа';
        
        if (error.code) {
            switch(error.code) {
                case 'auth/user-not-found':
                    errorMessage = 'Пользователь с таким email не найден';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Неверный пароль';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Неверный формат email';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'Аккаунт заблокирован';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Ошибка сети. Проверьте подключение к интернету';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Слишком много попыток. Попробуйте позже';
                    break;
                default:
                    errorMessage = error.message || 'Ошибка входа';
            }
        } else if (error.message) {
            errorMessage = error.message;
        }
        
        return { success: false, error: errorMessage, code: error.code };
    }
}

function logoutUser() {
    auth.signOut().then(() => {
        localStorage.removeItem('currentUser');
    }).catch(error => {
        console.error('Ошибка выхода:', error);
    });
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function checkAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Слушатель изменения состояния авторизации
auth.onAuthStateChanged((user) => {
    if (user) {
        // Пользователь авторизован
        db.collection('users').doc(user.uid).get().then(doc => {
            if (doc.exists) {
                const userData = doc.data();
                localStorage.setItem('currentUser', JSON.stringify({
                    uid: user.uid,
                    name: userData.name || '',
                    email: user.email
                }));
            }
        });
    } else {
        // Пользователь не авторизован
        localStorage.removeItem('currentUser');
    }
});

// CRUD операции для товаров через Firestore
async function getProducts() {
    try {
        const snapshot = await db.collection('products').orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        return [];
    }
}

async function addProduct(product) {
    try {
        const docRef = await db.collection('products').add({
            ...product,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { id: docRef.id, ...product };
    } catch (error) {
        console.error('Ошибка добавления товара:', error);
        throw error;
    }
}

async function updateProduct(id, updatedProduct) {
    try {
        await db.collection('products').doc(id).update(updatedProduct);
        return { id, ...updatedProduct };
    } catch (error) {
        console.error('Ошибка обновления товара:', error);
        throw error;
    }
}

async function deleteProduct(id) {
    try {
        await db.collection('products').doc(id).delete();
    } catch (error) {
        console.error('Ошибка удаления товара:', error);
        throw error;
    }
}

// CRUD операции для ингредиентов через Firestore
async function getIngredients() {
    try {
        const snapshot = await db.collection('ingredients').orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки ингредиентов:', error);
        return [];
    }
}

async function addIngredient(ingredient) {
    try {
        const docRef = await db.collection('ingredients').add({
            ...ingredient,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { id: docRef.id, ...ingredient };
    } catch (error) {
        console.error('Ошибка добавления ингредиента:', error);
        throw error;
    }
}

async function updateIngredient(id, updatedIngredient) {
    try {
        await db.collection('ingredients').doc(id).update(updatedIngredient);
        return { id, ...updatedIngredient };
    } catch (error) {
        console.error('Ошибка обновления ингредиента:', error);
        throw error;
    }
}

async function deleteIngredient(id) {
    try {
        await db.collection('ingredients').doc(id).delete();
    } catch (error) {
        console.error('Ошибка удаления ингредиента:', error);
        throw error;
    }
}

// CRUD операции для точек выезда через Firestore
async function getLocations() {
    try {
        // Пробуем загрузить с сортировкой, если не получится - без сортировки
        let snapshot;
        try {
            snapshot = await db.collection('locations').orderBy('createdAt', 'desc').get();
        } catch (orderError) {
            // Если ошибка с сортировкой, загружаем без неё
            console.warn('Не удалось отсортировать по createdAt, загружаем без сортировки:', orderError);
            snapshot = await db.collection('locations').get();
        }
        
        const locations = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        // Сортируем вручную по дате, если есть
        return locations.sort((a, b) => {
            const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.date || 0);
            const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.date || 0);
            return dateB - dateA;
        });
    } catch (error) {
        console.error('Ошибка загрузки точек выезда:', error);
        return [];
    }
}

async function addLocation(location) {
    try {
        const docRef = await db.collection('locations').add({
            ...location,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { id: docRef.id, ...location };
    } catch (error) {
        console.error('Ошибка добавления точки выезда:', error);
        throw error;
    }
}

async function updateLocation(id, updatedLocation) {
    try {
        await db.collection('locations').doc(id).update(updatedLocation);
        return { id, ...updatedLocation };
    } catch (error) {
        console.error('Ошибка обновления точки выезда:', error);
        throw error;
    }
}

async function deleteLocation(id) {
    try {
        await db.collection('locations').doc(id).delete();
    } catch (error) {
        console.error('Ошибка удаления точки выезда:', error);
        throw error;
    }
}

// CRUD операции для выручки через Firestore
async function getRevenue() {
    try {
        const snapshot = await db.collection('revenue').orderBy('date', 'desc').get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки выручки:', error);
        return [];
    }
}

async function addRevenue(revenueItem) {
    try {
        const docRef = await db.collection('revenue').add({
            ...revenueItem,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { id: docRef.id, ...revenueItem };
    } catch (error) {
        console.error('Ошибка добавления выручки:', error);
        throw error;
    }
}

async function updateRevenue(id, updatedRevenue) {
    try {
        await db.collection('revenue').doc(id).update(updatedRevenue);
        return { id, ...updatedRevenue };
    } catch (error) {
        console.error('Ошибка обновления выручки:', error);
        throw error;
    }
}

async function deleteRevenue(id) {
    try {
        await db.collection('revenue').doc(id).delete();
    } catch (error) {
        console.error('Ошибка удаления выручки:', error);
        throw error;
    }
}

// CRUD операции для сотрудников через Firestore
async function getEmployees() {
    try {
        const snapshot = await db.collection('employees').orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Ошибка загрузки сотрудников:', error);
        return [];
    }
}

async function addEmployee(employee) {
    try {
        const docRef = await db.collection('employees').add({
            ...employee,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return { id: docRef.id, ...employee };
    } catch (error) {
        console.error('Ошибка добавления сотрудника:', error);
        throw error;
    }
}

async function updateEmployee(id, updatedEmployee) {
    try {
        await db.collection('employees').doc(id).update(updatedEmployee);
        return { id, ...updatedEmployee };
    } catch (error) {
        console.error('Ошибка обновления сотрудника:', error);
        throw error;
    }
}

async function deleteEmployee(id) {
    try {
        await db.collection('employees').doc(id).delete();
    } catch (error) {
        console.error('Ошибка удаления сотрудника:', error);
        throw error;
    }
}
