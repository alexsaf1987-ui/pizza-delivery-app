const API_URL = 'http://localhost:3001/api';

let currentOrders = [];
let currentPizzas = [];
let currentOrderId = null;
let currentPizzaId = null;
let currentFilter = 'all';

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFilters();
  loadDashboard();
  updateTime();
  setInterval(updateTime, 1000);
  setInterval(refreshData, 30000); // Автообновление каждые 30 сек
});

// Навигация
function initNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      // Внешние ссылки открываем в новой вкладке
      if (item.classList.contains('external-link')) {
        return; // Пусть браузер обрабатывает обычный переход
      }
      
      e.preventDefault();
      const page = item.dataset.page;

      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById(`page-${page}`).classList.add('active');
      
      document.getElementById('page-title').textContent = item.querySelector('span').textContent;
      
      if (page === 'orders') loadOrders();
      if (page === 'menu') loadMenu();
      if (page === 'settings') loadSettings();
    });
  });
}

// Фильтры заказов
function initFilters() {
  document.querySelectorAll('.orders-filters .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.orders-filters .btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      loadOrders(currentFilter);
    });
  });
  
  document.querySelectorAll('#category-filter .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-filter .btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadMenu(btn.dataset.category);
    });
  });
}

// Обновление времени
function updateTime() {
  const now = new Date();
  document.getElementById('current-time').textContent = now.toLocaleString('ru-RU');
}

// Обновление данных
function refreshData() {
  const activePage = document.querySelector('.page.active').id;
  if (activePage === 'page-dashboard') loadDashboard();
  if (activePage === 'page-orders') loadOrders(currentFilter);
  if (activePage === 'page-menu') loadMenu();
}

// ============ ДАШБОРД ============
async function loadDashboard() {
  try {
    const statsRes = await fetch(`${API_URL}/stats`);
    const stats = await statsRes.json();
    
    document.getElementById('stat-today-orders').textContent = stats.todayOrders;
    document.getElementById('stat-today-revenue').textContent = `${stats.todayRevenue} ₽`;
    document.getElementById('stat-new-orders').textContent = stats.newOrders;
    document.getElementById('stat-cooking-orders').textContent = stats.cookingOrders;
    document.getElementById('stat-total-orders').textContent = stats.totalOrders;
    document.getElementById('stat-total-revenue').textContent = `${stats.totalRevenue} ₽`;
    document.getElementById('stat-total-pizzas').textContent = stats.totalPizzas;
    
    // Бейдж новых заказов
    document.getElementById('new-orders-badge').textContent = stats.newOrders;
    
    // Последние заказы
    const ordersRes = await fetch(`${API_URL}/orders`);
    const result = await ordersRes.json();
    
    // Защита: API может возвращать {orders: Array, pagination: {...}} или просто Array
    const orders = Array.isArray(result) ? result : (result.orders || []);
    
    if (!Array.isArray(orders)) {
      console.error('API вернул не массив заказов:', result);
      document.getElementById('recent-orders-list').innerHTML = '<p class="text-muted">Ошибка загрузки заказов</p>';
      return;
    }
    
    const recent = orders.slice(0, 5);
    
    const container = document.getElementById('recent-orders-list');
    if (recent.length === 0) {
      container.innerHTML = '<p class="text-muted">Нет заказов</p>';
    } else {
      container.innerHTML = recent.map(order => `
        <div class="order-card" onclick="openOrderModal('${order.id}')" style="padding: 1rem; margin-bottom: 0.5rem;">
          <div class="order-status ${order.status}">
            <i class="bi bi-${getStatusIcon(order.status)}"></i>
          </div>
          <div class="order-info">
            <h5>Заказ #${order.id.slice(0, 8)}</h5>
            <p>${order.customer.name} • ${order.items.length} поз.</p>
          </div>
          <div class="order-meta">
            <div class="order-total">${order.total} ₽</div>
            <div class="order-time">${formatDate(order.createdAt)}</div>
          </div>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Ошибка загрузки дашборда:', error);
  }
}

// ============ ЗАКАЗЫ ============
async function loadOrders(filter = 'all') {
  try {
    const url = filter === 'all' ? `${API_URL}/orders` : `${API_URL}/orders?status=${filter}`;
    const res = await fetch(url);
    const result = await res.json();
    
    // Защита: API может возвращать {orders: Array, pagination: {...}} или просто Array
    const data = Array.isArray(result) ? result : (result.orders || []);
    
    if (!Array.isArray(data)) {
      console.error('API вернул не массив заказов:', result);
      document.getElementById('orders-list').innerHTML = '<p class="text-muted">Ошибка загрузки заказов</p>';
      currentOrders = [];
      return;
    }
    
    currentOrders = data;
    
    const container = document.getElementById('orders-list');
    if (currentOrders.length === 0) {
      container.innerHTML = '<div class="text-center text-muted py-5"><i class="bi bi-inbox" style="font-size: 3rem;"></i><p class="mt-3">Нет заказов</p></div>';
    } else {
      container.innerHTML = currentOrders.map(order => `
        <div class="order-card" onclick="openOrderModal('${order.id}')">
          <div class="order-status ${order.status}">
            <i class="bi bi-${getStatusIcon(order.status)}"></i>
          </div>
          <div class="order-info">
            <h5>Заказ #${order.id.slice(0, 8)}</h5>
            <p>${order.customer.name} • ${order.customer.phone} • ${order.items.length} позиций</p>
          </div>
          <div class="order-meta">
            <div class="order-total">${order.total} ₽</div>
            <div class="order-time">${formatDate(order.createdAt)}</div>
          </div>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Ошибка загрузки заказов:', error);
  }
}

// ============ МЕНЮ ============
async function loadMenu(category = 'all') {
  try {
    const url = category === 'all' ? `${API_URL}/pizzas` : `${API_URL}/pizzas?category=${category}`;
    const res = await fetch(url);
    const result = await res.json();
    
    // Защита: API может возвращать {pizzas: Array, pagination: {...}} или просто Array
    const data = Array.isArray(result) ? result : (result.pizzas || []);
    
    if (!Array.isArray(data)) {
      console.error('API вернул не массив пицц:', result);
      document.getElementById('menu-grid').innerHTML = '<p class="text-muted">Ошибка загрузки меню</p>';
      currentPizzas = [];
      return;
    }
    
    currentPizzas = data;
    
    const container = document.getElementById('menu-grid');
    if (currentPizzas.length === 0) {
      container.innerHTML = '<div class="text-center text-muted py-5"><i class="bi bi-pizza" style="font-size: 3rem;"></i><p class="mt-3">Нет пицц</p></div>';
    } else {
      container.innerHTML = currentPizzas.map(pizza => {
        // Формируем строку с размерами
        let sizesText = '';
        if (pizza.sizes && pizza.sizes.length > 0) {
          sizesText = pizza.sizes.map(s => `${s.size}: ${s.price}₽`).join(' | ');
        } else {
          sizesText = `${pizza.price || 0} ₽`;
        }
        
        return `
        <div class="menu-item ${!pizza.available ? 'unavailable' : ''}">
          <div class="menu-item-image" style="background-image: url('${pizza.image}')">
            ${pizza.popular ? '<span class="menu-item-badge"><i class="bi bi-star-fill"></i> Хит</span>' : ''}
            ${!pizza.available ? '<span class="menu-item-badge bg-secondary">Недоступна</span>' : ''}
          </div>
          <div class="menu-item-body">
            <h5 class="menu-item-name">${pizza.name}</h5>
            <p class="menu-item-description">${pizza.description}</p>
            <div class="menu-item-footer">
              <span class="menu-item-price">${sizesText}</span>
              <div class="menu-item-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="openPizzaModal('${pizza.id}')">
                  <i class="bi bi-pencil"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      }).join('');
    }
  } catch (error) {
    console.error('Ошибка загрузки меню:', error);
  }
}

// ============ НАСТРОЙКИ ============
async function loadSettings() {
  try {
    const res = await fetch(`${API_URL}/settings`);
    const settings = await res.json();

    document.getElementById('setting-delivery-fee').value = settings.deliveryFee || 199;
    document.getElementById('setting-free-delivery').value = settings.freeDeliveryThreshold || 1000;
    document.getElementById('setting-open-time').value = settings.workingHours?.open || '10:00';
    document.getElementById('setting-close-time').value = settings.workingHours?.close || '23:00';

    // Проверка статуса Telegram
    checkTelegramStatus();
  } catch (error) {
    console.error('Ошибка загрузки настроек:', error);
  }
}

// Проверка статуса Telegram
async function checkTelegramStatus() {
  const statusEl = document.getElementById('telegram-status');
  try {
    const res = await fetch(`${API_URL}/telegram/check`);
    const result = await res.json();
    if (result.success) {
      statusEl.textContent = `✅ Подключено (@${result.botInfo.username})`;
    } else {
      statusEl.textContent = '❌ Не настроено (проверьте .env)';
    }
  } catch (error) {
    statusEl.textContent = '❌ Ошибка проверки';
  }
}

// Сохранение настроек доставки
document.getElementById('settings-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const settings = {
    deliveryFee: parseInt(document.getElementById('setting-delivery-fee').value),
    freeDeliveryThreshold: parseInt(document.getElementById('setting-free-delivery').value),
    workingHours: {
      open: document.getElementById('setting-open-time').value,
      close: document.getElementById('setting-close-time').value
    }
  };

  try {
    const res = await fetch(`${API_URL}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });

    if (res.ok) {
      alert('Настройки доставки сохранены!');
    }
  } catch (error) {
    console.error('Ошибка сохранения настроек:', error);
    alert('Ошибка сохранения настроек');
  }
});

// Проверка бота
document.getElementById('telegram-check-btn').addEventListener('click', async () => {
  const btn = document.getElementById('telegram-check-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Проверка...';

  try {
    const res = await fetch(`${API_URL}/telegram/check`);
    const result = await res.json();

    if (result.success) {
      showTelegramMessage(
        `✅ Бот подключён! @${result.botInfo.username} (ID: ${result.botInfo.id})`,
        'success'
      );
    } else {
      showTelegramMessage(`❌ Ошибка: ${result.error}`, 'danger');
    }
  } catch (error) {
    showTelegramMessage('❌ Ошибка проверки: ' + error.message, 'danger');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-wifi"></i> Проверить бота';
  }
});

// Тестовое сообщение
document.getElementById('telegram-test-btn').addEventListener('click', async () => {
  const btn = document.getElementById('telegram-test-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Отправка...';

  try {
    const res = await fetch(`${API_URL}/telegram/test`, {
      method: 'POST'
    });
    const result = await res.json();

    if (result.success) {
      showTelegramMessage('✅ Тестовое сообщение отправлено! Проверьте Telegram.', 'success');
    } else {
      showTelegramMessage(`❌ Ошибка: ${result.error}`, 'danger');
    }
  } catch (error) {
    showTelegramMessage('❌ Ошибка отправки: ' + error.message, 'danger');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-lg"></i> Отправить тестовое сообщение';
  }
});

// Показать сообщение о статусе Telegram
function showTelegramMessage(text, type = 'info') {
  const container = document.getElementById('telegram-message');
  container.innerHTML = `<div class="alert alert-${type} mt-3 mb-0">${text}</div>`;
  
  // Автоматически скрыть через 5 секунд
  setTimeout(() => {
    container.innerHTML = '';
  }, 5000);
}

// ============ МОДАЛЬНОЕ ОКНО ЗАКАЗА ============
async function openOrderModal(orderId) {
  currentOrderId = orderId;
  
  try {
    const res = await fetch(`${API_URL}/orders/${orderId}`);
    const order = await res.json();
    
    document.getElementById('order-modal-id').textContent = orderId.slice(0, 8);
    document.getElementById('order-status-bar').className = `order-status-bar ${order.status}`;
    document.getElementById('order-status-bar').innerHTML = `
      <i class="bi bi-${getStatusIcon(order.status)}"></i> 
      ${getStatusText(order.status)}
    `;
    
    document.getElementById('order-customer').innerHTML = `
      <strong>${order.customer.name}</strong><br>
      ${order.customer.phone}<br>
      ${order.customer.entrance ? `Подъезд: ${order.customer.entrance}` : ''}
      ${order.customer.floor ? `Этаж: ${order.customer.floor}` : ''}
    `;

    // Отображение метода получения
    const method = order.deliveryMethod || 'delivery';
    const methodIcon = method === 'delivery' ? 'bi-truck' : 'bi-shop';
    const methodText = method === 'delivery' ? 'Доставка' : 'Самовывоз';
    const addressText = method === 'delivery' ? order.customer.address : 'г. Москва, ул. Пиццерийная, д. 1 (самовывоз)';
    
    document.getElementById('order-address').innerHTML = `
      <i class="bi bi-${methodIcon} me-2"></i>${methodText}:<br>
      ${addressText}
    `;

    document.getElementById('order-items').innerHTML = order.items.map(item => `
      <div class="d-flex justify-content-between py-2 border-bottom">
        <span>${item.name} (${item.sizeName}, ${item.diameter}) × ${item.quantity}</span>
        <strong>${item.price * item.quantity} ₽</strong>
      </div>
    `).join('');
    
    document.getElementById('order-total').textContent = order.total;
    
    const commentEl = document.getElementById('order-comment');
    if (order.comment) {
      commentEl.innerHTML = `<div class="alert alert-info"><i class="bi bi-chat-left"></i> <strong>Комментарий:</strong> ${order.comment}</div>`;
    } else {
      commentEl.innerHTML = '';
    }
    
    new bootstrap.Modal(document.getElementById('orderModal')).show();
  } catch (error) {
    console.error('Ошибка загрузки заказа:', error);
  }
}

async function updateOrderStatus(status) {
  if (!currentOrderId) return;
  
  try {
    const res = await fetch(`${API_URL}/orders/${currentOrderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    
    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('orderModal')).hide();
      refreshData();
    }
  } catch (error) {
    console.error('Ошибка обновления статуса:', error);
  }
}

async function deleteOrder() {
  if (!currentOrderId) return;
  
  if (!confirm('Вы уверены, что хотите удалить этот заказ?')) return;
  
  try {
    const res = await fetch(`${API_URL}/orders/${currentOrderId}`, {
      method: 'DELETE'
    });
    
    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('orderModal')).hide();
      refreshData();
    }
  } catch (error) {
    console.error('Ошибка удаления заказа:', error);
  }
}

// ============ МОДАЛЬНОЕ ОКНО ПИЦЦЫ ============
async function openPizzaModal(pizzaId = null) {
  currentPizzaId = pizzaId;
  const modal = document.getElementById('pizzaModal');
  const form = document.getElementById('pizza-form');
  
  form.reset();
  
  if (pizzaId) {
    document.getElementById('pizza-modal-title').textContent = 'Редактировать пиццу';
    document.getElementById('btn-delete-pizza').style.display = 'inline-block';
    
    try {
      const res = await fetch(`${API_URL}/pizzas/${pizzaId}`);
      const pizza = await res.json();
      
      document.getElementById('pizza-id').value = pizza.id;
      document.getElementById('pizza-name').value = pizza.name;
      document.getElementById('pizza-category').value = pizza.category;
      document.getElementById('pizza-description').value = pizza.description;
      document.getElementById('pizza-price').value = pizza.sizes?.[0]?.price || pizza.price || 0;
      document.getElementById('pizza-image').value = pizza.image;
      document.getElementById('pizza-ingredients').value = pizza.ingredients?.join(', ') || '';
      document.getElementById('pizza-popular').checked = pizza.popular || false;
      document.getElementById('pizza-available').checked = pizza.available !== false;
      
      // Заполняем цены по размерам
      if (pizza.sizes && Array.isArray(pizza.sizes)) {
        pizza.sizes.forEach(size => {
          const input = document.getElementById(`size-${size.size?.toLowerCase()}-price`);
          if (input) input.value = size.price || '';
        });
      }
    } catch (error) {
      console.error('Ошибка загрузки пиццы:', error);
    }
  } else {
    document.getElementById('pizza-modal-title').textContent = 'Добавить пиццу';
    document.getElementById('btn-delete-pizza').style.display = 'none';
  }
  
  new bootstrap.Modal(modal).show();
}

async function savePizza() {
  // Собираем цены по размерам
  const sizeSPrice = parseInt(document.getElementById('size-s-price').value) || 0;
  const sizeMPrice = parseInt(document.getElementById('size-m-price').value) || 0;
  const sizeLPrice = parseInt(document.getElementById('size-l-price').value) || 0;
  
  // Создаём массив размеров
  const sizes = [];
  if (sizeSPrice > 0) {
    sizes.push({
      size: 'S',
      sizeName: 'Маленькая',
      diameter: '25 см',
      price: sizeSPrice,
      ingredients: []
    });
  }
  if (sizeMPrice > 0) {
    sizes.push({
      size: 'M',
      sizeName: 'Средняя',
      diameter: '32 см',
      price: sizeMPrice,
      ingredients: []
    });
  }
  if (sizeLPrice > 0) {
    sizes.push({
      size: 'L',
      sizeName: 'Большая',
      diameter: '40 см',
      price: sizeLPrice,
      ingredients: []
    });
  }
  
  const pizza = {
    name: document.getElementById('pizza-name').value,
    category: document.getElementById('pizza-category').value,
    description: document.getElementById('pizza-description').value,
    price: parseInt(document.getElementById('pizza-price').value) || sizes[0]?.price || 0,
    image: document.getElementById('pizza-image').value || 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop',
    ingredients: document.getElementById('pizza-ingredients').value.split(',').map(i => i.trim()).filter(i => i),
    popular: document.getElementById('pizza-popular').checked,
    available: document.getElementById('pizza-available').checked,
    sizes: sizes.length > 0 ? sizes : undefined
  };

  if (!pizza.name || pizza.price <= 0) {
    alert('Заполните название и цену (больше 0)');
    return;
  }
  
  try {
    const url = currentPizzaId ? `${API_URL}/pizzas/${currentPizzaId}` : `${API_URL}/pizzas`;
    const method = currentPizzaId ? 'PUT' : 'POST';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pizza)
    });
    
    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('pizzaModal')).hide();
      loadMenu();
    }
  } catch (error) {
    console.error('Ошибка сохранения пиццы:', error);
  }
}

async function deletePizza() {
  if (!currentPizzaId) return;
  
  if (!confirm('Вы уверены, что хотите удалить эту пиццу?')) return;
  
  try {
    const res = await fetch(`${API_URL}/pizzas/${currentPizzaId}`, {
      method: 'DELETE'
    });
    
    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('pizzaModal')).hide();
      loadMenu();
    }
  } catch (error) {
    console.error('Ошибка удаления пиццы:', error);
  }
}

// Утилиты
function getStatusIcon(status) {
  const icons = {
    new: 'star',
    cooking: 'fire',
    delivering: 'truck',
    completed: 'check-circle',
    cancelled: 'x-circle'
  };
  return icons[status] || 'question';
}

function getStatusText(status) {
  const texts = {
    new: 'Новый заказ',
    cooking: 'В приготовлении',
    delivering: 'Доставляется',
    completed: 'Выполнен',
    cancelled: 'Отменён'
  };
  return texts[status] || status;
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString('ru-RU', { 
    day: 'numeric', 
    month: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}
