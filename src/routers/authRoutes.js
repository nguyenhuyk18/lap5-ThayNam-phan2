const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const userModels = require('../models/User');

router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        // const user = new userModels({})
        await userModels.insertOne({ username: username, password: password });

        res.status(201).json({ message: 'Đăng ký tài khoản thành công !!!' });
        return;

    } catch (error) {
        res.status(500).json({ message: 'Đăng ký tài khoản không thành công !!!' });
        return;
    }
})

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const rs = await userModels.findOne({ username: username });

        if (!rs) {
            res.status(404).json({ message: 'Không tìm thấy tài khoản !!!' });
            return;
        }

        if (!bcrypt.compareSync(password, rs.password)) {
            res.status(400).json({ message: 'Username hoặc password không đúng hãy thử lại !!!' });
            return;
        }

        req.session.user = rs;

        res.cookie('sid', req.sessionID, {
            maxAge: 60 * 60 * 1000,// 1h
            httpOnly: true,
            secure: false
        });

        res.status(201).json({ message: 'Chúc mừng bạn đã đăng nhập thành công !!!' });

        return;

    } catch (error) {
        res.status(500).json({ message: 'Server bị lỗi thử lại sau !!!' });
        return;
    }
})


router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ error: 'Loutout Failed' });
    })
    res.clearCookie('sid')
    res.clearCookie('connect.sid');
    res.status(201).json({ message: 'Logout Thành Công' })
})


router.get('/profile', async (req, res) => {
    if (!req.session.user) {
        res.status(401).json({ message: 'Không có thẩm quyền' });
        return;
    }

    const user = await userModels.findOne({ username: req.session.user.username }).select('-password');
    res.status(200).json(user);

})

// Xuất router
module.exports = router;