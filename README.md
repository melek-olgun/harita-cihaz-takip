# Harita Cihaz Takip

Kocaeli merkezli haritada sunucu ve cihaz takip projesi.
Cihazlar yeşilse çevrimiçi, kırmızıysa çevrimdışı gösterilir.
Cihaz eklenebilir, silinebilir, listeden seçilince harita o noktaya gider.

## Mimari

- frontend: HTML, CSS, JavaScript, Leaflet harita, nginx ile sunulur
- backend: Node.js, cihazları API ile verir, veriyi dosyada saklar
- Docker: frontend ve backend ayrı image olarak paketlenir
- GitHub Actions: push sonrası iki image otomatik oluşturulup GHCR'a gönderilir
- Kubernetes: frontend 2 replica, backend 1 replica çalışır
- PersistentVolumeClaim: cihaz verisi Pod silinse bile kalıcıdır

## Docker Compose ile çalıştırma

docker compose up --build

Site: http://localhost:8080

## Kubernetes ile çalıştırma

kubectl apply -f k8s/
kubectl port-forward svc/frontend 30080:80
kubectl port-forward svc/backend 30081:3000

Site: http://localhost:30080
Backend: http://localhost:30081/api/devices