require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}`);
    console.log(`API Test: http://localhost:${PORT}/api/test`);
});