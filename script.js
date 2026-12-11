const display = document.getElementById('display');
const expression = document.getElementById('expression');
const keys = document.querySelector('.keys');

let current = '0';
let previous = null;
let operator = null;
let shouldReset = false;

function render() {
  display.textContent = current;
  expression.textContent = previous !== null && operator
    ? `${formatNumber(previous)} ${operator}`
    : '';
}

function formatNumber(value) {
  return Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 10 });
}

function inputDigit(digit) {
  if (current === 'Ошибка' || shouldReset) {
    current = digit;
    shouldReset = false;
  } else if (current.replace('-', '').replace('.', '').length < 14) {
    current = current === '0' ? digit : current + digit;
  }
}

function inputDecimal() {
  if (current === 'Ошибка' || shouldReset) {
    current = '0.';
    shouldReset = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
}

function calculate() {
  if (previous === null || !operator) return;

  const left = Number(previous);
  const right = Number(current);
  let result;

  switch (operator) {
    case '+': result = left + right; break;
    case '−': result = left - right; break;
    case '×': result = left * right; break;
    case '÷': result = right === 0 ? NaN : left / right; break;
    default: return;
  }

  current = Number.isFinite(result)
    ? String(Number(result.toPrecision(11)))
    : 'Ошибка';
  previous = null;
  operator = null;
  shouldReset = true;
  document.querySelectorAll('.key--operator').forEach((key) => key.classList.remove('is-selected'));
}

function chooseOperator(nextOperator) {
  if (current === 'Ошибка') return;
  if (operator && !shouldReset) calculate();
  previous = current;
  operator = nextOperator;
  shouldReset = true;
  document.querySelectorAll('.key--operator').forEach((key) => {
    key.classList.toggle('is-selected', key.dataset.operator === nextOperator);
  });
}

function performAction(action) {
  switch (action) {
    case 'clear':
      current = '0';
      previous = null;
      operator = null;
      shouldReset = false;
      document.querySelectorAll('.key--operator').forEach((key) => key.classList.remove('is-selected'));
      break;
    case 'delete':
      if (current === 'Ошибка' || shouldReset) {
        current = '0';
        shouldReset = false;
      } else {
        current = current.length > 1 ? current.slice(0, -1) : '0';
        if (current === '-') current = '0';
      }
      break;
    case 'decimal': inputDecimal(); break;
    case 'sign':
      if (current !== '0' && current !== 'Ошибка') current = String(Number(current) * -1);
      break;
    case 'percent':
      if (current !== 'Ошибка') current = String(Number(current) / 100);
      break;
    case 'equals': calculate(); break;
  }
}

keys.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.digit !== undefined) inputDigit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action) performAction(button.dataset.action);
  render();
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
  else if (event.key === '.' || event.key === ',') inputDecimal();
  else if (event.key === '+') chooseOperator('+');
  else if (event.key === '-') chooseOperator('−');
  else if (event.key === '*') chooseOperator('×');
  else if (event.key === '/') chooseOperator('÷');
  else if (event.key === 'Enter' || event.key === '=') performAction('equals');
  else if (event.key === 'Backspace') performAction('delete');
  else if (event.key === 'Escape') performAction('clear');
  else return;

  event.preventDefault();
  render();
});

render();
