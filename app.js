const defaultProducts = [
  { name:"Wireless headphones", sku:"ELE-1042", category:"Electronics", stock:128, price:89.99, color:"#dde5ef" },
  { name:"Ergonomic office chair", sku:"FUR-2081", category:"Furniture", stock:42, price:249.00, color:"#e9dfd4" },
  { name:"USB-C docking station", sku:"ELE-1178", category:"Electronics", stock:8, price:129.50, color:"#dfe7ef" },
  { name:"A5 daily planner", sku:"OFF-3320", category:"Office supplies", stock:246, price:18.99, color:"#ebe7d5" },
  { name:"Leather laptop sleeve", sku:"ACC-4412", category:"Accessories", stock:0, price:59.00, color:"#ddd5ce" }
];

let products = JSON.parse(localStorage.getItem("stockly-products") || "null") || defaultProducts;

const table = document.querySelector("#inventoryTable");
const modal = document.querySelector("#modalBackdrop");
const form = document.querySelector("#productForm");
const toast = document.querySelector("#toast");

function statusFor(stock){
  if(stock === 0) return ["Out of stock","out"];
  if(stock < 20) return ["Low stock","low"];
  return ["In stock","in"];
}

function render(filter=""){
  const filtered = products.filter(p => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(filter.toLowerCase()));
  table.innerHTML = filtered.slice(0,5).map(p => {
    const [status,statusClass] = statusFor(p.stock);
    const initials = p.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
    return `<tr>
      <td><div class="product-cell"><div class="product-thumb" style="background:${p.color || "#eff0f3"}">${initials}</div><div><strong>${p.name}</strong><small>${p.category}</small></div></div></td>
      <td>${p.sku}</td><td>${p.category}</td>
      <td><div class="stock-bar"><span>${p.stock}</span><i style="--stock:${Math.min(p.stock,100)}%"></i></div></td>
      <td>$${Number(p.price).toFixed(2)}</td>
      <td><span class="status ${statusClass}">${status}</span></td>
      <td><button class="row-action" aria-label="Options for ${p.name}">•••</button></td>
    </tr>`;
  }).join("") || `<tr><td colspan="7" style="text-align:center;color:#999;padding:30px">No products found</td></tr>`;

  document.querySelector("#lowStockCount").textContent = products.filter(p => p.stock < 20).length;
  const units = products.reduce((sum,p)=>sum+p.stock,0);
  document.querySelector("#inventoryValue").textContent = `$${products.reduce((sum,p)=>sum+p.stock*p.price,0).toLocaleString(undefined,{maximumFractionDigits:0})}`;
  document.querySelector(".metric-card:first-child small").textContent = `${units.toLocaleString()} units across ${products.length} products`;
}

function openModal(){modal.hidden=false;form.elements.name.focus()}
function closeModal(){modal.hidden=true;form.reset()}
function showToast(message){toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200)}

document.querySelector("#addProductBtn").addEventListener("click",openModal);
document.querySelector("#closeModal").addEventListener("click",closeModal);
document.querySelector("#cancelModal").addEventListener("click",closeModal);
modal.addEventListener("click",(e)=>{if(e.target===modal) closeModal()});

form.addEventListener("submit",(e)=>{
  e.preventDefault();
  const data = new FormData(form);
  products.unshift({
    name:data.get("name"),sku:data.get("sku").toUpperCase(),category:data.get("category"),
    stock:Number(data.get("stock")),price:Number(data.get("price")),color:"#e7e3f5"
  });
  localStorage.setItem("stockly-products",JSON.stringify(products));
  closeModal();render(document.querySelector("#searchInput").value);showToast("Product added successfully");
});

document.querySelector("#searchInput").addEventListener("input",(e)=>render(e.target.value));
document.addEventListener("keydown",(e)=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.querySelector("#searchInput").focus()}
  if(e.key==="Escape"&&!modal.hidden) closeModal();
});

document.querySelectorAll(".nav-item[data-view]").forEach(button=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll(".nav-item").forEach(item=>item.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(".sidebar").classList.remove("open");
    const view=button.dataset.view;
    document.querySelector(".page-heading h1").textContent=view==="dashboard"?"Good morning, Sam":button.textContent.trim();
  });
});

document.querySelector("#mobileMenu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
document.querySelector("#viewAllBtn").addEventListener("click",()=>{document.querySelector('[data-view="inventory"]').click();document.querySelector("#searchInput").value="";render()});
document.querySelector("#settingsBtn").addEventListener("click",()=>showToast("Settings are ready to configure"));
document.querySelector("#rangeBtn").addEventListener("click",()=>showToast("Showing September 1–30"));

document.querySelector("#dateLabel").textContent=new Intl.DateTimeFormat("en",{weekday:"long",month:"long",day:"numeric"}).format(new Date()).toUpperCase();
render();
