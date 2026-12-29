let devices = [];
const API_URL = "http://localhost:30081/api/devices";

const map = L.map("map").setView([40.75, 29.90], 10);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
  attribution: "【entity-Esri¦canonical_name=Esri】"
}).addTo(map);

let markers = [];

function render() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];

  const list = document.getElementById("deviceList");
  list.innerHTML = "";

  devices.forEach((d, index) => {
    const color = d.status === "online" ? "#22c55e" : "#ef4444";
    const marker = L.circleMarker([d.lat, d.lng], {
      radius: 10, color: "white", weight: 2, fillColor: color, fillOpacity: 1
    }).addTo(map);

    marker.bindPopup(`<b>${d.name}</b><br>${d.city}<br>IP: ${d.ip}<br>${d.status === "online" ? "Çevrimiçi" : "Çevrimdışı"}`);
    markers.push(marker);

    const div = document.createElement("div");
    div.className = "device";
    div.innerHTML = `<span class="dot ${d.status}"></span> <b>${d.name}</b>
      <button class="deleteBtn">Sil</button>
      <div class="small">${d.city} - ${d.ip}</div>`;
    div.onclick = () => { map.setView([d.lat, d.lng], 13); marker.openPopup(); };

    div.querySelector(".deleteBtn").onclick = async e => {
      e.stopPropagation();
      if (!confirm(d.name + " silinsin mi?")) return;
      await fetch(API_URL + "/" + index, { method: "DELETE" });
      await loadDevices();
    };

    list.appendChild(div);
  });

  document.getElementById("totalCount").textContent = devices.length;
  document.getElementById("onlineCount").textContent = devices.filter(d => d.status === "online").length;
  document.getElementById("offlineCount").textContent = devices.filter(d => d.status === "offline").length;
}

async function loadDevices() {
  const res = await fetch(API_URL);
  devices = await res.json();
  render();
}

const modal = document.getElementById("modal");

document.getElementById("addBtn").addEventListener("click", function () {
  modal.classList.remove("hidden");
  modal.style.display = "flex";
});

document.getElementById("cancelBtn").addEventListener("click", function () {
  modal.classList.add("hidden");
  modal.style.display = "none";
});

document.getElementById("deviceForm").onsubmit = async e => {
  e.preventDefault();
  const province = document.getElementById("province").value.trim();
  const district = document.getElementById("district").value.trim();
  const lat = parseFloat(document.getElementById("lat").value);
  const lng = parseFloat(document.getElementById("lng").value);

  const device = {
    name: document.getElementById("name").value,
    ip: document.getElementById("ip").value,
    city: district + " / " + province,
    lat: lat,
    lng: lng,
    status: document.getElementById("status").value
  };

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(device)
  });

  modal.classList.add("hidden");
  modal.style.display = "none";
  e.target.reset();
  await loadDevices();
  map.setView([lat, lng], 12);
};

loadDevices();