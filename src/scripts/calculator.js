export function initCalculator() {
  const worthInput = document.getElementById('calc-worth');
  const leadsInput = document.getElementById('calc-leads');
  const closeInput = document.getElementById('calc-close');

  const worthValEl = document.getElementById('calc-worth-val');
  const leadsValEl = document.getElementById('calc-leads-val');
  const closeValEl = document.getElementById('calc-close-val');
  const annualEl = document.getElementById('calc-annual');
  const breakdownEl = document.getElementById('calc-breakdown');

  if (!worthInput || !leadsInput || !closeInput) return;

  const formatNum = (n) => Math.round(n).toLocaleString('en-US');

  function setRangeFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty('--fill', `${pct}%`);
  }

  function update() {
    const worth = Number(worthInput.value);
    const leads = Number(leadsInput.value);
    const closePct = Number(closeInput.value);

    setRangeFill(worthInput);
    setRangeFill(leadsInput);
    setRangeFill(closeInput);

    worthValEl.textContent = `R${formatNum(worth)}`;
    leadsValEl.textContent = `${leads}`;
    closeValEl.textContent = `${closePct}%`;

    const newCustomersMo = leads * (closePct / 100);
    const monthlyRev = newCustomersMo * worth;
    const annualRev = monthlyRev * 12;

    annualEl.textContent = `R${formatNum(annualRev)}`;
    const customersFormatted = Number.isInteger(newCustomersMo)
      ? newCustomersMo.toString()
      : newCustomersMo.toFixed(1);
    breakdownEl.innerHTML = `<b>R${formatNum(monthlyRev)}</b>/mo · <b>${customersFormatted}</b> new customers/mo`;
  }

  [worthInput, leadsInput, closeInput].forEach((el) => {
    el.addEventListener('input', update);
  });

  update();
}
