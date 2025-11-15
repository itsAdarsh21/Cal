
const displayNumber = document.querySelector(".display-number");
const displayWords = document.querySelector(".display-words");
const overlay = document.getElementById("overlay");
const currencyPanel = document.getElementById("currencyPanel");
const body = document.body;
const modeIcon = document.getElementById("modeIcon");
const modeText = document.getElementById("modeText");

let current = "";
let previous = "";
let operator = null;
let grandTotal = 0;

// Theme Toggle - Click on mode indicator
const modeToggle = document.getElementById('modeToggle');

modeToggle.addEventListener('click', () => {
    body.classList.toggle('light-theme');

    if (body.classList.contains('light-theme')) {
        modeIcon.textContent = '🌸';
        modeText.textContent = 'Light mode';
    } else {
        modeIcon.textContent = '🌙';
        modeText.textContent = 'Night mode';
    }

    playSound();
});

// Sound
const clickSound = new Audio("https://www.fesliyanstudios.com/play-mp3/387");
clickSound.volume = 0.3;

function playSound() {
    clickSound.currentTime = 0;
    clickSound.play().catch(() => { });
}

function updateDisplay(number, words = "") {
    displayNumber.textContent = number;
    displayWords.textContent = words;
}

function numberToWords(num) {
    if (num === "Error") return "Invalid calculation";
    let n = Math.abs(parseInt(num));
    if (isNaN(n)) return "";

    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function twoDigits(n) {
        if (n < 10) return ones[n];
        if (n < 20) return teens[n - 10];
        return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    }

    if (n === 0) return "Zero";

    let output = "";
    let crore = Math.floor(n / 10000000);
    if (crore) {
        output += twoDigits(crore) + " Crore ";
        n %= 10000000;
    }

    let lakh = Math.floor(n / 100000);
    if (lakh) {
        output += twoDigits(lakh) + " Lakh ";
        n %= 100000;
    }

    let thousand = Math.floor(n / 1000);
    if (thousand) {
        output += twoDigits(thousand) + " Thousand ";
        n %= 1000;
    }

    let hundred = Math.floor(n / 100);
    if (hundred) {
        output += ones[hundred] + " Hundred ";
        n %= 100;
    }

    if (n > 0) output += twoDigits(n);

    return (parseInt(num) < 0 ? "Minus " : "") + output.trim();
}

function clearAll() {
    current = "";
    previous = "";
    operator = null;
    updateDisplay("0", "");
}

function backspace() {
    if (current.length > 0) {
        current = current.slice(0, -1);
        updateDisplay(current || "0", current ? numberToWords(current.split('.')[0]) : "");
    }
}

function appendNumber(num) {
    if (num === "." && current.includes(".")) return;
    current += num;
    updateDisplay(current, numberToWords(current.split('.')[0]));
}

function chooseOperator(op) {
    if (current === "") return;
    if (previous !== "") calculate(false);
    operator = op;
    previous = current;
    current = "";
}

function percentage() {
    if (current === "") return;
    const value = parseFloat(current) / 100;
    current = String(value);
    updateDisplay(current, numberToWords(current.split('.')[0]));
}

function calculate(addToGT = true) {
    if (!operator || current === "" || previous === "") return;

    const a = parseFloat(previous);
    const b = parseFloat(current);
    let result = 0;

    switch (operator) {
        case "+": result = a + b; break;
        case "−": result = a - b; break;
        case "×": result = a * b; break;
        case "÷": result = b === 0 ? "Error" : a / b; break;
    }

    if (addToGT && !isNaN(result) && result !== "Error") {
        grandTotal += result;
    }

    const displayResult = result === "Error" ? "Error" : result.toLocaleString('en-IN', { maximumFractionDigits: 8 });
    updateDisplay(displayResult, numberToWords(Math.round(result)));
    current = String(result);
    previous = "";
    operator = null;
}

function showGT() {
    const displayGT = grandTotal.toLocaleString('en-IN', { maximumFractionDigits: 8 });
    updateDisplay(displayGT, numberToWords(Math.round(grandTotal)));
    current = String(grandTotal);
}

document.querySelectorAll(".buttons button").forEach(btn => {
    btn.addEventListener("click", () => {
        playSound();
        const value = btn.textContent.trim();

        if (!isNaN(value)) appendNumber(value);
        else if (value === ".") appendNumber(".");
        else if (value === "C") current = "", updateDisplay("0", "");
        else if (value === "⌫") backspace();
        else if (value === "GT") showGT();
        else if (value === "%") percentage();
        else if (["+", "−", "×", "÷"].includes(value)) chooseOperator(value);
        else if (value === "=") calculate();
    });
});

document.addEventListener("keydown", (e) => {
    if (!isNaN(e.key)) { playSound(); appendNumber(e.key); }
    if (["+", "-", "*", "/"].includes(e.key)) {
        playSound();
        const op = e.key === "*" ? "×" : e.key === "/" ? "÷" : e.key === "-" ? "−" : e.key;
        chooseOperator(op);
    }
    if (e.key === "Enter") { playSound(); calculate(); }
    if (e.key === "Backspace") { playSound(); backspace(); }
    if (e.key === ".") { playSound(); appendNumber("."); }
    if (e.key === "Escape") { playSound(); clearAll(); }
    if (e.key === "%") { playSound(); percentage(); }
});

const rates = {
    INR: 1,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0096,
    JPY: 1.80,
    KRW: 14.53
};

function togglePanel() {
    currencyPanel.classList.toggle("open");
    overlay.classList.toggle("active");
}

document.getElementById("openCurrencyPanel").addEventListener("click", togglePanel);
document.getElementById("closeCurrencyPanel").addEventListener("click", togglePanel);
overlay.addEventListener("click", togglePanel);

document.querySelectorAll(".currency-list button").forEach(btn => {
    btn.addEventListener("click", () => {
        const currency = btn.dataset.c;
        convertCurrency(currency);
        togglePanel();
        playSound();
    });
});

function convertCurrency(currency) {
    if (!current || current === "Error") return;

    let value = parseFloat(current);
    let converted = value * rates[currency];

    let formatted = converted.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

    updateDisplay(
        formatted + " " + currency,
        numberToWords(Math.round(converted))
    );
}

// Initialize display
updateDisplay("0", "Zero");
