import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from './components/ProductCard';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/products`);
        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load products');
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <div className="loading">Loading products...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="app">
      <header>
        <h1>🛒 My Store</h1>
        <p>Shop with Razorpay Payment</p>
      </header>

      <main className="products-container">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </main>

      <footer>
        <p>Powered by Razorpay</p>
      </footer>
    </div>
  );
}

export default App;
