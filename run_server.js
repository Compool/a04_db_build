try {
  console.log('Requiring server...');
  require('./server.js');
  console.log('Server required successfully');
} catch (err) {
  console.error('CRASH:', err);
}
