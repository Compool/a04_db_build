try {
  console.log('Loading express...');
  require('express');
  console.log('express ok');
  console.log('Loading database...');
  require('./database');
  console.log('database ok');
} catch (e) {
  console.error('ERROR:', e);
}
