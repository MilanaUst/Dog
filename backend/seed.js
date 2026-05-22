const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Kennel = require('./models/Kennel');
const Puppy = require('./models/Puppy');
const Review = require('./models/Review');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dogbreedershub');
    console.log('📦 Подключение к базе данных...');

    // Очистить существующие данные
    await User.deleteMany({});
    await Kennel.deleteMany({});
    await Puppy.deleteMany({});
    await Review.deleteMany({});
    console.log('🗑️  Старые данные удалены');

    // Создать пользователей
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = await User.create([
      {
        firstName: 'Maria',
        lastName: 'Gonzalez',
        email: 'maria@example.com',
        password: hashedPassword,
        role: 'user',
        country: 'Spain',
        city: 'Barcelona'
      },
      {
        firstName: 'Klaus',
        lastName: 'Mueller',
        email: 'owner@kennelalpha.de',
        password: hashedPassword,
        role: 'owner',
        country: 'Germany',
        city: 'Berlin'
      },
      {
        firstName: 'Anna',
        lastName: 'Petrova',
        email: 'anna@kennelbeta.ru',
        password: hashedPassword,
        role: 'owner',
        country: 'Russia',
        city: 'Moscow'
      },
      {
        firstName: 'Erik',
        lastName: 'Lindström',
        email: 'erik@nordpaws.se',
        password: hashedPassword,
        role: 'owner',
        country: 'Sweden',
        city: 'Stockholm'
      },
      {
        firstName: 'Moderator',
        lastName: 'Admin',
        email: 'moderator@dogbreedershub.ru',
        password: hashedPassword,
        role: 'moderator',
        country: 'Russia',
        city: 'Moscow'
      }
    ]);

    console.log('✅ Пользователи созданы:', users.length);

    // Создать питомники
    const kennels = await Kennel.create([
      {
        name: 'Kennel Alpha',
        description: 'Специализируемся на разведении немецких овчарок и австралийских пастушьих собак высокого класса.',
        owner: users[1]._id,
        location: {
          country: 'de',
          city: 'Berlin',
          address: 'Köpenicker Str. 123'
        },
        contact: {
          email: 'info@kennelalpha.de',
          phone: '+49 30 123456',
          website: 'https://www.kennelalpha.de'
        },
        breeds: ['Немецкая овчарка', 'Австралийская пастушья собака'],
        classes: ['Рабочая', 'Шоу'],
        rating: 4.8,
        reviewCount: 25,
        verified: true,
        status: 'approved'
      },
      {
        name: 'Kennel Beta',
        description: 'Питомник специализируется на лабрадорах и золотистых ретриверах с отличной социализацией.',
        owner: users[2]._id,
        location: {
          country: 'ru',
          city: 'Moscow',
          address: 'Tverskaya St. 15'
        },
        contact: {
          email: 'info@kennelbeta.ru',
          phone: '+7 495 1234567',
          website: 'https://www.kennelbeta.ru'
        },
        breeds: ['Лабрадор', 'Золотистый ретривер'],
        classes: ['Домашняя', 'Рабочая'],
        rating: 4.5,
        reviewCount: 18,
        verified: true,
        status: 'approved'
      },
      {
        name: 'Nord Paws',
        description: 'Скандинавский питомник с северными породами, где заботятся о здоровье и генетике собак.',
        owner: users[3]._id,
        location: {
          country: 'se',
          city: 'Stockholm',
          address: 'Vasagatan 20'
        },
        contact: {
          email: 'hello@nordpaws.se',
          phone: '+46 8 123 456',
          website: 'https://www.nordpaws.se'
        },
        breeds: ['Такса', 'Шпиц'],
        classes: ['Домашняя'],
        rating: 4.7,
        reviewCount: 12,
        verified: true,
        status: 'approved'
      }
    ]);

    await Promise.all([
      (async () => {
        kennels[0]._id = kennels[0]._id || new mongoose.Types.ObjectId();
        users[1].kennelId = kennels[0]._id;
        await users[1].save();
      })(),
      (async () => {
        kennels[1]._id = kennels[1]._id || new mongoose.Types.ObjectId();
        users[2].kennelId = kennels[1]._id;
        await users[2].save();
      })(),
      (async () => {
        kennels[2]._id = kennels[2]._id || new mongoose.Types.ObjectId();
        users[3].kennelId = kennels[2]._id;
        await users[3].save();
      })()
    ]);

    console.log('✅ Питомники созданы:', kennels.length);

    // Создать щенков
    const puppies = await Puppy.create([
      {
        name: 'Макс',
        breed: 'Немецкая овчарка',
        gender: 'male',
        dateOfBirth: new Date('2024-01-15'),
        kennel: kennels[0]._id,
        description: 'Красивый щенок, здоров, привит, из чемпионской линии.',
        price: 1200,
        available: true,
        class: 'show',
        parentage: {
          father: { name: 'Чемпион Герман', breed: 'Немецкая овчарка' },
          mother: { name: 'Виктория Альфа', breed: 'Немецкая овчарка' }
        },
        health: {
          vaccinations: ['DHPP', 'Rabies'],
          medicalRecords: ['Первый осмотр пройден'],
          geneticTest: 'ОК'
        }
      },
      {
        name: 'Луна',
        breed: 'Немецкая овчарка',
        gender: 'female',
        dateOfBirth: new Date('2024-01-18'),
        kennel: kennels[0]._id,
        description: 'Активная и умная сука, отлично социализирована.',
        price: 1000,
        available: true,
        class: 'pet',
        parentage: {
          father: { name: 'Чемпион Герман', breed: 'Немецкая овчарка' },
          mother: { name: 'Виктория Альфа', breed: 'Немецкая овчарка' }
        },
        health: {
          vaccinations: ['DHPP', 'Rabies'],
          medicalRecords: ['Проверка здоровья пройдена']
        }
      },
      {
        name: 'Бруно',
        breed: 'Лабрадор',
        gender: 'male',
        dateOfBirth: new Date('2024-04-10'),
        kennel: kennels[1]._id,
        description: 'Дружелюбный щенок лабрадора, идеально подходит для семьи.',
        price: 900,
        available: true,
        class: 'pet',
        parentage: {
          father: { name: 'Лучший Ретривер', breed: 'Лабрадор' },
          mother: { name: 'Солнечная Бэлла', breed: 'Лабрадор' }
        },
        health: {
          vaccinations: ['DHPP'],
          medicalRecords: ['Прививки обновлены']
        }
      },
      {
        name: 'Белла',
        breed: 'Золотистый ретривер',
        gender: 'female',
        dateOfBirth: new Date('2024-05-05'),
        kennel: kennels[1]._id,
        description: 'Ласковая и спокойная сука, идеально подходит для детей.',
        price: 950,
        available: true,
        class: 'pet',
        parentage: {
          father: { name: 'Золотой Лорд', breed: 'Золотистый ретривер' },
          mother: { name: 'Красавица Роза', breed: 'Золотистый ретривер' }
        }
      },
      {
        name: 'Дейзи',
        breed: 'Такса',
        gender: 'female',
        dateOfBirth: new Date('2024-03-20'),
        kennel: kennels[2]._id,
        description: 'Ночная охотница из северных линий, очень любознательная и ловкая.',
        price: 1100,
        available: true,
        class: 'breeding',
        parentage: {
          father: { name: 'Северный Охотник', breed: 'Такса' },
          mother: { name: 'Ледяная Леди', breed: 'Такса' }
        }
      },
      {
        name: 'Тор',
        breed: 'Шпиц',
        gender: 'male',
        dateOfBirth: new Date('2024-04-02'),
        kennel: kennels[2]._id,
        description: 'Умный шпиц с густой шерстью и устойчивой психикой.',
        price: 1150,
        available: false,
        class: 'pet',
        parentage: {
          father: { name: 'Арктический Ветер', breed: 'Шпиц' },
          mother: { name: 'Белая Снежинка', breed: 'Шпиц' }
        }
      }
    ]);

    console.log('✅ Щенки созданы:', puppies.length);

    // Создать отзывы
    const reviews = await Review.create([
      {
        kennel: kennels[0]._id,
        author: users[0]._id,
        rating: 5,
        title: 'Отличный питомник!',
        text: 'Купила щенка в этом питомнике. Очень довольна качеством и заботливым отношением.'
      },
      {
        kennel: kennels[1]._id,
        author: users[0]._id,
        rating: 4,
        title: 'Доброжелательные заводчики',
        text: 'Ощущение надежности и внимания к здоровью щенков.'
      },
      {
        kennel: kennels[2]._id,
        author: users[0]._id,
        rating: 5,
        title: 'Прекрасный уход',
        text: 'Собаки ухожены, все документы в порядке, мне всё понравилось.'
      }
    ]);

    console.log('✅ Отзывы созданы:', reviews.length);

    console.log('\n🎉 База данных успешно инициализирована!');
    console.log('\n📋 Тестовые аккаунты:');
    console.log('   - Email: maria@example.com (Пользователь)');
    console.log('   - Email: owner@kennelalpha.de (Владелец питомника)');
    console.log('   - Email: moderator@dogbreedershub.ru (Модератор)');
    console.log('   - Пароль для всех: password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
    process.exit(1);
  }
};

seedDatabase();
