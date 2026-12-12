const display = document.getElementById("display");
const historyEl = document.getElementById("history");

let expression = "";
let justCalculated = false;

function updateDisplay() {
  display.value = expression || "0";
  display.classList.remove("pop");
  void display.offsetWidth;
  display.classList.add("pop");
}

function appendValue(value) {
  if (justCalculated) {
    if (/[0-9.]/.test(value)) {
      expression = "";
      historyEl.textContent = "";
    }
    justCalculated = false;
  }

  const last = expression.slice(-1);
  if ("+-*/%".includes(value) && "+-*/%".includes(last)) {
    expression = expression.slice(0, -1) + value;
  } else {
    expression += value;
  }
  updateDisplay();
  highlightOperator();
}

function clearDisplay() {
  expression = "";
  historyEl.textContent = "";
  justCalculated = false;
  updateDisplay();
  highlightOperator();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
  highlightOperator();
}

function calculate() {
  if (!expression) return;
  try {
    let clean = expression.replace(/%/g, "/100");
    if (!/^[0-9+\-*/.() ]+$/.test(clean)) throw new Error("Invalid");
    if (/[+\-*/.]$/.test(clean)) clean = clean.slice(0, -1);

    const result = Function(`"use strict"; return (${clean})`)();
    if (!isFinite(result)) throw new Error("Invalid");

    historyEl.textContent = expression + " =";
    expression = String(Math.round(result * 100000000) / 100000000);
    justCalculated = true;
    updateDisplay();
    highlightOperator();
  } catch {
    display.value = "Error";
    expression = "";
  }
}

function highlightOperator() {
  document.querySelectorAll(".btn.op").forEach(b => b.classList.remove("active"));
  const last = expression.slice(-1);
  const btn = document.querySelector(`.btn.op[data-key="${last}"]`);
  if (btn) btn.classList.add("active");
}

document.querySelectorAll(".btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    if (key === "Escape") clearDisplay();
    else if (key === "Backspace") deleteLast();
    else if (key === "Enter") calculate();
    else appendValue(key);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); calculate(); flashKey("Enter"); }
  else if (e.key === "Escape") { clearDisplay(); flashKey("Escape"); }
  else if (e.key === "Backspace") { deleteLast(); flashKey("Backspace"); }
  else if (/^[0-9+\-*/%.]$/.test(e.key)) { appendValue(e.key); flashKey(e.key); }
});

function flashKey(key) {
  const btn = document.querySelector(`.btn[data-key="${key}"]`);
  if (!btn) return;
  btn.classList.add("key-pressed");
  setTimeout(() => btn.classList.remove("key-pressed"), 140);
}

updateDisplay();