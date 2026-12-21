(() => {
 const service = new URLSearchParams(location.search).get('service');
 if (service !== 'Custom CRM') return;
 const copy = document.getElementById('consult-lede');
 if (copy) copy.textContent = 'Tell us how your team tracks enquiries today. We’ll talk through what a custom CRM could simplify, from assigning leads to making follow-ups visible.';
})();
