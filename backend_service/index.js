const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const authRouter = require('./routes/auth');
const foodsRouter = require('./routes/foods');
const ordersRouter = require('./routes/orders');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/auth', authRouter);
app.use('/foods', foodsRouter);
app.use('/orders', ordersRouter);

app.get('/', (req, res) => res.json({ok: true, service: 'Chuks Kitchen Backend'}));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
