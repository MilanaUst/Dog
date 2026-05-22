# DogBreedersHub Backend Setup

## Требования

- Node.js (версия 14+)
- MongoDB (локально или MongoDB Atlas)
- npm или yarn

## Установка

### 1. Установка зависимостей

```bash
cd backend
npm install
```

### 2. Настройка MongoDB

#### Вариант A: Локальная MongoDB

1. **Скачайте MongoDB Community Edition** с https://www.mongodb.com/try/download/community
2. **Установите MongoDB** согласно инструкциям вашей ОС
3. **Запустите MongoDB сервис**

Для Windows:
```bash
# MongoDB будет работать как сервис
mongod
```

Для macOS:
```bash
brew services start mongodb-community
```

Для Linux:
```bash
sudo systemctl start mongod
```

#### Вариант B: MongoDB Atlas (облако)

1. Перейдите на https://www.mongodb.com/cloud/atlas
2. Создайте учётную запись
3. Создайте новый кластер (бесплатный tier)
4. Получите строку подключения
5. В файле `.env` замените `MONGODB_URI` на вашу строку подключения

### 3. Конфигурация

Отредактируйте файл `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/dogbreedershub
PORT=5000
JWT_SECRET=your_very_secure_secret_key_change_this
NODE_ENV=development
```

## Запуск Backend

### Разработка (с автоперезагрузкой)

```bash
cd backend
npm run dev
```

### Продакшен

```bash
cd backend
npm start
```

Backend будет доступен по адресу: `http://localhost:5000`

## API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Питомники
- `GET /api/kennels` - Получить все питомники
- `GET /api/kennels/:id` - Получить питомник по ID
- `POST /api/kennels` - Создать питомник (требует аутентификацию)
- `PUT /api/kennels/:id` - Обновить питомник
- `DELETE /api/kennels/:id` - Удалить питомник

### Щенки
- `GET /api/puppies` - Получить всех щенков
- `GET /api/puppies/:id` - Получить щенка по ID
- `POST /api/puppies` - Создать щенка
- `PUT /api/puppies/:id` - Обновить щенка
- `DELETE /api/puppies/:id` - Удалить щенка

### Отзывы
- `GET /api/reviews/kennel/:kennelId` - Получить отзывы питомника
- `POST /api/reviews` - Создать отзыв

## Использование API в Frontend

Используйте файл `api-helper.js` в своих HTML страницах:

```html
<script src="api-helper.js"></script>
<script>
  // Регистрация
  await authAPI.register({
    firstName: 'Иван',
    lastName: 'Петров',
    email: 'ivan@example.com',
    password: 'password123',
    role: 'user'
  });

  // Вход
  const result = await authAPI.login('ivan@example.com', 'password123');

  // Получить все питомники
  const kennels = await kennelsAPI.getAll();

  // Получить конкретный питомник
  const kennel = await kennelsAPI.getById('60d5ec49f1b2c1a4b8e9d5c1');
</script>
```

## Примеры использования

### Создание питомника

```javascript
const kennelData = {
  name: 'Kennel Alpha',
  description: 'Питомник немецких овчарок',
  location: {
    country: 'Россия',
    city: 'Москва',
    address: 'ул. Примерная, 123'
  },
  contact: {
    email: 'info@kennelalpha.com',
    phone: '+7-999-123-45-67',
    website: 'www.kennelalpha.com'
  },
  breeds: ['German Shepherd', 'Belgian Shepherd']
};

const newKennel = await kennelsAPI.create(kennelData);
```

### Создание щенка

```javascript
const puppyData = {
  name: 'Max',
  breed: 'German Shepherd',
  gender: 'male',
  dateOfBirth: '2024-01-15',
  kennelId: '60d5ec49f1b2c1a4b8e9d5c1',
  description: 'Красивый щенок, здоров, привит',
  price: 50000,
  class: 'show'
};

const newPuppy = await puppiesAPI.create(puppyData);
```

## Проблемы и решения

### MongoDB не подключается
- Убедитесь, что MongoDB запущена
- Проверьте строку подключения в `.env`
- Проверьте, что порт 27017 не заблокирован

### Ошибка CORS
- Проверьте, что frontend работает на другом порту (не 5000)
- Backend автоматически разрешает запросы со всех источников

### Ошибка Authentication
- Убедитесь, что токен правильно сохранён в localStorage
- Проверьте, что токен передаётся в заголовке `Authorization`

## Следующие шаги

1. Создайте компоненты для управления данными на frontend
2. Интегрируйте API в ваши HTML страницы
3. Добавьте валидацию данных
4. Внедрите систему ролей и прав доступа
5. Создайте админ-панель для модераторов
