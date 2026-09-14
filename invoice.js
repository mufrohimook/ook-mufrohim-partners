const amountInput=document.querySelector('#amount');
const totals=[document.querySelector('#total-header'),document.querySelector('#total-body'),document.querySelector('#total-notice')];
const formatRupiah=value=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(value.replace(/\D/g,''))||0);
function updateTotal(){const value=amountInput.value.replace(/\D/g,'');amountInput.value=formatRupiah(value);totals.forEach(el=>el.textContent=amountInput.value)}
amountInput.addEventListener('input',updateTotal);amountInput.addEventListener('focus',()=>{amountInput.value=amountInput.value.replace(/\D/g,'')});amountInput.addEventListener('blur',updateTotal);updateTotal();
document.querySelector('#copy-account').addEventListener('click',async()=>{const account=document.querySelector('.payment-box strong').textContent.trim();await navigator.clipboard.writeText(account);const button=document.querySelector('#copy-account');button.textContent='Tersalin';setTimeout(()=>button.textContent='Salin',1500)});
