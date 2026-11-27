fetch('http://localhost:3001/api/orders?limit=300')
  .then(r => r.json())
  .then(d => {
    const stats = {};
    d.orders.forEach(o => {
      stats[o.status] = (stats[o.status] || 0) + 1;
    });
    console.log('Статусы заказов:', JSON.stringify(stats, null, 2));
    console.log('Всего заказов:', d.orders.length);
    console.log('Completed:', stats.completed || 0);
  })
  .catch(err => console.error(err));
