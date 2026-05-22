# 🐕 DogBreedersHub - Гайд по запуску с MongoDB

## Быстрый старт (5 минут)

### Шаг 1: Установка MongoDB

**Для Windows:**
1. Скачайте MongoDB с https://www.mongodb.com/try/download/community
2. Запустите установщик и следуйте инструкциям
3. MongoDB будет автоматически запущена как сервис

**Для macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Для Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

### Шаг 2: Установка зависимостей Backend

```bash
cd backend
npm install
```

### Шаг 3: Запуск Backend

**Разработка (с автоперезагрузкой):**
```bash
npm run dev
```

**Или обычный запуск:**
```bash
npm start
```

Вы должны увидеть:
```
✓ MongoDB подключена
🚀 Сервер запущен на http://localhost:5000
```

### Шаг 4: Инициализация базы данных

В новом терминале (в папке backend):
```bash
npm run seed
```

Вы должны увидеть:
```
🎉 База данных успешно инициализирована!

📋 Тестовые аккаунты:
   - Email: maria@example.com (Пользователь)
   - Email: owner@kennelalpha.de (Владелец питомника)
   - Email: moderator@dogbreedershub.ru (Модератор)
   - Пароль для всех: password123
```

### Шаг 5: Откройте Frontend

```bash
python -m http.server 8000
```

Откройте http://localhost:8000 в браузере

---

## Интеграция Frontend с Backend

### Включите api-helper.js в ваши HTML файлы

**В начало файла index.html (перед другими скриптами):**

```html
<script src="api-helper.js"></script>
```

### Пример: Обновление страницы входа

**accounts/login.html:**

```html
<form id="loginForm">
  <input type="email" id="email" placeholder="Email" required>
  <input type="password" id="password" placeholder="Пароль" required>
  <button type="submit">Войти</button>
</form>

<script src="../api-helper.js"></script>
<script>
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const result = await authAPI.login(email, password);
    
    if (result.token) {
      alert('Вы успешно вошли!');
      // Сохран токен автоматически
      // Перейти на другую страницу
      window.location.href = 'dashboards/user-dashboard.html';
    } else {
      alert('Ошибка входа: ' + result.message);
    }
  });
</script>
```

### Пример: Загрузка питомников

**index.html:**

```html
<div id="kennelsList"></div>

<script src="api-helper.js"></script>
<script>
  async function loadKennels() {
    const kennels = await kennelsAPI.getAll({ status: 'approved' });
    const container = document.getElementById('kennelsList');
    
    kennels.forEach(kennel => {
      const html = `
        <div class="kennel-card">
          <h3>${kennel.name}</h3>
          <p>${kennel.description}</p>
          <p>Рейтинг: ${kennel.rating} ⭐</p>
          <a href="kennels/kennel-1.html?id=${kennel._id}">Подробнее</a>
        </div>
      `;
      container.innerHTML += html;
    });
  }
  
  loadKennels();
</script>
```

### Пример: Создание питомника

```javascript
async function createKennel() {
  const kennelData = {
    name: 'My Kennel',
    description: 'Питомник хорошо известных собак',
    location: {
      country: 'Russia',
      city: 'Moscow',
      address: 'ul. Example 123'
    },
    contact: {
      email: 'info@mykennel.ru',
      phone: '+7-999-123-45-67'
    },
    breeds: ['German Shepherd', 'Labrador']
  };

  // Нужно быть залогиненным и иметь роль 'owner'
  const result = await kennelsAPI.create(kennelData);
  
  if (result._id) {
    console.log('✅ Питомник создан:', result._id);
  } else {
    console.error('❌ Ошибка:', result.message);
  }
}
```

---

## Проверка подключения

### Проверить, что Backend работает:
```bash
curl http://localhost:5000/api/health
```

Результат:
```json
{"status":"OK","message":"Backend работает"}
```

### Проверить, что данные в MongoDB:
```bash
mongosh
> use dogbreedershub
> db.users.find()
> db.kennels.find()
> db.puppies.find()
```

---

## Частые вопросы

**Q: Где мой токен хранится?**
A: В localStorage браузера под ключом `authToken`. Он автоматически включается во все запросы.

**Q: Как я могу изменить пароль пользователя?**
A: Пока что нет эндпоинта для этого. Используйте MongoDB напрямую:
```bash
mongosh
> use dogbreedershub
> db.users.updateOne({email: 'user@example.com'}, {$set: {password: 'newhash'}})
```

**Q: Как добавить нового администратора?**
A: В MongoDB:
```javascript
db.users.insertOne({
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@example.com',
  password: bcryptjs.hashSync('password', 10),
  role: 'admin'
})
```

**Q: Ошибка "MongoDB подключена" но потом ошибка подключения?**
A: Убедитесь, что MongoDB запущена:
- Windows: mongod (в любой папке)
- Mac: brew services start mongodb-community
- Linux: sudo systemctl start mongodb

---

## Архитектура

```
Frontend (HTML/CSS/JS)
         ↓
    api-helper.js
         ↓
    HTTP Requests
         ↓
Backend (Express.js)
         ↓
    Routes (auth, kennels, puppies, reviews)
         ↓
    Middleware (auth, validation)
         ↓
    Models (Mongoose)
         ↓
MongoDB Database
```

---

## Следующие шаги

1. ✅ Backend запущен
2. ✅ MongoDB инициализирована
3. ⬜ Обновить все HTML страницы для работы с API
4. ⬜ Добавить валидацию на frontend
5. ⬜ Создать админ-панель
6. ⬜ Развернуть на продакшене (Heroku, AWS, etc.)

---

## Документация API

Все доступные методы в файле `api-helper.js`:

### authAPI
- `login(email, password)`
- `register(userData)`
- `logout()`

### kennelsAPI
- `getAll(filters)`
- `getById(id)`
- `create(kennelData)`
- `update(id, kennelData)`
- `delete(id)`

### puppiesAPI
- `getAll(filters)`
- `getById(id)`
- `create(puppyData)`
- `update(id, puppyData)`
- `delete(id)`

### reviewsAPI
- `getByKennel(kennelId)`
- `create(reviewData)`
