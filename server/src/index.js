import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

const port = Number(process.env.PORT) || 4000;
const publicDir = resolve(process.cwd(), 'public');

const cloudKitchenContent = {
  brand: {
    name: 'SkyBowl Cloud Kitchen',
    slogan: 'Fresh food, lightning-fast delivery',
    location: 'Hyderabad'
  },
  highlights: [
    { id: 1, label: 'Avg Delivery Time', value: '28 mins' },
    { id: 2, label: 'Active Chefs', value: '14' },
    { id: 3, label: 'Live Orders', value: '76' },
    { id: 4, label: 'Customer Rating', value: '4.8/5' }
  ],
  banners: [
    {
      id: 'b1',
      title: 'Weekend Combo Festival',
      description: 'Get up to 30% OFF on family bowls and biryani combos.',
      cta: 'Order Combo'
    },
    {
      id: 'b2',
      title: 'Healthy Monday Bowls',
      description: 'Low-calorie salad bowls with free protein add-ons.',
      cta: 'Explore Healthy Menu'
    }
  ],
  categories: [
    { id: 'all', name: 'All' },
    { id: 'bowls', name: 'Rice Bowls' },
    { id: 'biryani', name: 'Biryani' },
    { id: 'starters', name: 'Starters' },
    { id: 'desserts', name: 'Desserts' }
  ],
  menu: [
    {
      id: 'm1',
      name: 'Peri Peri Chicken Bowl',
      category: 'bowls',
      price: 219,
      prepTime: '20 mins',
      rating: 4.7,
      tags: ['Chef Special', 'Spicy']
    },
    {
      id: 'm2',
      name: 'Classic Veg Biryani',
      category: 'biryani',
      price: 179,
      prepTime: '25 mins',
      rating: 4.5,
      tags: ['Bestseller']
    },
    {
      id: 'm3',
      name: 'Smokey Paneer Tikka',
      category: 'starters',
      price: 149,
      prepTime: '18 mins',
      rating: 4.6,
      tags: ['Protein Rich']
    },
    {
      id: 'm4',
      name: 'Double Chocolate Mousse',
      category: 'desserts',
      price: 109,
      prepTime: '10 mins',
      rating: 4.9,
      tags: ['New']
    },
    {
      id: 'm5',
      name: 'Tangy Tofu Bowl',
      category: 'bowls',
      price: 199,
      prepTime: '17 mins',
      rating: 4.4,
      tags: ['Vegan']
    }
  ],
  kitchenQueue: [
    { id: '#ORD1023', status: 'Cooking', eta: '14 mins' },
    { id: '#ORD1024', status: 'Packed', eta: '8 mins' },
    { id: '#ORD1025', status: 'Out for Delivery', eta: '22 mins' }
  ]
};

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(JSON.stringify(payload));
};

const parseBody = (req) =>
  new Promise((resolveBody, rejectBody) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        rejectBody(new Error('Request too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolveBody(body ? JSON.parse(body) : {});
      } catch {
        rejectBody(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', rejectBody);
  });

const server = createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && requestUrl.pathname === '/api/content') {
    sendJson(res, 200, cloudKitchenContent);
    return;
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/orders') {
    try {
      const { customerName, phone, itemId } = await parseBody(req);
      if (!customerName || !phone || !itemId) {
        sendJson(res, 400, { error: 'customerName, phone and itemId are required.' });
        return;
      }

      const item = cloudKitchenContent.menu.find((menuItem) => menuItem.id === itemId);
      if (!item) {
        sendJson(res, 404, { error: 'Requested menu item not found.' });
        return;
      }

      const orderId = `ORD${Math.floor(1000 + Math.random() * 9000)}`;
      sendJson(res, 201, {
        message: 'Order created successfully',
        order: {
          id: orderId,
          customerName,
          phone,
          item,
          eta: `${20 + Math.floor(Math.random() * 15)} mins`
        }
      });
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === 'GET') {
    const safePath = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
    const filePath = join(publicDir, safePath);
    try {
      const data = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] || 'text/plain; charset=utf-8' });
      res.end(data);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
    return;
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

server.listen(port, () => {
  console.log(`Cloud Kitchen server running at http://localhost:${port}`);
});
