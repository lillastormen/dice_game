const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const playerTotals = {};

io.on('connection', (socket) => {
    console.log('Connected: ', socket.id);

    // socket.emit('totalSumUpdated', totalSum);

    socket.on('diceRoll', (data) => {
        const { name, roll } = data;

        if (
            typeof name !== 'string' ||
            typeof roll !== 'number' ||
            roll < 1 ||
            roll > 6
        ) {
            return
        }

        const playerName = name.trim() || 'Incognito';

        //creating player totals if there's none
        if(!playerTotals[playerName]) {
            playerTotals[playerName] = 0;
        }

        playerTotals[playerName] += roll;

        io.emit('diceRollResult', {
            name: playerName,
            roll,
            totalSum: playerTotals[playerName],
            timeStamp: new Date().toLocaleTimeString('sv-SE')
        });
    });

    //Comments
    socket.on('comment', (data) => {
        const { name, message} = data;

        if (
            typeof message !== 'string' ||
            !message.trim()
        ) {
            return
        }

        io.emit('newComment', {
            name: (name && name.trim()) || 'Incognito',
            message: message.trim(),
            timeStamp: new Date().toLocaleTimeString('sv-SE')
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server up and running on port ${PORT}`);
});