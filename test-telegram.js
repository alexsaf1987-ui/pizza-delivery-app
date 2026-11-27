import fetch from 'node-fetch';

const response = await fetch('http://localhost:3001/api/telegram/test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({})
});

const result = await response.json();
console.log('Result:', result);
