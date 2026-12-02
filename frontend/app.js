const buttons = document.querySelectorAll('button');
const cards = document.querySelectorAll('article');

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const selectedDistrict = button.textContent.trim().toLowerCase();

        buttons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        cards.forEach(card => {
            const districtText = card.querySelector('span').textContent.trim().toLowerCase();

            if (selectedDistrict === 'barchasi' || districtText.includes(selectedDistrict)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});