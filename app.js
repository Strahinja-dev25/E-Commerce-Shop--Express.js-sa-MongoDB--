const path = require('path');

const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const session = require('express-session');

const errorController = require('./controllers/error');
const User = require('./models/user');

const app = express();

app.set('view engine', 'ejs');
app.set('views', 'views');

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const authRoutes = require('./routes/auth');

app.use(bodyParser.urlencoded({extended: false}));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ 
    secret: '7c8f92a3e6b45d31d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2',
    resave: false,
    saveUninitialized: false,
}));

// The user data we send to server, to know who is user and his id
app.use((req, res, next) => {
    User.findById('6a9e880f51f1fa3a752e855d')
        .then(user => {
            req.user = user;
            next();
        })
        .catch(err => console.log(err));
});

app.use('/admin', adminRoutes);
app.use(shopRoutes);
app.use(authRoutes);

app.use(errorController.getNotFound);

mongoose.connect('mongodb+srv://str4l3dev16_db_user:NwezqULLqAt0JYHv@moje-baze-podataka.fbccqlp.mongodb.net/shop?appName=Moje-Baze-Podataka')
    .then(result => {
        User.findOne()
            .then(user => {
                if(!user) {
                    const user = new User({
                        name: 'Max',
                        email: 'max@test.com',
                        cart: {
                            items: []
                        }
                    });
                    user.save();
                }
            })
            .catch(err => console.log(err));
        app.listen(3000);
    })
    .catch(err => console.log(err));
