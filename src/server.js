const dotenv = require('dotenv');
const { connectToDatabase } = require('./config/db');
const { createApp } = require('./app');

dotenv.config();

const app = createApp();
const PORT = process.env.PORT || 3000;

// const mongoUrl = process.env.MONGODB_URI;
// connectToDatabase(mongoUrl)
//   .then(() => {
//     app.listen(PORT, () => {
//       console.log(`Server listening on port ${PORT}`);
//     });
//   })
//   .catch((err) => {
//     console.error('Failed to connect to MongoDB', err);
//     process.exit(1);
//   });


  const mongoUrl = "mongodb+srv://sanjaypradhan:vIwutDFzQJHd4pVN@namastenode.2gy1w52.mongodb.net/devTinder"
  connectToDatabase(mongoUrl)
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB', err);
      process.exit(1);
    });

