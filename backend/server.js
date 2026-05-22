const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('./app');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dogbreedershub')
  .then(() => console.log('✓ MongoDB подключена'))
  .catch(err => console.error('✗ Ошибка подключения MongoDB:', err));

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📝 API документация доступна на http://localhost:${PORT}/api`);
  });
}

module.exports = app;

