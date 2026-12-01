const buttons = document.querySelectorAll('button');
const cards = document.querySelectorAll('article');

buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Bosilgan tugma matnini kichik harflarga o'tkazib olish
        const selectedDistrict = button.textContent.trim().toLowerCase();

        // Tugmalar orasida faollikni yangilash
        buttons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Kvartira kartochkalarini saralash
        cards.forEach(card => {
            // Kartochka ichidagi <span> (tuman nomi) matnini olish
            const districtText = card.querySelector('span').textContent.trim().toLowerCase();

            if (selectedDistrict === 'barchasi' || districtText.includes(selectedDistrict)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});