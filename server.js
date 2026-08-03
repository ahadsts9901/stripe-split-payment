import 'dotenv/config'; // Auto-loads .env variables
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

// Stripe instance initialize karein
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Frontend files serve karne ke liye

// Payment Intent Route
app.post('/api/create-split-payment', async (req, res) => {
    try {
        const totalAmount = 10000;      // $100 in cents
        const destinationAmount = 9000; // $90 in cents (Jo doosre account me jayega)
        const { connectedAccountId } = req.body; 

        if (!connectedAccountId) {
            return res.status(400).json({ error: "Connected Account ID is required!" });
        }

        // Create PaymentIntent with Destination Charge
        const paymentIntent = await stripe.paymentIntents.create({
            amount: totalAmount,
            currency: 'usd',
            payment_method_types: ['card'],
            
            // Split Mechanism
            transfer_data: {
                amount: destinationAmount, 
                destination: connectedAccountId, 
            },
        });

        // Client Secret response me bhejein
        res.status(200).json({
            clientSecret: paymentIntent.client_secret
        });

    } catch (error) {
        console.error("Stripe Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`ES Module Server running on port ${PORT}`));