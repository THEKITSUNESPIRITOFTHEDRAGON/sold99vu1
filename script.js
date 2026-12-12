const products = [
  {id:1,name:"SkyBeat Wireless Headphones",category:"Tech",price:29.99,old:39.99,emoji:"🎧",badge:"HOT PICK"},
  {id:2,name:"CloudSip Travel Bottle",category:"Lifestyle",price:12.50,old:16.00,emoji:"🧋",badge:"GREAT VALUE"},
  {id:3,name:"GlowDesk LED Lamp",category:"Home",price:18.99,old:24.99,emoji:"💡",badge:"TRENDING"},
  {id:4,name:"Everyday Crossbody Bag",category:"Style",price:22.00,old:29.00,emoji:"👜",badge:"POPULAR"},
  {id:5,name:"Mini Bluetooth Speaker",category:"Tech",price:16.99,old:21.99,emoji:"🔊",badge:"DEAL DROP"},
  {id:6,name:"Cozy Cloud Cushion",category:"Home",price:14.00,old:18.00,emoji:"☁️",badge:"SOFT PICK"},
  {id:7,name:"Everyday Sport Cap",category:"Style",price:9.99,old:13.99,emoji:"🧢",badge:"UNDER $10"},
  {id:8,name:"Pocket Photo Printer",category:"Tech",price:34.99,old:44.99,emoji:"📸",badge:"COOL FIND"}
];

const prizes = [
  {label:"-$1",type:"cash",value:1,color:"#F0FBFF",weight:20},
  {label:"-$2",type:"cash",value:2,color:"#E5F8FF",weight:18},
  {label:"-$5",type:"cash",value:5,color:"#D8F3FF",weight:16},
  {label:"-$10",type:"cash",value:10,color:"#C9EEFF",weight:14},
  {label:"1 FREE ITEM\n(UNDER $99)",type:"free-item",value:1,color:"#AEE7FF",weight:10},
  {label:"50% OFF",type:"half",value:50,color:"#8DD7F7",weight:8},
  {label:"-$99",type:"cash",value:99,color:"#65BDE8",weight:6},
  {label:"FREE ITEM\n+ $99",type:"free-item-plus",value:99,color:"#378FC5",weight:5},
  {label:"3 FREE ITEMS",type:"free-items",value:3,color:"#14527F",weight:3}
];

function drawWheel() {
  const canvas = $("discount-wheel");
  const ctx = canvas.getContext("2d");
  const cx = 220, cy = 220, radius = 210;
  const totalWeight = prizes.reduce((sum, p) => sum + p.weight, 0);
  let angle = -Math.PI / 2;

  ctx.clearRect(0, 0, 440, 440);

  prizes.forEach((prize, i) => {
    const slice = Math.PI * 2 * prize.weight / totalWeight;
    const middle = angle + slice / 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = prize.color;
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(middle);
    ctx.textAlign = "right";
    ctx.fillStyle = i >= 7 ? "#fff" : "#286987";

    const lines = prize.label.split("\n");
    const fontSize = prize.weight <= 5 ? 10 : prize.weight <= 8 ? 12 : 15;

    ctx.font = `800 ${fontSize}px DM Sans`;
    lines.forEach((line, index) => {
      ctx.fillText(line, radius - 15, lines.length === 1 ? 0 : index * 15 - 7);
    });

    ctx.font = `700 ${Math.max(8, fontSize - 4)}px DM Sans`;
    ctx.fillText(`${prize.weight}%`, radius - 15, 20);
    ctx.restore();

    prize.startAngle = (angle + Math.PI / 2) * 180 / Math.PI;
    prize.sliceDegrees = slice * 180 / Math.PI;

    angle += slice;
  });
}

function spinWheel() {
  if (spinning) return;

  spinning = true;
  $("spin-button").disabled = true;
  $("wheel-result").textContent = "The wheel is spinning...";

  const totalWeight = prizes.reduce((sum, p) => sum + p.weight, 0);
  let roll = Math.random() * totalWeight;
  let index = 0;

  for (let i = 0; i < prizes.length; i++) {
    roll -= prizes[i].weight;
    if (roll < 0) {
      index = i;
      break;
    }
  }

  const prize = prizes[index];
  const centerAngle = prize.startAngle + prize.sliceDegrees / 2;
  const target = (360 - centerAngle + 360) % 360;
  const extraTurns = 360 * (5 + Math.floor(Math.random() * 3));

  rotation += extraTurns + target - (rotation % 360);

  $("discount-wheel").style.transform = `rotate(${rotation}deg)`;

  setTimeout(() => {
    currentDiscount = prize.type === "cash" ? prize.value : 0;

    $("wheel-result").textContent =
      `YOU WON ${prize.label.replace("\n", " ")}!`;

    $("spin-button").disabled = false;
    $("spin-button").textContent = "SPIN AGAIN";

    spinning = false;
  }, 5100);
}
const wheelColors = ["#50BCE8","#B8E9FC","#238FC7","#D8F4FF"];
let cart = [];
let activeCategory = "All";
let rotation = 0;
let spinning = false;
let currentDiscount = 0;
const $ = (id) => document.getElementById(id);

function renderProducts(list = products) {
  $("product-grid").innerHTML = list.length ? list.map(p => `
    <article class="product-card">
      <div class="product-image"><span class="product-badge">${p.badge}</span>${p.emoji}</div>
      <div class="product-info"><div class="product-category">${p.category}</div><h3>${p.name}</h3>
        <div class="price-row"><div><span class="price">$${p.price.toFixed(2)}</span><span class="old-price">$${p.old.toFixed(2)}</span></div>
        <button class="add-button" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button></div>
      </div>
    </article>`).join("") : '<p class="muted">No matching products. Try another search.</p>';
  $("result-count").textContent = `${list.length} demo products`;
}
function updateCart() {
  $("cart-count").textContent = cart.reduce((n, item) => n + item.qty, 0);
  $("cart-total").textContent = "$" + cart.reduce((n, item) => n + item.price * item.qty, 0).toFixed(2);
  $("cart-items").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-item"><div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-main"><strong>${item.name}</strong><small>$${item.price.toFixed(2)} · Qty ${item.qty}</small></div>
      <button class="remove-item" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button>
    </div>`).join("") : '<p class="empty-cart">Your cart is waiting for its first find. ✨</p>';
}
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $("toast").classList.remove("show"), 2300);
}
function openWheel() {
  $("wheel-modal").classList.add("open");
  $("wheel-modal").setAttribute("aria-hidden", "false");
}
function closeWheel() {
  $("wheel-modal").classList.remove("open");
  $("wheel-modal").setAttribute("aria-hidden", "true");
}
function drawWheel() {
  const canvas = $("discount-wheel");
  const ctx = canvas.getContext("2d");
  const cx = 220, cy = 220, radius = 210;
  const slice = Math.PI * 2 / prizes.length;
  ctx.clearRect(0,0,440,440);
  prizes.forEach((prize,i) => {
    const start = -Math.PI/2 + i*slice;
    const end = start + slice;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,radius,start,end); ctx.closePath();
    ctx.fillStyle = wheelColors[i % wheelColors.length]; ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(start + slice/2);
    ctx.textAlign = "right"; ctx.fillStyle = i % 2 === 0 ? "#fff" : "#246b8c";
    ctx.font = "800 23px DM Sans, sans-serif"; ctx.fillText(prize.label, radius-24, 8);
    ctx.restore();
  });
}
function spinWheel() {
  if (spinning) return;
  spinning = true;
  $("spin-button").disabled = true;
  $("wheel-result").textContent = "The wheel is spinning...";
  const index = Math.floor(Math.random() * prizes.length);
  const sliceDegrees = 360 / prizes.length;
  const centerAngle = index * sliceDegrees + sliceDegrees/2;
  const target = 360 - centerAngle;
  const extraTurns = 360 * (5 + Math.floor(Math.random()*3));
  rotation += extraTurns + target - (rotation % 360);
  $("discount-wheel").style.transform = `rotate(${rotation}deg)`;
  setTimeout(() => {
    currentDiscount = prizes[index].value;
    $("wheel-result").textContent = `YOU WON ${prizes[index].label} OFF!`;
    $("spin-button").disabled = false;
    $("spin-button").textContent = "SPIN AGAIN";
    spinning = false;
    showToast(`Nice! You revealed ${prizes[index].label} off.`);
  }, 5100);
}

$("product-grid").addEventListener("click", e => {
  const button = e.target.closest("[data-add]");
  if (!button) return;
  const product = products.find(p => p.id === Number(button.dataset.add));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.qty++; else cart.push({...product,qty:1});
  updateCart(); showToast(`${product.name} added to your cart.`);
});
$("cart-items").addEventListener("click", e => {
  const button = e.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter(item => item.id !== Number(button.dataset.remove));
  updateCart();
});
document.querySelectorAll(".category-tile").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".category-tile").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  activeCategory = button.dataset.category;
  renderProducts(products.filter(p => activeCategory === "All" || p.category === activeCategory));
}));
$("search-form").addEventListener("submit", e => {
  e.preventDefault();
  const query = $("search-input").value.trim().toLowerCase();
  const found = products.filter(p => (activeCategory === "All" || p.category === activeCategory) && `${p.name} ${p.category}`.toLowerCase().includes(query));
  renderProducts(found);
  document.querySelector("#products").scrollIntoView({behavior:"smooth"});
});
["wheel-open","hero-spin","banner-spin"].forEach(id => $(id).addEventListener("click", openWheel));
$("wheel-modal").addEventListener("click", e => { if (e.target === $("wheel-modal")) closeWheel(); });
document.querySelector('[data-close="wheel-modal"]').addEventListener("click", closeWheel);
$("spin-button").addEventListener("click", spinWheel);
$("cart-toggle").addEventListener("click", () => { $("cart-drawer").classList.add("open"); $("cart-drawer").setAttribute("aria-hidden","false"); });
$("cart-close").addEventListener("click", () => { $("cart-drawer").classList.remove("open"); $("cart-drawer").setAttribute("aria-hidden","true"); });
$("checkout-button").addEventListener("click", () => showToast("Demo only — real checkout is not connected yet."));
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeWheel(); $("cart-drawer").classList.remove("open"); } });
drawWheel();
renderProducts();
updateCart();
