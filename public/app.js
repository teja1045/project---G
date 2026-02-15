const { useEffect, useMemo, useState } = React;

function App() {
  const [content, setContent] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState('');
  const [orderForm, setOrderForm] = useState({ customerName: '', phone: '' });
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/content')
      .then((res) => res.json())
      .then((data) => {
        setContent(data);
        if (data.menu?.length) {
          setSelectedItem(data.menu[0].id);
        }
      })
      .catch(() => setMessage('Unable to load kitchen data right now.'));
  }, []);

  const filteredMenu = useMemo(() => {
    if (!content) return [];
    if (activeCategory === 'all') return content.menu;
    return content.menu.filter((item) => item.category === activeCategory);
  }, [content, activeCategory]);

  const submitOrder = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...orderForm, itemId: selectedItem })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to create order.');

      setMessage(`Order ${data.order.id} confirmed! ETA: ${data.order.eta}`);
      setOrderForm({ customerName: '', phone: '' });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!content) return <div className="loading">Loading cloud kitchen dashboard...</div>;

  return (
    <div className="app-shell">
      <header className="hero">
        <h1>{content.brand.name}</h1>
        <p>{content.brand.slogan}</p>
        <small>Serving: {content.brand.location}</small>
      </header>

      <section className="grid stats">
        {content.highlights.map((highlight) => (
          <article className="card" key={highlight.id}>
            <h3>{highlight.value}</h3>
            <p>{highlight.label}</p>
          </article>
        ))}
      </section>

      <section className="grid banners">
        {content.banners.map((banner) => (
          <article className="card banner" key={banner.id}>
            <h3>{banner.title}</h3>
            <p>{banner.description}</p>
            <button type="button">{banner.cta}</button>
          </article>
        ))}
      </section>

      <section className="menu-section">
        <div className="chips">
          {content.categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={category.id === activeCategory ? 'chip active' : 'chip'}
              onClick={() => setActiveCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="grid menu-grid">
          {filteredMenu.map((item) => (
            <article className="card menu-item" key={item.id}>
              <h3>{item.name}</h3>
              <p>₹{item.price}</p>
              <small>Prep: {item.prepTime}</small>
              <small>⭐ {item.rating}</small>
              <div className="tags">
                {item.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid two-col">
        <article className="card">
          <h2>Live Kitchen Queue</h2>
          {content.kitchenQueue.map((queueItem) => (
            <div key={queueItem.id} className="queue-row">
              <strong>{queueItem.id}</strong>
              <span>{queueItem.status}</span>
              <small>{queueItem.eta}</small>
            </div>
          ))}
        </article>

        <article className="card">
          <h2>Create Quick Order</h2>
          <form onSubmit={submitOrder}>
            <label>
              Customer Name
              <input
                value={orderForm.customerName}
                onChange={(event) => setOrderForm((prev) => ({ ...prev, customerName: event.target.value }))}
                required
              />
            </label>
            <label>
              Phone Number
              <input
                value={orderForm.phone}
                onChange={(event) => setOrderForm((prev) => ({ ...prev, phone: event.target.value }))}
                required
              />
            </label>
            <label>
              Menu Item
              <select value={selectedItem} onChange={(event) => setSelectedItem(event.target.value)}>
                {content.menu.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <button disabled={isSubmitting} type="submit">{isSubmitting ? 'Placing...' : 'Place Order'}</button>
          </form>
          {message && <p className="message">{message}</p>}
        </article>
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
