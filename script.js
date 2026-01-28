/* LifeLink frontend behaviour (app.js) */
const ID = (id) => document.getElementById(id);

function cryptoRandom(){return (Date.now()+Math.floor(Math.random()*10000)).toString(36)}

const DEMO = [ 
  {id:cryptoRandom(), name:'Priya Sharma', age:27, blood:'O+', city:'Gorakhpur', phone:'9810012345', lastDonation:'2025-07-10'},
  {id:cryptoRandom(), name:'Amit Verma', age:32, blood:'B+', city:'Delhi', phone:'9876512340', lastDonation:'2025-03-01'},
  {id:cryptoRandom(), name:'Sneha Rao', age:24, blood:'A-', city:'Jaipur', phone:'9123412345', lastDonation:null},
  {id:cryptoRandom(), name:'Ravi Kumar', age:45, blood:'AB+', city:'Lucknow', phone:'9000012345', lastDonation:'2025-09-01'},
];

function loadDonors(){
  try{
    const raw = localStorage.getItem('lifelink_donors');
    if(!raw) { localStorage.setItem('lifelink_donors', JSON.stringify(DEMO)); return DEMO.slice(); }
    return JSON.parse(raw);
  }catch(e){localStorage.setItem('lifelink_donors', JSON.stringify(DEMO)); return DEMO.slice();}
}
function saveDonors(list){ localStorage.setItem('lifelink_donors', JSON.stringify(list)); }

let donors = loadDonors();
let requestsCount = 0;

function renderStats(){
  ID('stat-donors').textContent = donors.length;
  ID('stat-requests').textContent = requestsCount;
  const cities = Array.from(new Set(donors.map(d=>d.city.toLowerCase()))).length;
  ID('stat-cities').textContent = cities;
}

function isEligible(lastDonation){
  if(!lastDonation) return true;
  const last = new Date(lastDonation);
  const diff = (Date.now() - last.getTime()) / (1000*60*60*24);
  return diff >= 90; // simple rule: 90 days
}

function createDonorCard(d){
  const el = document.createElement('div'); el.className='donor';
  el.innerHTML = `
    <div class="top">
      <div class="avatar">${d.blood.replace('+','+')}</div>
      <div class="meta">
        <strong>${d.name}</strong>
        <small>${d.blood} • ${d.city} • Age ${d.age}</small>
      </div>
    </div>
    <div style="margin-top:10px">Last donation: <strong>${d.lastDonation || 'Never'}</strong></div>
    <div class="actions">
      <button class="pill ${isEligible(d.lastDonation)?'eligible':'not-eligible'}">${isEligible(d.lastDonation)?'Eligible':'Not eligible'}</button>
      <button class="pill" data-phone="${d.phone}" data-id="${d.id}">Contact</button>
      <button class="pill" data-remove="${d.id}" title="Remove (demo)">Remove</button>
    </div>
  `;
  el.querySelector('[data-phone]')?.addEventListener('click', (ev)=>{
    const p = ev.currentTarget.dataset.phone;
    requestsCount++; renderStats();
    alert('Call / message: ' + p + '\n(OR use built-in request flow in a real app)');
  });
  el.querySelector('[data-remove]')?.addEventListener('click', (ev)=>{
    const id = ev.currentTarget.dataset.remove;
    if(!confirm('Remove this donor from local data?')) return;
    donors = donors.filter(x=>x.id!==id); saveDonors(donors); renderResults(); renderStats();
  });
  return el;
}

function renderResults(list = donors){
  const container = ID('results'); container.innerHTML='';
  if(!list.length){container.innerHTML='<div style="padding:18px;color:var(--muted)">No donors found — try clearing filters or add a donor.</div>';return}
  list.forEach(d=>container.appendChild(createDonorCard(d)));
}

function applyFilters(){
  const bg = ID('filter-blood').value.trim();
  const city = ID('filter-city').value.trim().toLowerCase();
  let filtered = donors.slice();
  if(bg) filtered = filtered.filter(d=>d.blood===bg);
  if(city) filtered = filtered.filter(d=> d.city.toLowerCase().includes(city) || (d.pincode && d.pincode.includes(city)));
  renderResults(filtered);
}

// modal and form
const modal = ID('modal');
ID('openRegister')?.addEventListener('click', openModal);
ID('openRegister2')?.addEventListener('click', openModal);
ID('closeModal')?.addEventListener('click', closeModal);
ID('quickRegister')?.addEventListener('click', openModal);
ID('scrollToFind')?.addEventListener('click', ()=>{document.querySelector('#find').scrollIntoView({behavior:'smooth'});});

function openModal(){ modal.style.display='flex'; document.querySelector('#fullname').focus(); }
function closeModal(){ modal.style.display='none'; ID('donorForm').reset(); }

ID('donorForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const d = {
    id: cryptoRandom(),
    name: ID('fullname').value.trim(),
    age: Number(ID('age').value),
    blood: ID('blood').value,
    gender: ID('gender').value,
    phone: ID('phone').value.trim(),
    city: ID('city').value.trim(),
    lastDonation: ID('lastDonation').value || null,
  };
  if(!d.name || !d.blood || !d.phone || !d.city || isNaN(d.age) ){ alert('Please complete required fields'); return }
  donors.unshift(d); saveDonors(donors); renderResults(); renderStats(); closeModal();
  alert('Donor saved locally. In production you would verify and store this server-side.');
});

modal.addEventListener('click', (ev)=>{ if(ev.target===modal) closeModal(); });

ID('btn-search')?.addEventListener('click', applyFilters);
ID('btn-clear')?.addEventListener('click', ()=>{ ID('filter-blood').value=''; ID('filter-city').value=''; renderResults(); });
ID('quickFind')?.addEventListener('click', ()=>{ ID('filter-blood').value='O+'; applyFilters(); document.querySelector('#find').scrollIntoView({behavior:'smooth'}); });

ID('downloadDemo')?.addEventListener('click', ()=>{
  const blob = new Blob([JSON.stringify(donors, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='lifelink-donors.json'; a.click(); URL.revokeObjectURL(url);
});

function init(){ renderStats(); renderResults(); }

init();

// ensure DEMO added only if no existing donors
(function ensureDemo(){
  const raw = localStorage.getItem('lifelink_donors');
  if(!raw){ localStorage.setItem('lifelink_donors', JSON.stringify(DEMO)); donors = loadDonors(); renderResults(); renderStats(); }
})();
