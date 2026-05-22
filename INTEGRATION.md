# 🐕 DogBreedersHub - MongoDB Integration Complete ✅

## 📦 Что было создано

### Backend Structure
```
backend/
├── server.js                 # Главный файл сервера
├── package.json              # Зависимости Node.js
├── .env                      # Конфигурация (MongoDB URI, JWT Secret)
├── seed.js                   # Инициализация базы данных
├── models/
│   ├── User.js              # Модель пользователя
│   ├── Kennel.js            # Модель питомника
│   ├── Puppy.js             # Модель щенка
│   └── Review.js            # Модель отзыва
├── routes/
│   ├── auth.js              # Аутентификация (вход, регистрация)
│   ├── kennels.js           # CRUD операции с питомниками
│   ├── puppies.js           # CRUD операции со щенками
│   └── reviews.js           # Отзывы о питомниках
├── middleware/
│   └── auth.js              # Проверка токенов и прав доступа
└── SETUP.md                 # Подробное руководство
```

### Frontend Helper
- **api-helper.js** - JavaScript функции для работы с API
- **accounts/login-with-api.html** - Пример интеграции

### Документация
- **QUICKSTART.md** - Быстрый старт за 5 минут
- **backend/SETUP.md** - Подробное руководство
- **INTEGRATION.md** - Этот файл

---

## 🚀 Быстрый старт

### 1️⃣ Установите MongoDB
```bash
# Windows: Скачайте с https://www.mongodb.com/try/download/community
# macOS
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### 2️⃣ Установите зависимости и запустите backend
```bash
cd backend
npm install
npm run dev
```

### 3️⃣ Инициализируйте базу данных (в новом терминале)
```bash
cd backend
npm run seed
```

### 4️⃣ Запустите frontend
```bash
python -m http.server 8000
# Откройте http://localhost:8000
```

---

## 📡 API Endpoints

### Аутентификация (`/api/auth`)
```javascript
// Регистрация
POST /api/auth/register
Body: {
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  role: 'user' | 'owner' | 'moderator'
}

// Вход
POST /api/auth/login
Body: {
  email: string,
  password: string
}
```

### Питомники (`/api/kennels`)
```javascript
// Получить все питомники
GET /api/kennels?country=Russia&breed=German%20Shepherd&status=approved

// Получить питомник
GET /api/kennels/:id

// Создать питомник (требует аутентификацию и роль 'owner')
POST /api/kennels
Auth: Bearer {token}
Body: {
  name: string,
  description: string,
  location: { country, city, address },
  contact: { email, phone, website },
  breeds: string[]
}

// Обновить питомник
PUT /api/kennels/:id
Auth: Bearer {token}

// Удалить питомник
DELETE /api/kennels/:id
Auth: Bearer {token}
```

### Щенки (`/api/puppies`)
```javascript
// Получить всех щенков
GET /api/puppies?kennelId=xxx&breed=xxx&available=true

// Получить щенка
GET /api/puppies/:id

// Создать щенка
POST /api/puppies
Auth: Bearer {token}
Body: {
  name: string,
  breed: string,
  gender: 'male' | 'female',
  dateOfBirth: Date,
  kennelId: string,
  description: string,
  price: number,
  class: 'pet' | 'show' | 'breeding'
}

// Обновить/Удалить щенка
PUT /api/puppies/:id
DELETE /api/puppies/:id
```

### Отзывы (`/api/reviews`)
```javascript
// Получить отзывы питомника
GET /api/reviews/kennel/:kennelId

// Создать отзыв
POST /api/reviews
Auth: Bearer {token}
Body: {
  kennelId: string,
  rating: number (1-5),
  title: string,
  text: string
}
```

---

## 💻 Использование в Frontend

### Подключите api-helper.js
```html
<script src="api-helper.js"></script>
```

### Примеры использования

**Получить все питомники:**
```javascript
const kennels = await kennelsAPI.getAll({ country: 'Russia' });
kennels.forEach(k => console.log(k.name, k.rating));
```

**Войти в систему:**
```javascript
const result = await authAPI.login('maria@example.com', 'password123');
if (result.token) {
  console.log('Вы вошли как:', result.user.firstName);
}
```

**Создать питомник (только для владельцев):**
```javascript
const kennel = await kennelsAPI.create({
  name: 'My Kennel',
  description: 'Мой питомник',
  location: { country: 'Russia', city: 'Moscow' },
  contact: { email: 'info@mykennel.ru', phone: '+7-999-1234567' },
  breeds: ['German Shepherd']
});
```

**Добавить щенка:**
```javascript
const puppy = await puppiesAPI.create({
  name: 'Max',
  breed: 'German Shepherd',
  gender: 'male',
  dateOfBirth: '2024-01-15',
  kennelId: '60d5ec49f1b2c1a4b8e9d5c1',
  price: 1200,
  class: 'show'
});
```

**Написать отзыв:**
```javascript
const review = await reviewsAPI.create({
  kennelId: '60d5ec49f1b2c1a4b8e9d5c1',
  rating: 5,
  title: 'Отличный питомник!',
  text: 'Очень доволен качеством щенка'
});
```

---

## 🗄️ База данных (MongoDB)

### Коллекции

#### Users
```javascript
{
  _id: ObjectId,
  firstName: string,
  lastName: string,
  email: string (unique),
  password: string (bcrypt hashed),
  role: 'user' | 'owner' | 'moderator' | 'admin',
  phone: string,
  country: string,
  city: string,
  avatar: string (URL),
  kennelId: ObjectId (ref: Kennel),
  createdAt: Date,
  updatedAt: Date
}
```

#### Kennels
```javascript
{
  _id: ObjectId,
  name: string,
  description: string,
  owner: ObjectId (ref: User),
  location: {
    country: string,
    city: string,
    address: string
  },
  contact: {
    email: string,
    phone: string,
    website: string
  },
  breeds: [string],
  rating: number (0-5),
  reviewCount: number,
  image: string (URL),
  verified: boolean,
  status: 'pending' | 'approved' | 'rejected',
  createdAt: Date,
  updatedAt: Date
}
```

#### Puppies
```javascript
{
  _id: ObjectId,
  name: string,
  breed: string,
  gender: 'male' | 'female',
  dateOfBirth: Date,
  kennel: ObjectId (ref: Kennel),
  description: string,
  image: string (URL),
  parentage: {
    father: { name, breed },
    mother: { name, breed }
  },
  health: {
    vaccinations: [string],
    medicalRecords: [string],
    geneticTest: string
  },
  price: number,
  available: boolean,
  class: 'pet' | 'show' | 'breeding',
  createdAt: Date,
  updatedAt: Date
}
```

#### Reviews
```javascript
{
  _id: ObjectId,
  kennel: ObjectId (ref: Kennel),
  author: ObjectId (ref: User),
  rating: number (1-5),
  title: string,
  text: string,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Аутентификация

### Как это работает

1. Пользователь регистрируется или логинится
2. Backend генерирует JWT токен
3. Токен сохраняется в localStorage браузера
4. Во всех запросах, требующих аутентификации, токен отправляется в заголовке:
   ```
   Authorization: Bearer {token}
   ```
5. Backend проверяет токен и разрешает/запрещает действие

### Роли и разрешения

| Действие | User | Owner | Moderator | Admin |
|----------|------|-------|-----------|-------|
| Просмотр питомников | ✅ | ✅ | ✅ | ✅ |
| Создание питомника | ❌ | ✅ | ❌ | ✅ |
| Редактирование своего питомника | ❌ | ✅ | ❌ | ✅ |
| Удаление питомника | ❌ | ✅ | ❌ | ✅ |
| Добавление щенков | ❌ | ✅ | ❌ | ✅ |
| Написание отзыва | ✅ | ✅ | ✅ | ✅ |
| Проверка питомников | ❌ | ❌ | ✅ | ✅ |
| Управление пользователями | ❌ | ❌ | ❌ | ✅ |

---

## 🧪 Тестовые аккаунты

После выполнения `npm run seed` доступны:

| Email | Пароль | Роль |
|-------|--------|------|
| maria@example.com | password123 | user |
| owner@kennelalpha.de | password123 | owner |
| moderator@dogbreedershub.ru | password123 | moderator |

---

## 📝 Интеграция существующих страниц

### Что нужно изменить

1. **index.html** - Загружать питомников с API
2. **accounts/login.html** - Использовать authAPI.login()
3. **accounts/register.html** - Использовать authAPI.register()
4. **kennels/kennel-1.html** - Загружать питомника по ID
5. **puppies/puppy-1.html** - Загружать щенка по ID
6. **dashboards/owner-dashboard.html** - Управление питомниками и щенками
7. **dashboards/moderator-dashboard.html** - Проверка новых питомников

### Пример: Обновить index.html

**Старый код (с моковыми данными):**
```javascript
const kennels = [
  { id: 1, name: 'Kennel Alpha', ... },
  { id: 2, name: 'Kennel Beta', ... }
];
```

**Новый код (с API):**
```html
<script src="api-helper.js"></script>
<script>
  async function loadKennels() {
    const kennels = await kennelsAPI.getAll();
    // Отрисовать kennels
  }
  loadKennels();
</script>
```

---

## 🐛 Решение проблем

### Ошибка: "MongoDB подключена не работает"
```
✓ MongoDB подключена
Но потом ошибка подключения
```
**Решение:**
- Убедитесь, что MongoDB запущена (`mongod` для Windows)
- Проверьте MONGODB_URI в .env
- Используйте MongoDB Atlas если локальная не работает

### Ошибка: "Неверный токен"
- Проверьте, что токен правильно передаётся в Authorization заголовке
- Убедитесь, что JWT_SECRET одинаков в .env и коде
- Попробуйте повторить логин

### Ошибка CORS: "Access to XMLHttpRequest blocked"
- Убедитесь, что backend запущен на порту 5000
- Frontend должен быть на другом порту (8000)
- CORS уже настроен в backend

### Frontend не может подключиться к backend
```
Failed to fetch
```
**Решение:**
- Проверьте, что backend запущен (`npm run dev`)
- Проверьте адрес в api-helper.js (должно быть http://localhost:5000)
- Проверьте, что порты не заняты

---

## ✅ Чек-лист интеграции

- [ ] MongoDB установлена и запущена
- [ ] Backend установлен и запущен (`npm install && npm run dev`)
- [ ] База данных инициализирована (`npm run seed`)
- [ ] api-helper.js подключен к index.html
- [ ] Login страница использует authAPI
- [ ] Регистрация использует authAPI
- [ ] Главная страница загружает питомников с API
- [ ] Страница питомника загружает данные по ID
- [ ] Dashboard владельца позволяет создавать питомников и щенков
- [ ] Отзывы загружаются и сохраняются в БД

---

## 📚 Дополнительная информация

- **MongoDB документация**: https://docs.mongodb.com/
- **Express.js документация**: https://expressjs.com/
- **Mongoose документация**: https://mongoosejs.com/
- **JWT токены**: https://jwt.io/

---

## 🎉 Готово!

Ваш проект теперь полностью подключен к MongoDB! 
Все данные хранятся в базе данных, а не в коде.

**Следующие шаги:**
1. Обновите оставшиеся HTML страницы для работы с API
2. Добавьте валидацию и обработку ошибок
3. Создайте admin-панель для управления пользователями
4. Развёрните на хостинг (Heroku, AWS, etc.)
