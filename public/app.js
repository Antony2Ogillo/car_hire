const state = { cars: [], filter: "All", showAll: false, lastBooking: null };

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const money = n => `KSh ${Number(n).toLocaleString("en-KE")}`;
const esc = v => String(v ?? "").replace(/[&<>\"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));

function setMinDates() {
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  ["#pickupDate","#bookingPickupDate","#bookingReturnDate"].forEach(sel => { const el=$(sel); if(el) el.min=iso; });
  const pickup=$("#pickupDate"), ret=$("#returnDate");
  if(pickup && ret) {
    pickup.addEventListener("change",()=>{ ret.min=pickup.value; if(ret.value && ret.value<pickup.value) ret.value=pickup.value; });
  }
  const bp=$("#bookingPickupDate"), br=$("#bookingReturnDate");
  if(bp && br) bp.addEventListener("change",()=>{ br.min=bp.value; if(br.value && br.value<bp.value) br.value=bp.value; });
}

function renderFleet() {
  const grid=$("#fleetGrid");
  const filtered = state.cars.filter(c => state.filter==="All" || c.category===state.filter);
  const visible = state.showAll ? filtered : filtered.slice(0,6);
  grid.innerHTML = visible.map(car => `
    <article class="car-card reveal visible">
      <div class="car-photo">
        <img loading="lazy" src="${esc(car.image)}" alt="${esc(car.name)}">
        <span class="category-badge">${esc(car.category)}</span>
        <span class="price-badge">${money(car.price)} / day</span>
      </div>
      <div class="car-info">
        <h3>${esc(car.name)}</h3>
        <div class="specs">
          <span class="spec"><span class="material-symbols-outlined">airline_seat_recline_normal</span>${Number(car.seats)} seats</span>
          <span class="spec"><span class="material-symbols-outlined">settings</span>${esc(car.transmission)}</span>
          <span class="spec"><span class="material-symbols-outlined">local_gas_station</span>${esc(car.fuel)}</span>
        </div>
        <div class="car-actions">
          <button class="details-link" data-car="${esc(car.id)}">View details</button>
          <button class="btn btn-navy" data-book-car="${esc(car.id)}">Book now</button>
        </div>
      </div>
    </article>
  `).join("");
  $("#loadMore").style.display = filtered.length > 6 ? "inline-flex" : "none";
  $$("#fleetGrid [data-book-car]").forEach(btn => btn.addEventListener("click",()=>openBooking(btn.dataset.bookCar)));
  $$("#fleetGrid [data-car]").forEach(btn => btn.addEventListener("click",()=>openBooking(btn.dataset.car)));
}

async function loadFleet() {
  const fallback = [];
  try {
    const res=await fetch("/api/cars");
    const json=await res.json();
    state.cars=json.data || fallback;
  } catch(e) {
    state.cars=fallback;
  }
  const select=$("#bookingCar");
  select.innerHTML=state.cars.map(c=>`<option value="${esc(c.id)}">${esc(c.name)} — ${money(c.price)}/day</option>`).join("");
  renderFleet();
}

function openBooking(carId) {
  const modal=$("#bookingModal");
  if(carId) $("#bookingCar").value=carId;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  setTimeout(()=>$("#bookingCar")?.focus(),80);
}
function closeBooking() {
  const modal=$("#bookingModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}
function toast(message) {
  const t=$("#toast"); t.textContent=message; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),3500);
}

$("#filters").addEventListener("click", e => {
  const btn=e.target.closest(".filter"); if(!btn) return;
  $$(".filter").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active"); state.filter=btn.dataset.filter; state.showAll=false; renderFleet();
});
$("#loadMore").addEventListener("click",()=>{state.showAll=!state.showAll; renderFleet(); $("#loadMore").innerHTML=state.showAll?'Show fewer <span class="material-symbols-outlined">arrow_upward</span>':'View full fleet <span class="material-symbols-outlined">arrow_forward</span>';});

$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  state.filter="All"; state.showAll=true;
  $$(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter==="All"));
  renderFleet();
  document.querySelector("#fleet").scrollIntoView({behavior:"smooth"});
  toast("Showing the Ogilloflex fleet. Choose a vehicle to continue.");
});

$$("[data-open-booking]").forEach(btn=>btn.addEventListener("click",()=>openBooking()));
$$("[data-close-modal]").forEach(btn=>btn.addEventListener("click",closeBooking));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeBooking()});

$("#bookingForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const form=e.currentTarget, submit=$("#bookingSubmit"), msg=$("#bookingMessage");
  submit.disabled=true; submit.innerHTML='Sending request…';
  msg.textContent="";
  const wa = $("#whatsappBooking");
  wa.classList.add("hidden");
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const res=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const json=await res.json();
    if(!res.ok) throw new Error(json.message||"Unable to send booking.");
    state.lastBooking = json.data;
    msg.style.color="";
    msg.textContent=`Booking received. Reference: ${json.data.reference}. Estimated total: ${money(json.data.estimatedTotal)}.`;
    if (json.whatsappUrl) { wa.href = json.whatsappUrl; wa.classList.remove("hidden"); }
    toast(`Booking request ${json.data.reference} received.`);
  } catch(err) {
    msg.style.color="#a12b2b"; msg.textContent=err.message;
  } finally {
    submit.disabled=false; submit.innerHTML='Send booking request <span class="material-symbols-outlined">arrow_forward</span>';
  }
});

$("#menuToggle").addEventListener("click",()=>{
  const menu=$("#mobileMenu"), open=menu.classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded",open);
});
$$(".mobile-menu a").forEach(a=>a.addEventListener("click",()=>$("#mobileMenu").classList.remove("open")));

const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}});
},{threshold:.12});
$$(".reveal").forEach(el=>observer.observe(el));

window.addEventListener("scroll",()=>$("#siteHeader").classList.toggle("scrolled",window.scrollY>25),{passive:true});

document.addEventListener("click", e=>{
  const card=e.target.closest(".location-card");
  if(card){ $$(".location-card").forEach(x=>x.classList.remove("active")); card.classList.add("active"); toast(`Pickup location selected: ${card.querySelector(".location-city").textContent}`); }
});

setMinDates();
loadFleet();
