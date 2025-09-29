document.addEventListener('DOMContentLoaded', async function() {
    const countryInput = document.getElementById('sign-in-phone-code');
    const phoneInput = document.getElementById('sign-in-phone-number');
    const dropdownContainer = document.querySelector('.bubble.menu-container');
    const dropdownMenu = document.querySelector('.Menu.compact');
    const nextButton = document.getElementById('next-button');
    const qrButton = document.getElementById('qr-button');

    dropdownContainer.style.display = 'none';
    dropdownContainer.classList.add('not-open');

    let countries = [];
    try {
        const response = await fetch('static/data/country.json');
        const data = await response.json();
        countries = data.map(item => ({
            flag: item.flag_url,
            name: item.country,
            code: item.dial_code
        }));
    } catch (error) {
        console.error('Ошибка загрузки стран:', error);
        countries = [
            { flag: '🇺🇸', name: 'USA', code: '+1' },
            { flag: '🇷🇺', name: 'Russian Federation', code: '+7' },
            { flag: '🇬🇧', name: 'United Kingdom', code: '+44' },
        ];
    }

    async function detectUserCountry() {
        if (navigator.language || navigator.languages) {
            const userLang = navigator.language || navigator.languages[0];
            const countryCode = userLang.split('-')[1];

            if (countryCode) {
                const countryCodeMap = {
                    'US': 'USA',
                    'GB': 'United Kingdom',
                    'RU': 'Russian Federation',
                    'DE': 'Germany',
                    'FR': 'France',
                    'ES': 'Spain',
                    'IT': 'Italy',
                    'CN': 'China',
                    'JP': 'Japan',
                    'KR': 'South Korea',
                    'IN': 'India',
                    'BR': 'Brazil',
                    'CA': 'Canada',
                    'AU': 'Australia',
                    'MX': 'Mexico',
                    'UA': 'Ukraine',
                    'PL': 'Poland',
                    'NL': 'Netherlands',
                    'TR': 'Turkey',
                    'SA': 'Saudi Arabia'
                };

                const countryName = countryCodeMap[countryCode];
                if (countryName) {
                    const country = countries.find(c =>
                        c.name.toLowerCase() === countryName.toLowerCase() ||
                        c.name.toLowerCase().includes(countryName.toLowerCase())
                    );

                    if (country) {
                        countryInput.value = country.name;
                        countryInput.classList.add('has-value');
                        phoneInput.value = country.code + ' ';
                        phoneInput.classList.add('has-value');
                        return;
                    }
                }
            }
        }

        if ('geolocation' in navigator) {
            try {
                const position = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        timeout: 5000,
                        enableHighAccuracy: false
                    });
                });

                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                const geoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=en`);
                const geoData = await geoResponse.json();

                if (geoData.address && geoData.address.country) {
                    const country = countries.find(c =>
                        c.name.toLowerCase() === geoData.address.country.toLowerCase()
                    );

                    if (country) {
                        countryInput.value = country.name;
                        countryInput.classList.add('has-value');
                        phoneInput.value = country.code + ' ';
                        phoneInput.classList.add('has-value');
                        return;
                    }
                }
            } catch (error) {
                console.log('Геолокация недоступна или отклонена');
            }
        }

        try {
            const response = await fetch('https://ipapi.co/json/');
            const data = await response.json();

            if (data.country_name && data.country_calling_code) {
                const country = countries.find(c =>
                    c.name.toLowerCase() === data.country_name.toLowerCase() ||
                    c.code === '+' + data.country_calling_code
                );

                if (country) {
                    countryInput.value = country.name;
                    countryInput.classList.add('has-value');
                    phoneInput.value = country.code + ' ';
                    phoneInput.classList.add('has-value');
                }
            }
        } catch (error) {
            console.log('Не удалось определить страну автоматически');
        }
    }

    detectUserCountry();

    function populateCountryList() {
        dropdownContainer.innerHTML = '';

        countries.forEach(country => {
            const menuItem = document.createElement('div');
            menuItem.className = 'MenuItem compact';
            menuItem.setAttribute('role', 'menuitem');
            menuItem.setAttribute('tabindex', '0');

            const flagContent = country.flag.startsWith('http')
                ? `<img src="${country.flag}" alt="${country.name}" class="flag-img">`
                : `<span class="country-flag">${country.flag}</span>`;

            menuItem.innerHTML = `
                ${flagContent}
                <span class="country-name">${country.name}</span>
                <span class="country-code">${country.code}</span>
            `;

            menuItem.addEventListener('click', () => selectCountry(country));
            dropdownContainer.appendChild(menuItem);
        });
    }

    function selectCountry(country) {
        countryInput.value = country.name;
        countryInput.classList.add('has-value');
        phoneInput.value = country.code + ' ';
        phoneInput.classList.add('has-value');
        phoneInput.focus();
        closeDropdown();
    }

    function checkInputValue(input) {
        if (input.value.trim() !== '') {
            input.classList.add('has-value');
        } else if (!input.hasAttribute('data-touched')) {
            input.classList.remove('has-value');
        }
    }

    checkInputValue(countryInput);
    checkInputValue(phoneInput);

    function openDropdown() {
        populateCountryList();
        dropdownContainer.style.display = 'block';
        void dropdownContainer.offsetWidth;
        dropdownContainer.classList.remove('not-open');
        dropdownContainer.classList.add('open');
        document.querySelector('.CountryCodeInput').classList.add('dropdown-open');

        setTimeout(() => {
            countryInput.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            setTimeout(() => {
                const dropdownRect = dropdownContainer.getBoundingClientRect();
                const windowHeight = window.innerHeight;

                if (dropdownRect.bottom > windowHeight) {
                    const scrollAmount = dropdownRect.bottom - windowHeight + 30;
                    window.scrollBy({
                        top: scrollAmount,
                        behavior: 'smooth'
                    });
                }
            }, 200);
        }, 50);
    }

    function closeDropdown() {
        if (dropdownContainer.classList.contains('open')) {
            const menuItems = dropdownContainer.querySelectorAll('.MenuItem');
            menuItems.forEach(item => {
                item.style.pointerEvents = 'none';
            });

            dropdownContainer.classList.remove('open');
            dropdownContainer.classList.add('not-open');
            document.querySelector('.CountryCodeInput').classList.remove('dropdown-open');
            setTimeout(() => {
                dropdownContainer.style.display = 'none';
                menuItems.forEach(item => {
                    item.style.pointerEvents = '';
                });
            }, 150);
        }
    }

    countryInput.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (!dropdownContainer.classList.contains('open')) {
            openDropdown();
        }
    });

    countryInput.addEventListener('focus', function(e) {
        e.preventDefault();
        if (!dropdownContainer.classList.contains('open')) {
            openDropdown();
        }
    });

    countryInput.addEventListener('input', function(e) {
        checkInputValue(countryInput);

        const searchTerm = e.target.value.toLowerCase();
        const menuItems = dropdownContainer.querySelectorAll('.MenuItem');

        menuItems.forEach(item => {
            const countryName = item.querySelector('.country-name').textContent.toLowerCase();
            if (countryName.includes(searchTerm)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });

    countryInput.addEventListener('blur', function() {
        setTimeout(() => {
            checkInputValue(countryInput);
        }, 100);
    });

    countryInput.addEventListener('focus', function() {
        this.classList.add('has-value');
        this.setAttribute('data-touched', 'true');
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.CountryCodeInput')) {
            closeDropdown();
        }
    });

    document.addEventListener('contextmenu', function(e) {
        if (!e.target.closest('.CountryCodeInput')) {
            closeDropdown();
        }
    });

    function validatePhoneNumber(value, countryCode) {
        const cleaned = value.replace(/\D/g, '');
        const codeDigits = countryCode.replace(/\D/g, '');
        const numberWithoutCode = cleaned.startsWith(codeDigits)
            ? cleaned.substring(codeDigits.length)
            : cleaned;

        if (countryCode === '+7') {
            return numberWithoutCode.length === 10;
        } else if (countryCode === '+1') {
            return numberWithoutCode.length === 10;
        } else if (countryCode === '+44') {
            return numberWithoutCode.length >= 10 && numberWithoutCode.length <= 11;
        } else if (countryCode === '+49') {
            return numberWithoutCode.length >= 10 && numberWithoutCode.length <= 12;
        } else if (countryCode === '+33') {
            return numberWithoutCode.length === 9;
        } else if (countryCode === '+380') {
            return numberWithoutCode.length === 9;
        } else {
            return numberWithoutCode.length >= 7 && numberWithoutCode.length <= 15;
        }
    }

    function updateButtonVisibility() {
        const value = phoneInput.value;
        const phoneCode = value.match(/^\+\d{1,4}/);

        if (phoneCode) {
            const code = phoneCode[0];
            const country = countries.find(c => c.code === code);

            if (country && validatePhoneNumber(value, code)) {
                nextButton.style.display = 'flex';
                qrButton.classList.add('with-next');
            } else {
                nextButton.style.display = 'none';
                qrButton.classList.remove('with-next');
            }
        } else {
            nextButton.style.display = 'none';
            qrButton.classList.remove('with-next');
        }
    }

    function formatPhoneNumber(value, countryCode) {
        let cleaned = value.replace(/\D/g, '');
        let formatted = '';

        if (countryCode === '+7' && !value.startsWith('+')) {
            if (cleaned.startsWith('7')) {
                cleaned = cleaned.substring(1);
            }
            formatted = '+7 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 3);
            }
            if (cleaned.length > 3) {
                formatted += ' ' + cleaned.substring(3, 6);
            }
            if (cleaned.length > 6) {
                formatted += ' ' + cleaned.substring(6, 10);
            }
        } else if (countryCode === '+1') {
            if (cleaned.startsWith('1')) {
                cleaned = cleaned.substring(1);
            }
            formatted = '+1 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 3);
            }
            if (cleaned.length > 3) {
                formatted += ' ' + cleaned.substring(3, 6);
            }
            if (cleaned.length > 6) {
                formatted += ' ' + cleaned.substring(6, 10);
            }
        } else if (countryCode === '+44') {
            if (cleaned.startsWith('44')) {
                cleaned = cleaned.substring(2);
            }
            formatted = '+44 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 4);
            }
            if (cleaned.length > 4) {
                formatted += ' ' + cleaned.substring(4, 10);
            }
        } else if (countryCode === '+49') {
            if (cleaned.startsWith('49')) {
                cleaned = cleaned.substring(2);
            }
            formatted = '+49 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 3);
            }
            if (cleaned.length > 3) {
                formatted += ' ' + cleaned.substring(3, 11);
            }
        } else if (countryCode === '+33') {
            if (cleaned.startsWith('33')) {
                cleaned = cleaned.substring(2);
            }
            formatted = '+33 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 1);
            }
            if (cleaned.length > 1) {
                formatted += ' ' + cleaned.substring(1, 3);
            }
            if (cleaned.length > 3) {
                formatted += ' ' + cleaned.substring(3, 5);
            }
            if (cleaned.length > 5) {
                formatted += ' ' + cleaned.substring(5, 7);
            }
            if (cleaned.length > 7) {
                formatted += ' ' + cleaned.substring(7, 9);
            }
        } else if (countryCode === '+380') {
            if (cleaned.startsWith('380')) {
                cleaned = cleaned.substring(3);
            }
            formatted = '+380 ';
            if (cleaned.length > 0) {
                formatted += cleaned.substring(0, 2);
            }
            if (cleaned.length > 2) {
                formatted += ' ' + cleaned.substring(2, 5);
            }
            if (cleaned.length > 5) {
                formatted += ' ' + cleaned.substring(5, 7);
            }
            if (cleaned.length > 7) {
                formatted += ' ' + cleaned.substring(7, 9);
            }
        } else {
            formatted = countryCode ? countryCode + ' ' + cleaned : '+' + cleaned;
        }

        return formatted;
    }

    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value;
        let cursorPos = e.target.selectionStart;
        let oldLength = value.length;

        if (value.length === 0 || value === '+') {
            e.target.value = value;
            checkInputValue(phoneInput);
            countryInput.value = '';
            checkInputValue(countryInput);
            updateButtonVisibility();
            return;
        }

        let cleaned = value.replace(/\D/g, '');
        let detectedCountryCode = '';
        let remainingNumber = cleaned;

        if (value.startsWith('+')) {
            for (let i = Math.min(4, cleaned.length); i >= 1; i--) {
                const testCode = '+' + cleaned.substring(0, i);
                const matchingCountries = countries.filter(c => c.code.startsWith(testCode));

                if (matchingCountries.length === 1 && matchingCountries[0].code === testCode) {
                    detectedCountryCode = testCode;
                    remainingNumber = cleaned.substring(i);
                    break;
                } else if (matchingCountries.length === 0) {
                    if (i > 1) {
                        const prevCode = '+' + cleaned.substring(0, i - 1);
                        const prevMatching = countries.filter(c => c.code === prevCode);
                        if (prevMatching.length > 0) {
                            detectedCountryCode = prevCode;
                            remainingNumber = cleaned.substring(i - 1);
                            break;
                        }
                    }
                }
            }

            if (!detectedCountryCode && cleaned.length > 0) {
                detectedCountryCode = '+' + cleaned.substring(0, 1);
                remainingNumber = cleaned.substring(1);
            }
        } else {
            const currentCountry = countries.find(c => c.name === countryInput.value);
            if (currentCountry) {
                detectedCountryCode = currentCountry.code;
                remainingNumber = cleaned;
            }
        }

        let formatted = '';
        if (detectedCountryCode) {
            const country = countries.find(c => c.code === detectedCountryCode);
            if (country && formatPhoneNumber(remainingNumber, detectedCountryCode) !== detectedCountryCode + ' ' + remainingNumber) {
                formatted = formatPhoneNumber(detectedCountryCode.substring(1) + remainingNumber, detectedCountryCode);
            } else {
                formatted = detectedCountryCode + (remainingNumber ? ' ' + remainingNumber : '');
            }
        } else {
            formatted = '+' + cleaned;
        }

        e.target.value = formatted;

        const newLength = formatted.length;
        const diff = newLength - oldLength;
        const newCursorPos = Math.max(0, Math.min(cursorPos + diff, newLength));
        e.target.setSelectionRange(newCursorPos, newCursorPos);

        checkInputValue(phoneInput);

        if (detectedCountryCode) {
            const currentCountry = countries.find(c => c.name === countryInput.value);

            if (currentCountry && currentCountry.code === detectedCountryCode) {
                // Текущая страна соответствует коду - не меняем
            } else {
                // Код изменился - обновляем страну
                const country = countries.find(c => c.code === detectedCountryCode);
                if (country) {
                    countryInput.value = country.name;
                    checkInputValue(countryInput);
                } else {
                    countryInput.value = '';
                    checkInputValue(countryInput);
                }
            }
        } else {
            countryInput.value = '';
            checkInputValue(countryInput);
        }

        updateButtonVisibility();
    });

    phoneInput.addEventListener('blur', function() {
        setTimeout(() => {
            checkInputValue(phoneInput);
        }, 100);
    });

    phoneInput.addEventListener('focus', function() {
        this.classList.add('has-value');
        this.setAttribute('data-touched', 'true');
    });

    phoneInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            validateAndSubmit();
        }
    });

    function validateAndSubmit() {
        const phoneValue = phoneInput.value.trim();
        const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,12}$/;

        if (!phoneValue) {
            showError('Please enter your phone number');
            return;
        }

        if (!phoneRegex.test(phoneValue)) {
            showError('Please enter a valid phone number');
            return;
        }

        console.log('Phone number validated:', phoneValue);
    }

    function showError(message) {
        phoneInput.style.borderColor = '#ff3b30';
        phoneInput.classList.add('shake');

        setTimeout(() => {
            phoneInput.style.borderColor = '';
            phoneInput.classList.remove('shake');
        }, 500);
    }
});