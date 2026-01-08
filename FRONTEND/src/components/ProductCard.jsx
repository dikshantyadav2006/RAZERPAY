import { useState } from 'react';
import axios from 'axios';

const ProductCard = ({ product }) => {
    const [loading, setLoading] = useState(false);

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setLoading(true);
        
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
            alert('Razorpay SDK failed to load');
            setLoading(false);
            return;
        }

        try {
            // Create order on backend
            const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/create-order`, {
                amount: product.price,
                productId: product.id
            });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.order.amount,
                currency: data.order.currency,
                name: 'My Store',
                description: product.name,
                order_id: data.order.id,
                handler: async (response) => {
                    try {
                        const verifyRes = await axios.post(
                            `${import.meta.env.VITE_API_URL}/verify-payment`,
                            response
                        );
                        if (verifyRes.data.success) {
                            alert('Payment successful! Thank you for your purchase.');
                        }
                    } catch (error) {
                        alert('Payment verification failed');
                    }
                },
                prefill: {
                    name: 'Customer Name',
                    email: 'customer@example.com',
                    contact: '9999999999'
                },
                theme: {
                    color: '#3399cc'
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();
        } catch (error) {
            console.error('Payment error:', error);
            alert('Payment failed. Please try again.');
        }
        
        setLoading(false);
    };

    return (
        <div className="product-card">
            <img src={product.image} alt={product.name} />
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <div className="price">₹{product.price}</div>
            <button 
                onClick={handlePayment} 
                disabled={loading}
                className="buy-btn"
            >
                {loading ? 'Processing...' : 'Buy Now'}
            </button>
        </div>
    );
};

export default ProductCard;

