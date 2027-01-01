const form = document.querySelector("form");
const cardName = document.querySelector("#card__name");
const cardNumber = document.querySelector("#card__number");
const cardCvc = document.querySelector("#card__cvc");
const expiryMonth = document.querySelector("#card__exp");
const expiryYear = document.querySelector("#card__year");
const completedState = document.querySelector(".completed__state");
const continueBtn = document.querySelector("#continue");

// Card preview elements
const cardNumberText = document.querySelector(".card__number");
const cardNameText = document.querySelector(".card__name");
const cardExpiryMonthText = document.querySelector(".card__month");
const cardExpiryYearText = document.querySelector(".card__year");
const cardCvcText = document.querySelector(".cvc__number");

// Validation message elements
const nameError = document.querySelector(".name__error");
const numberError = document.querySelector(".num__error");
const cvcError = document.querySelector(".cvc__error");
const expiryError = document.querySelector(".exp__error");

const DEFAULT_CARD_NAME = "Jane Appleseed";
const DEFAULT_CARD_NUMBER = "0000 0000 0000 0000";
const DEFAULT_EXPIRY_VALUE = "00";
const DEFAULT_CVC = "000";
const ERROR_COLOR = "var(--primary-red)";
const VALID_COLOR = "var(--light-grayish-violet)";

// Keep the card preview in sync with the form inputs.
cardName.addEventListener("input", () => {
  cardName.value = cardName.value.slice(0, 20);
  cardNameText.textContent = cardName.value.trim() || DEFAULT_CARD_NAME;
});

cardNumber.addEventListener("input", () => {
  cardNumber.value = cardNumber.value.replace(/\D/g, "").slice(0, 16);
  cardNumberText.textContent = cardNumber.value
    ? numberFormat(cardNumber.value)
    : DEFAULT_CARD_NUMBER;
});

cardCvc.addEventListener("input", () => {
  cardCvc.value = cardCvc.value.replace(/\D/g, "").slice(0, 3);
  cardCvcText.textContent = cardCvc.value || DEFAULT_CVC;
});

expiryMonth.addEventListener("input", () => {
  expiryMonth.value = expiryMonth.value.replace(/\D/g, "").slice(0, 2);
  cardExpiryMonthText.textContent = expiryMonth.value || DEFAULT_EXPIRY_VALUE;
});

expiryYear.addEventListener("input", () => {
  expiryYear.value = expiryYear.value.replace(/\D/g, "").slice(0, 2);
  cardExpiryYearText.textContent = expiryYear.value || DEFAULT_EXPIRY_VALUE;
});

// Validate all fields and return true only when every field is valid.
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const card = {
    name: cardName.value,
    number: cardNumber.value,
    cvc: cardCvc.value,
    expiryMonth: expiryMonth.value,
    expiryYear: expiryYear.value,
  };

  if (!validateForm(card)) {
    return;
  }

  form.style.display = "none";
  completedState.style.display = "block";
});

function setFieldState(input, errorElement, message) {
  errorElement.textContent = message;
  input.style.borderColor = message ? ERROR_COLOR : VALID_COLOR;
  input.setAttribute("aria-invalid", String(Boolean(message)));
}

function validateForm(card) {
  let isValid = true;

  // Cardholder name
  const nameIsValid = card.name.trim().length > 0;
  setFieldState(
    cardName,
    nameError,
    nameIsValid ? "" : "Can't be blank"
  );
  isValid = nameIsValid && isValid;

  // Card number: exactly 16 digits (spaces and other characters are removed on input).
  let numberMessage = "";
  if (!card.number) {
    numberMessage = "Can't be blank";
  } else if (!/^\d{16}$/.test(card.number)) {
    numberMessage = "Must contain exactly 16 digits";
  }
  setFieldState(cardNumber, numberError, numberMessage);
  isValid = !numberMessage && isValid;

  // CVC: exactly three digits.
  let cvcMessage = "";
  if (!card.cvc) {
    cvcMessage = "Can't be blank";
  } else if (!/^\d{3}$/.test(card.cvc)) {
    cvcMessage = "Must contain exactly 3 digits";
  }
  setFieldState(cardCvc, cvcError, cvcMessage);
  isValid = !cvcMessage && isValid;

  // Expiration date must be a valid month/year and must not be in the past.
  const monthIsPresent = card.expiryMonth !== "";
  const yearIsPresent = card.expiryYear !== "";
  const monthIsValid = /^\d{2}$/.test(card.expiryMonth) &&
    Number(card.expiryMonth) >= 1 &&
    Number(card.expiryMonth) <= 12;
  const yearIsValid = /^\d{2}$/.test(card.expiryYear);

  let expiryMessage = "";
  if (!monthIsPresent || !yearIsPresent) {
    expiryMessage = "Can't be blank";
  } else if (!monthIsValid || !yearIsValid) {
    expiryMessage = "Enter a valid date (MM/YY)";
  } else {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const expiryFullYear = 2000 + Number(card.expiryYear);
    const expiryMonthNumber = Number(card.expiryMonth);
    const isExpired =
      expiryFullYear < currentYear ||
      (expiryFullYear === currentYear && expiryMonthNumber < currentMonth);

    if (isExpired) {
      expiryMessage = "Card has expired";
    }
  }

  expiryError.textContent = expiryMessage;
  expiryMonth.style.borderColor = expiryMessage ? ERROR_COLOR : VALID_COLOR;
  expiryYear.style.borderColor = expiryMessage ? ERROR_COLOR : VALID_COLOR;
  expiryMonth.setAttribute("aria-invalid", String(Boolean(expiryMessage)));
  expiryYear.setAttribute("aria-invalid", String(Boolean(expiryMessage)));
  isValid = !expiryMessage && isValid;

  return isValid;
}

// Return to the form so the user can enter another set of demo details.
continueBtn.addEventListener("click", () => {
  window.location.reload();
});

// Group digits in fours for the card preview.
function numberFormat(value) {
  return value.replace(/(\d{4})(?=\d)/g, "$1 ");
}
