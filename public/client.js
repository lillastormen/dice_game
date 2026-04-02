const socket = io();

const nameInput = document.getElementById('name');
const rollBtn = document.getElementById('rollBtn');
const currentTotal = document.getElementById('currentTotal');
const diceList = document.getElementById('diceList');

const commentInput = document.getElementById('commentInput');
const sendCommentBtn = document.getElementById('sendCommentBtn');
const commentList = document.getElementById('commentList');

function getName() {
    const name = nameInput.value.trim();
    return name || 'Incognito'
}

rollBtn.addEventListener('click', () => {
    const randomDice = Math.floor(Math.random() * 6 + 1);

    socket.emit('diceRoll', {
        name: getName(),
        roll: randomDice
    });
});

sendCommentBtn.addEventListener('click', () => {
    const message = commentInput.value.trim();

    if (!message) return;

    socket.emit('comment', {
        name: getName(),
        message
    });

    commentInput.value = '';
    commentInput.focus();
});

commentInput.addEventListener('keydown', (event) => {
    if(event.key === 'Enter') {
        sendCommentBtn.click();
    }
});

socket.on('totalSumUpdated', (sum) => {
    currentTotal.textContent = `Current total score: ${sum}`;
});

socket.on('diceRollResult', (data) => {
    currentTotal.textContent = `Your score: ${data.totalSum}`;

    const li = document.createElement('li');
    li.textContent = `[${data.timeStamp}] ${data.name} threw: ${data.roll}. Total score: ${data.totalSum}`;
    diceList.prepend(li);

  
});

socket.on('newComment', (data) => {
    const li = document.createElement('li');
    li.textContent = `[${data.timeStamp}] ${data.name}: ${data.message}`;
    commentList.prepend(li);
});
